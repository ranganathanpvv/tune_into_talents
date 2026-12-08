import os
import secrets
import hmac
import re
from urllib.parse import urlparse
from flask import abort
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import libsql_client
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify, session
from werkzeug.utils import secure_filename
from werkzeug.security import check_password_hash
from config import Config

app = Flask(__name__)
app.config.from_object(Config)
Config.init_app(app)

limiter = Limiter(get_remote_address, app=app, storage_uri=os.getenv('RATELIMIT_STORAGE_URI', 'memory://'))

def csrf_token():
    if '_csrf' not in session:
        session['_csrf'] = secrets.token_urlsafe(32)
    return session['_csrf']

app.jinja_env.globals['csrf_token'] = csrf_token

@app.before_request
def protect_admin_forms():
    if request.path.startswith('/admin/') and request.method == 'POST':
        expected = session.get('_csrf', '')
        supplied = request.form.get('_csrf', '')
        if not expected or not hmac.compare_digest(expected.encode(), supplied.encode()):
            abort(400)

@app.after_request
def security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    if request.path.startswith('/admin/'):
        response.headers['Cache-Control'] = 'no-store'
    return response

@app.context_processor
def social_links():
    phone = app.config['WHATSAPP_PHONE']
    instagram = app.config['INSTAGRAM_URL']
    parsed = urlparse(instagram)
    return dict(whatsapp_phone=phone if re.fullmatch(r'[1-9][0-9]{7,14}', phone) else '',
                instagram_url=instagram if parsed.scheme == 'https' and parsed.netloc in ('www.instagram.com', 'instagram.com') and parsed.path.strip('/') else '')

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'webm', 'mov'}

def get_db():
    """Establishes an HTTP sync client connection to Turso using libsql_client."""
    url = app.config.get('TURSO_DATABASE_URL', '')
    token = app.config.get('TURSO_AUTH_TOKEN', '')

    # Convert libsql:// URL to https:// for HTTP client compatibility
    if url.startswith("libsql://"):
        url = url.replace("libsql://", "https://")

    return libsql_client.create_client_sync(url=url, auth_token=token)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ----------------- PUBLIC ROUTES ----------------- #

@app.route('/')
def home():
    client = get_db()
    
    # Fetch active formats and gallery items
    formats_res = client.execute('SELECT * FROM class_formats WHERE is_active = 1')
    gallery_res = client.execute('SELECT * FROM gallery ORDER BY uploaded_at DESC')
    
    client.close()
    
    # client.execute returns a ResultSet whose .rows can be passed to templates
    return render_template('index.html', formats=formats_res.rows, gallery=gallery_res.rows)


@app.route('/api/calculate-fee', methods=['POST'])
def calculate_fee():
    data = request.json or {}
    format_id = data.get('format_id')

    if not format_id:
        return jsonify({'error': 'Format ID is required'}), 400

    client = get_db()
    result = client.execute('SELECT * FROM class_formats WHERE id = ?', [format_id])
    client.close()

    if not result.rows:
        return jsonify({'error': 'Invalid format selection'}), 400

    row = result.rows[0]
    title = row['title']
    monthly = float(row['monthly_fee'])
    admission = float(row['admission_fee'])

    return jsonify({
        'title': title,
        'monthly_fee': monthly,
        'admission_fee': admission,
        'total_first_month': monthly + admission
    })

# ----------------- ADMIN ROUTES ----------------- #

@app.route('/admin/login', methods=['GET', 'POST'])
@limiter.limit('5 per minute; 20 per hour', methods=['POST'])
def login():
    if request.method == 'POST':
        phone = request.form.get('phone', '').strip()
        password = request.form.get('password', '')
        valid_phone = hmac.compare_digest(phone.encode(), app.config['ADMIN_PHONE'].encode())
        valid_password = len(password) <= 1024 and check_password_hash(app.config['ADMIN_PASSWORD_HASH'], password)
        if valid_phone and valid_password:
            session.clear()
            session['tutor_id'] = 'env-admin'
            session['username'] = 'Tutor'
            session.permanent = True
            flash('Logged in successfully!', 'success')
            return redirect(url_for('manage_formats'))
        flash('Invalid phone number or password.', 'danger')
    return render_template('login.html')

@app.route('/admin/logout', methods=['POST'])
def logout():
    session.clear()
    flash('Logged out successfully.', 'info')
    return redirect(url_for('home'))

@app.route('/admin/formats', methods=['GET', 'POST'])
def manage_formats():
    if session.get('tutor_id') != 'env-admin':
        return redirect(url_for('login'))

    client = get_db()

    if request.method == 'POST':
        title = request.form['title']
        instrument = request.form['instrument']
        delivery_mode = request.form['delivery_mode']
        description = request.form['description']
        frequency = request.form['frequency']
        monthly_fee = float(request.form['monthly_fee'])
        admission_fee = float(request.form.get('admission_fee', 0.0))

        client.execute(
            '''INSERT INTO class_formats 
               (title, instrument, delivery_mode, description, frequency, monthly_fee, admission_fee) 
               VALUES (?, ?, ?, ?, ?, ?, ?)''',
            [title, instrument, delivery_mode, description, frequency, monthly_fee, admission_fee]
        )
        flash('Class format added to Turso DB successfully!', 'success')

    formats_res = client.execute('SELECT * FROM class_formats ORDER BY created_at DESC')
    client.close()

    return render_template('admin/formats.html', formats=formats_res.rows)


@app.route('/admin/upload-media', methods=['POST'])
def upload_media():
    if session.get('tutor_id') != 'env-admin':
        return jsonify({'error': 'Unauthorized'}), 401

    if 'file' not in request.files:
        flash('No file provided.', 'danger')
        return redirect(url_for('manage_formats'))

    file = request.files['file']
    title = request.form.get('title', 'Untitled')
    caption = request.form.get('caption', '')
    media_type = request.form.get('media_type', 'image')

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        subfolder = 'videos' if media_type == 'video' else 'images'
        save_directory = os.path.join(app.config['UPLOAD_FOLDER'], subfolder)
        os.makedirs(save_directory, exist_ok=True)
        file.save(os.path.join(save_directory, filename))

        rel_path = f'uploads/{subfolder}/{filename}'

        client = get_db()
        client.execute(
            'INSERT INTO gallery (title, media_type, file_path, caption) VALUES (?, ?, ?, ?)',
            [title, media_type, rel_path, caption]
        )
        client.close()

        flash('Media added to gallery!', 'success')
        return redirect(url_for('manage_formats'))

    flash('Invalid file extension.', 'danger')
    return redirect(url_for('manage_formats'))


if __name__ == '__main__':
    app.run(debug=False)