import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # MySQL Configuration (use environment variables, with sane defaults)
    MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
    MYSQL_USER = os.getenv('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', 'Subash@23')
    MYSQL_DB = os.getenv('MYSQL_DB', 'eseva_revenue_portal')

    # Upload folder
    UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', 'uploads')
    MAX_CONTENT_LENGTH = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024))

    # Allowed file extensions
    ALLOWED_EXTENSIONS = set(os.getenv('ALLOWED_EXTENSIONS', 'pdf,png,jpg,jpeg').split(','))

    # Secret key for sessions
    SECRET_KEY = os.getenv('SECRET_KEY', 'your-secret-key-here-change-this')