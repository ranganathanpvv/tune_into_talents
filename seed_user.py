import os
import libsql_client
from werkzeug.security import generate_password_hash
from config import Config

# Configuration Setup
url = os.getenv("TURSO_DATABASE_URL", Config.TURSO_DATABASE_URL)
token = os.getenv("TURSO_AUTH_TOKEN", Config.TURSO_AUTH_TOKEN)

if url.startswith("libsql://"):
    url = url.replace("libsql://", "https://")

def create_admin():
    username = input("Enter admin username: ").strip()
    password = input("Enter admin password: ").strip()

    if not username or not password:
        print("Username and password cannot be empty.")
        return

    # Securely hash password
    hashed_password = generate_password_hash(password)

    client = libsql_client.create_client_sync(url=url, auth_token=token)

    try:
        # Create users table if it does not exist
        client.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        # Insert new tutor credentials
        client.execute(
            "INSERT INTO users (username, password_hash) VALUES (?, ?)",
            [username, hashed_password]
        )
        print(f"Successfully created admin user '{username}' in Turso DB!")
    except Exception as e:
        print(f"Error creating user: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    create_admin()