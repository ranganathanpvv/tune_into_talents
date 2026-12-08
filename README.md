# Tune Into Talent — security update

Copy the updated source files into your existing project; keep your existing database and media. Do not replace or commit your real .env. The archive intentionally excludes secrets, Git history and local database files.

1. Install dependencies: `python -m pip install -r requirements.txt`.
2. Back up your existing .env privately. Merge the keys from .env.example into it; retain Turso settings, but rotate the Turso token because the original archive contained it.
3. Run `python seed_user.py` and enter a NEW unique password (16+ characters). Copy the printed hash and secret key into .env. Never store the plaintext password. Set ADMIN_PHONE to the exact login phone number (including country code if desired). Old DB users are no longer used for login; no tables are deleted.
4. Set WHATSAPP_PHONE to the public business number (digits with country code, no plus). Set INSTAGRAM_URL to the actual HTTPS Instagram profile URL. The Instagram link is hidden until configured.
5. For local HTTP only set COOKIE_SECURE=false. For HTTPS production set COOKIE_SECURE=true. Run `python app.py` locally; use `gunicorn app:app` in production.
6. On Render configure the same keys as environment variables; do not upload .env. Restart all instances after changing credentials and rotate SECRET_KEY to invalidate old sessions.
7. Verify correct/incorrect login, protected routes, logout, class creation, media upload, and social links before deploying. Rate limiting defaults to per-process memory; use a shared Redis URI and install the redis client for multiple workers, and configure trusted proxy IP handling for your deployment before relying on per-IP limits.

No live Turso writes or deployment were performed. Python syntax checked; runtime integration tests require installed dependencies and a configured test database.
