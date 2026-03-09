#!/usr/bin/env python3
"""Setup script to create the messages table"""

import mysql.connector
from mysql.connector import Error

try:
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='Subash@23',
        database='eseva_revenue_portal'
    )
    cursor = conn.cursor()
    
    # Create messages table
    sql = '''
    CREATE TABLE IF NOT EXISTS messages (
        id INT PRIMARY KEY AUTO_INCREMENT,
        sender_id INT NOT NULL,
        sender_type ENUM('applicant', 'operator') NOT NULL,
        receiver_id INT NOT NULL,
        receiver_type ENUM('applicant', 'operator') NOT NULL,
        application_id INT,
        message_text TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
        INDEX idx_messages_sender (sender_id),
        INDEX idx_messages_receiver (receiver_id),
        INDEX idx_messages_read (is_read),
        INDEX idx_messages_created (created_at)
    )
    '''
    
    cursor.execute(sql)
    conn.commit()
    print('✓ Messages table created successfully!')
    cursor.close()
    conn.close()
    
except Error as e:
    print(f'Error: {e}')
except Exception as e:
    print(f'Unexpected error: {e}')
