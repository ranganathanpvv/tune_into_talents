import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"), override=False)

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY')
    ADMIN_PHONE = os.getenv('ADMIN_PHONE', '').strip()
    ADMIN_PASSWORD_HASH = os.getenv('ADMIN_PASSWORD_HASH', '')
    WHATSAPP_PHONE = os.getenv('WHATSAPP_PHONE', '')
    INSTAGRAM_URL = os.getenv('INSTAGRAM_URL', '')
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    SESSION_COOKIE_SECURE = os.getenv('COOKIE_SECURE', 'true').lower() == 'true'
    PERMANENT_SESSION_LIFETIME = 1800
    
    # Turso Settings
    TURSO_DATABASE_URL = os.getenv('TURSO_DATABASE_URL')
    TURSO_AUTH_TOKEN = os.getenv('TURSO_AUTH_TOKEN')
    
    # Media Upload Settings
    UPLOAD_FOLDER = os.path.join(BASE_DIR, os.getenv('UPLOAD_FOLDER', 'static/uploads'))
    MAX_CONTENT_LENGTH = int(os.getenv('MAX_UPLOAD_SIZE_MB', 50)) * 1024 * 1024

    @staticmethod
    def init_app(app):
        if not Config.SECRET_KEY or len(Config.SECRET_KEY) < 32:
            raise RuntimeError('Set a new SECRET_KEY of at least 32 characters')
        if not Config.ADMIN_PHONE or not Config.ADMIN_PASSWORD_HASH.startswith('scrypt:'):
            raise RuntimeError('Configure ADMIN_PHONE and a scrypt ADMIN_PASSWORD_HASH')
        # Create media directories for tutor uploads
        os.makedirs(os.path.join(Config.UPLOAD_FOLDER, 'images'), exist_ok=True)
        os.makedirs(os.path.join(Config.UPLOAD_FOLDER, 'videos'), exist_ok=True)