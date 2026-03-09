import pkgutil
import importlib.util

# Provide a compatibility shim for Python 3.12+ where pkgutil.get_loader was removed.
# Some third-party packages expect pkgutil.get_loader to exist.
if not hasattr(pkgutil, 'get_loader'):
    def _get_loader(name):
        spec = importlib.util.find_spec(name)
        return spec.loader if spec else None
    pkgutil.get_loader = _get_loader

from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS, cross_origin
import mysql.connector
import hashlib
import os
from werkzeug.utils import secure_filename
from datetime import datetime
import uuid

app = Flask('backend')
CORS(app, supports_credentials=True)

# Configuration
# Use absolute path for uploads folder (parent directory relative to backend/)
UPLOADS_DIR = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads'))
app.config['UPLOAD_FOLDER'] = UPLOADS_DIR
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024
ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg'}

# Create upload folders
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'documents'), exist_ok=True)
os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'certificates'), exist_ok=True)

# Database connection
from config import Config


def get_db_connection():
    return mysql.connector.connect(
        host=Config.MYSQL_HOST,
        user=Config.MYSQL_USER,
        password=Config.MYSQL_PASSWORD,
        database=Config.MYSQL_DB
    )

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

OPERATOR_USERNAME = "Subash"
OPERATOR_PASSWORD_HASH = hash_password("Subash@23")

