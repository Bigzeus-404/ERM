import sqlite3
import hashlib
import os

DB_FILE = "users.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Create users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user'
    )
    """)
    conn.commit()

    # Seed default admin if not exists
    cursor.execute("SELECT * FROM users WHERE username = ?", ("admin",))
    if not cursor.fetchone():
        admin_salt = os.urandom(16).hex()
        # default admin password: adminpassword
        admin_hash = hashlib.sha256(("adminpassword" + admin_salt).encode('utf-8')).hexdigest()
        cursor.execute("""
        INSERT INTO users (username, email, password_hash, salt, role)
        VALUES (?, ?, ?, ?, ?)
        """, ("admin", "admin@example.com", admin_hash, admin_salt, "admin"))
        conn.commit()
    conn.close()

def hash_password(password, salt=None):
    if salt is None:
        salt = os.urandom(16).hex()
    password_hash = hashlib.sha256((password + salt).encode('utf-8')).hexdigest()
    return password_hash, salt

def register_user(username, email, password):
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    password_hash, salt = hash_password(password)
    try:
        cursor.execute("""
        INSERT INTO users (username, email, password_hash, salt, role)
        VALUES (?, ?, ?, ?, 'user')
        """, (username, email, password_hash, salt))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def verify_user(username, password):
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT id, username, email, password_hash, salt, role FROM users WHERE username = ?", (username,))
    row = cursor.fetchone()
    conn.close()
    if row:
        user_id, uname, email, p_hash, salt, role = row
        test_hash, _ = hash_password(password, salt)
        if test_hash == p_hash:
            return {
                "id": user_id,
                "username": uname,
                "email": email,
                "role": role
            }
    return None

def reset_password(username, email, new_password):
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT id, salt FROM users WHERE username = ? AND email = ?", (username, email))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return False

    user_id, old_salt = row
    new_hash, _ = hash_password(new_password, old_salt)
    cursor.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, user_id))
    conn.commit()
    conn.close()
    return True

def get_all_users():
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT id, username, email, role FROM users")
    rows = cursor.fetchall()
    conn.close()

    users = []
    for r in rows:
        users.append({
            "id": r[0],
            "username": r[1],
            "email": r[2],
            "role": r[3]
        })
    return users

def update_user_role(user_id, new_role):
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Ensure we don't end up with absolutely zero admins
    cursor.execute("SELECT role FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    if row and row[0] == 'admin' and new_role != 'admin':
        # Check if there's at least one other admin
        cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'")
        count = cursor.fetchone()[0]
        if count <= 1:
            conn.close()
            return False, "Cannot demote the last remaining admin."

    cursor.execute("UPDATE users SET role = ? WHERE id = ?", (new_role, user_id))
    conn.commit()
    conn.close()
    return True, "Role updated successfully."

def delete_user(user_id):
    init_db()
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Check if user is the last remaining admin
    cursor.execute("SELECT role FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    if row and row[0] == 'admin':
        cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'")
        count = cursor.fetchone()[0]
        if count <= 1:
            conn.close()
            return False, "Cannot delete the last remaining admin user."

    cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return True, "User deleted successfully."
