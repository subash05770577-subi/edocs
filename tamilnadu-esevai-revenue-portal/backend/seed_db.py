import mysql.connector
from config import Config


def seed():
    conn = mysql.connector.connect(
        host=Config.MYSQL_HOST,
        user=Config.MYSQL_USER,
        password=Config.MYSQL_PASSWORD,
        database=Config.MYSQL_DB,
        autocommit=True,
    )
    cur = conn.cursor()

    # Insert a test applicant if not exists
    email = 'test.applicant@example.com'
    cur.execute("SELECT id FROM applicants WHERE email = %s", (email,))
    row = cur.fetchone()
    if row:
        applicant_id = row[0]
        print('Applicant already exists with id', applicant_id)
    else:
        cur.execute(
            "INSERT INTO applicants (full_name, email, phone, password, address) VALUES (%s, %s, %s, %s, %s)",
            ('Test Applicant', email, '9999999999', 'testpasshash', '123 Test St')
        )
        applicant_id = cur.lastrowid
        print('Inserted applicant id', applicant_id)

    # Insert a test application if not exists
    cur.execute("SELECT id FROM applications WHERE applicant_id = %s", (applicant_id,))
    if cur.fetchone():
        print('Application already exists for applicant', applicant_id)
    else:
        cur.execute(
            "INSERT INTO applications (applicant_id, certificate_type, status, applied_date) VALUES (%s, %s, %s, NOW())",
            (applicant_id, 'residence', 'pending')
        )
        app_id = cur.lastrowid
        print('Inserted application id', app_id)

    cur.close()
    conn.close()


if __name__ == '__main__':
    seed()
