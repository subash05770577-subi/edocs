# Tamil Nadu E-Sevai Revenue Portal

Local development instructions

Prerequisites:
- Python 3.10+ and virtualenv
- MySQL 8.0 running locally
- Node/curl/browser to open frontend

Setup

1. Create & activate the virtual environment (from repo root):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install backend dependencies:

```powershell
pip install -r backend/requirements.txt
```

3. Create the database and import schema (replace with your MySQL credentials):

```powershell
mysql -u root -p
# In MySQL shell:
CREATE DATABASE IF NOT EXISTS eseva_revenue_portal;
EXIT;
# Import schema from project root (PowerShell):
Get-Content backend\database.sql | mysql -u root -p
```

4. (Optional) Create a `.env` file inside `backend/` with credentials to avoid committing passwords:

```
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password_here
MYSQL_DB=eseva_revenue_portal
UPLOAD_FOLDER=uploads
SECRET_KEY=change_this
```

5. Run the backend (development server):

```powershell
.\.venv\Scripts\Activate.ps1
python backend/app.py
```

By default the backend listens on `http://127.0.0.1:5000`.

6. Serve the frontend (simple static server):

```powershell
python -m http.server 8000 --directory frontend
```

Open `http://127.0.0.1:8000/index.html` in your browser.

Notes
- The frontend uses `API_BASE` in `frontend/script.js` to point at the backend. Change it if needed.
- For production, use a proper WSGI server (Gunicorn/uwsgi) and secure credentials.