# ==================== APPLICANT ROUTES ====================

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("SELECT id FROM applicants WHERE email = %s", (data['email'],))
        if cursor.fetchone():
            return jsonify({"success": False, "message": "Email already registered"})
        
        hashed_password = hash_password(data['password'])
        cursor.execute("""
            INSERT INTO applicants (full_name, email, phone, password, address)
            VALUES (%s, %s, %s, %s, %s)
        """, (data['full_name'], data['email'], data['phone'], hashed_password, data['address']))
        
        conn.commit()
        return jsonify({"success": True, "message": "Registration successful"})
    
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/applicant-login', methods=['POST'])
def applicant_login():
    data = request.json
    hashed_password = hash_password(data['password'])
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT id, full_name, email, phone, address 
            FROM applicants 
            WHERE email = %s AND password = %s
        """, (data['username'], hashed_password))
        
        user = cursor.fetchone()
        
        if user:
            return jsonify({"success": True, "user": user})
        else:
            return jsonify({"success": False, "message": "Invalid credentials"})
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/apply', methods=['POST'])
def apply_for_certificate():
    applicant_id = request.form.get('applicant_id')
    certificate_type = request.form.get('certificate_type')
    
    files = {}
    for doc_type in ['aadhar', 'ration', 'photo']:
        if doc_type in request.files:
            file = request.files[doc_type]
            if file and allowed_file(file.filename):
                filename = f"{uuid.uuid4()}_{secure_filename(file.filename)}"
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], 'documents', filename)
                file.save(filepath)
                # store web-friendly relative path (relative to uploads/)
                web_path = os.path.relpath(filepath, UPLOADS_DIR).replace('\\', '/')
                files[doc_type] = web_path
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            INSERT INTO applications (applicant_id, certificate_type, status)
            VALUES (%s, %s, 'pending')
        """, (applicant_id, certificate_type))
        
        application_id = cursor.lastrowid
        
        for doc_type, filepath in files.items():
            cursor.execute("""
                INSERT INTO documents (application_id, document_type, document_path)
                VALUES (%s, %s, %s)
            """, (application_id, doc_type, filepath))
        
        conn.commit()
        return jsonify({"success": True, "message": "Application submitted"})
    
    except Exception as e:
        return jsonify({"success": False, "message": str(e)})
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/my-applications/<int:applicant_id>')
def get_my_applications(applicant_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT a.*, 
                   (SELECT document_path FROM documents WHERE application_id = a.id AND document_type = 'aadhar') as aadhar_path,
                   (SELECT document_path FROM documents WHERE application_id = a.id AND document_type = 'ration') as ration_path,
                   (SELECT document_path FROM documents WHERE application_id = a.id AND document_type = 'photo') as photo_path
            FROM applications a
            WHERE a.applicant_id = %s
            ORDER BY a.applied_date DESC
        """, (applicant_id,))
        
        applications = cursor.fetchall()
        return jsonify(applications)
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/submit-feedback', methods=['POST'])
def submit_feedback():
    data = request.json
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            UPDATE applications 
            SET feedback = %s 
            WHERE id = %s
        """, (data['feedback'], data['applicationId']))
        
        conn.commit()
        return jsonify({"success": True})
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/download-certificate/<int:application_id>')
def download_certificate(application_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT certificate_file FROM applications 
            WHERE id = %s AND status = 'approved'
        """, (application_id,))
        
        result = cursor.fetchone()
        
        if result and result['certificate_file']:
            # Build full path from relative stored path
            cert_path = os.path.join(UPLOADS_DIR, result['certificate_file'])
            if os.path.exists(cert_path):
                return send_file(cert_path, as_attachment=True)
            else:
                return jsonify({"error": "Certificate file not found on server"}), 404
        else:
            return jsonify({"error": "Certificate not found"}), 404
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
    finally:
        cursor.close()
        conn.close()
        conn.close()

# ==================== OPERATOR ROUTES ====================

@app.route('/api/pending-applications')
def get_pending_applications():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT a.*, ap.full_name as applicant_name, ap.email, ap.phone
            FROM applications a
            JOIN applicants ap ON a.applicant_id = ap.id
            WHERE a.status = 'pending'
            ORDER BY a.applied_date ASC
        """)
        
        applications = cursor.fetchall()
        return jsonify(applications)
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/approved-applications')
def get_approved_applications():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT a.*, ap.full_name as applicant_name
            FROM applications a
            JOIN applicants ap ON a.applicant_id = ap.id
            WHERE a.status = 'approved'
            ORDER BY a.approved_date DESC
        """)
        
        applications = cursor.fetchall()
        return jsonify(applications)
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/application-details/<int:application_id>')
def get_application_details(application_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT a.*, ap.full_name as applicant_name, ap.email, ap.phone, ap.address
            FROM applications a
            JOIN applicants ap ON a.applicant_id = ap.id
            WHERE a.id = %s
        """, (application_id,))
        
        application = cursor.fetchone()
        
        cursor.execute("""
            SELECT document_type, document_path FROM documents 
            WHERE application_id = %s
        """, (application_id,))
        
        documents = cursor.fetchall()
        
        for doc in documents:
            application[f"{doc['document_type']}_path"] = doc['document_path']
        
        return jsonify(application)
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/approve-application', methods=['POST'])
def approve_application():
    application_id = request.form.get('application_id')
    
    certificate_file = request.files.get('certificate')
    certificate_path = None
    
    if certificate_file and allowed_file(certificate_file.filename):
        filename = f"cert_{uuid.uuid4()}_{secure_filename(certificate_file.filename)}"
        certificate_path = os.path.join(app.config['UPLOAD_FOLDER'], 'certificates', filename)
        certificate_file.save(certificate_path)
        # store web-friendly relative path
        certificate_path = os.path.relpath(certificate_path, UPLOADS_DIR).replace('\\', '/')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            UPDATE applications 
            SET status = 'approved', 
                certificate_file = %s,
                approved_date = NOW()
            WHERE id = %s
        """, (certificate_path, application_id))
        
        conn.commit()
        return jsonify({"success": True})
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/reject-application', methods=['POST'])
def reject_application():
    data = request.json
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            UPDATE applications 
            SET status = 'rejected', 
                rejection_reason = %s
            WHERE id = %s
        """, (data['reason'], data['application_id']))
        
        conn.commit()
        return jsonify({"success": True})
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/rejected-applications')
def get_rejected_applications():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT a.*, ap.full_name as applicant_name, ap.email, ap.phone
            FROM applications a
            JOIN applicants ap ON a.applicant_id = ap.id
            WHERE a.status = 'rejected'
            ORDER BY a.applied_date DESC
        """)
        
        applications = cursor.fetchall()
        return jsonify(applications)
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/application-statistics')
def get_application_statistics():
    """Get total, pending, and rejected application counts"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            SELECT 
                COUNT(*) as total_count,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_count,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count
            FROM applications
        """)
        
        stats = cursor.fetchone()
        return jsonify({
            'total': stats['total_count'] or 0,
            'pending': stats['pending_count'] or 0,
            'rejected': stats['rejected_count'] or 0,
            'approved': stats['approved_count'] or 0
        })
    
    finally:
        cursor.close()
        conn.close()

@app.route('/api/all-applicants')
def get_all_applicants():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get all applicants with their application count
        cursor.execute('''
            SELECT 
                a.id, 
                a.full_name, 
                a.email, 
                a.phone, 
                a.address,
                a.created_at,
                COUNT(ap.id) as total_applications
            FROM applicants a
            LEFT JOIN applications ap ON a.id = ap.applicant_id
            GROUP BY a.id, a.full_name, a.email, a.phone, a.address, a.created_at
            ORDER BY a.created_at DESC
        ''')
        
        applicants = cursor.fetchall()
        cursor.close()
        conn.close()
        
        return jsonify(applicants)
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/operators')
def get_operators():
    """Get list of support staff/operators for applicants to contact"""
    try:
        # Return hardcoded operator for now
        operators = [
            {
                'id': 1,
                'name': 'Subash',
                'role': 'operator',
                'title': 'Support Staff',
                'email': 'operator@example.com'
            }
        ]
        return jsonify(operators)
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/upload-certificate/<int:application_id>', methods=['POST'])
def upload_certificate(application_id):
    """Upload certificate file for an approved application"""
    try:
        certificate_file = request.files.get('certificate')
        
        if not certificate_file:
            return jsonify({'success': False, 'message': 'No certificate file provided'}), 400
        
        if not allowed_file(certificate_file.filename):
            return jsonify({'success': False, 'message': 'Invalid file type. Allow PDF, JPG, PNG'}), 400
        
        # Check if application exists and is approved
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("SELECT status FROM applications WHERE id = %s", (application_id,))
        result = cursor.fetchone()
        
        if not result:
            cursor.close()
            conn.close()
            return jsonify({'success': False, 'message': 'Application not found'}), 404
        
        # Save certificate file
        filename = f"cert_{uuid.uuid4()}_{secure_filename(certificate_file.filename)}"
        certificate_path = os.path.join(app.config['UPLOAD_FOLDER'], 'certificates', filename)
        certificate_file.save(certificate_path)
        
        # Store web-friendly relative path
        certificate_path_web = os.path.relpath(certificate_path, UPLOADS_DIR).replace('\\', '/')
        
        # Update application with certificate
        cursor.execute("""
            UPDATE applications 
            SET certificate_file = %s
            WHERE id = %s
        """, (certificate_path_web, application_id))
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Certificate uploaded successfully', 'file_path': certificate_path_web})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/send-message', methods=['POST'])
def send_message():
    """Send a message between operator and applicant"""
    try:
        data = request.json
        sender_id = data.get('sender_id')
        sender_type = data.get('sender_type')  # 'applicant' or 'operator'
        receiver_id = data.get('receiver_id')
        receiver_type = data.get('receiver_type')  # 'applicant' or 'operator'
        message_text = data.get('message')
        application_id = data.get('application_id')
        
        if not all([sender_id, sender_type, receiver_id, receiver_type, message_text]):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO messages (sender_id, sender_type, receiver_id, receiver_type, application_id, message_text)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (sender_id, sender_type, receiver_id, receiver_type, application_id, message_text))
        
        conn.commit()
        message_id = cursor.lastrowid
        cursor.close()
        conn.close()
        
        return jsonify({'success': True, 'message_id': message_id, 'timestamp': str(datetime.now())})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get-messages/<int:user_id>/<user_type>', methods=['GET'])
def get_messages(user_id, user_type):
    """Get all messages for a user (applicant or operator)"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        if user_type == 'applicant':
            cursor.execute("""
                SELECT * FROM messages 
                WHERE (receiver_id = %s AND receiver_type = 'applicant') 
                OR (sender_id = %s AND sender_type = 'applicant')
                ORDER BY created_at ASC
                LIMIT 100
            """, (user_id, user_id))
        else:  # operator
            cursor.execute("""
                SELECT * FROM messages 
                WHERE (receiver_id = %s AND receiver_type = 'operator')
                OR (sender_id = %s AND sender_type = 'operator')
                ORDER BY created_at ASC
                LIMIT 100
            """, (user_id, user_id))
        
        messages = cursor.fetchall()
        cursor.close()
        conn.close()
        
        return jsonify(messages)
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get-conversation/<int:user_id>/<user_type>/<int:other_user_id>', methods=['GET'])
def get_conversation(user_id, user_type, other_user_id):
    """Get conversation messages between two specific users"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Determine other user type
        other_user_type = 'operator' if user_type == 'applicant' else 'applicant'
        
        cursor.execute("""
            SELECT * FROM messages 
            WHERE ((sender_id = %s AND receiver_id = %s) OR (sender_id = %s AND receiver_id = %s))
            ORDER BY created_at ASC
        """, (user_id, other_user_id, other_user_id, user_id))
        
        messages = cursor.fetchall()
        
        # Mark messages as read for current user
        cursor.execute("""
            UPDATE messages 
            SET is_read = TRUE 
            WHERE receiver_id = %s AND sender_id = %s AND is_read = FALSE
        """, (user_id, other_user_id))
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify(messages)
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/unread-count/<int:user_id>/<user_type>', methods=['GET'])
def get_unread_count(user_id, user_type):
    """Get count of unread messages for a user"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("""
            SELECT COUNT(*) as unread_count FROM messages 
            WHERE receiver_id = %s AND receiver_type = %s AND is_read = FALSE
        """, (user_id, user_type))
        
        result = cursor.fetchone()
        cursor.close()
        conn.close()
        
        return jsonify({'unread_count': result['unread_count']})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

FRONTEND_DIR = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))
ASSETS_DIR = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'assets'))


@app.route('/', defaults={'path': 'index.html'})
@app.route('/<path:path>')
def serve_frontend(path):
    # Serve frontend files from the `frontend` directory so backend and frontend
    # can run on the same port (useful for deployment/testing).
    target = os.path.join(FRONTEND_DIR, path)
    if os.path.exists(target) and os.path.isfile(target):
        return send_from_directory(FRONTEND_DIR, path)
    # If not found, fall back to index.html for SPA routing
    return send_from_directory(FRONTEND_DIR, 'index.html')


@app.route('/uploads/<path:filename>')
def serve_uploads(filename):
    # Serve uploaded documents and certificates
    filepath = os.path.join(UPLOADS_DIR, filename)
    if not os.path.exists(filepath):
        return jsonify({"error": "File not found"}), 404
    return send_from_directory(UPLOADS_DIR, filename)


@app.route('/assets/<path:filename>')
def serve_assets(filename):
    # Serve static assets like logos
    return send_from_directory(ASSETS_DIR, filename)


@app.route('/favicon.ico')
def favicon():
    return ('', 204)


if __name__ == '__main__':
    app.run(debug=True, port=5000)