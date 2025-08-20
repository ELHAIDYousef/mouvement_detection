from flask import Flask, jsonify, send_from_directory, request, session
from flask_cors import CORS
import csv
import os
import json
import hashlib
from functools import wraps

app = Flask(__name__)
app.secret_key = 'votre_clef_secrete_changez_moi'  # Changez cette clé en production
CORS(app, supports_credentials=True)

CSV_FILE = "mouvements.csv"
CAPTURES_DIR = "captures"
USERS_FILE = "users.json"

# -----------------------
# Security Mode Variables
# -----------------------
security_mode = False
schedule_enabled = False
schedule_start = "22:00"  # default 10PM
schedule_end = "06:00"    # default 6AM

# -----------------------
# Users Management
# -----------------------
def init_users_file():
    if not os.path.exists(USERS_FILE):
        default_password = hashlib.sha256("admin123".encode()).hexdigest()
        users = {
            "admin": {
                "password": default_password,
                "created_at": "2024-08-04"
            }
        }
        with open(USERS_FILE, 'w') as f:
            json.dump(users, f, indent=2)
        print("🔑 Fichier utilisateur créé avec login: admin, mot de passe: admin123")

def load_users():
    try:
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def login_required(f):
    from functools import wraps
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

# -----------------------
# Authentication Endpoints
# -----------------------
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400

    users = load_users()
    hashed_password = hashlib.sha256(password.encode()).hexdigest()

    if username in users and users[username]['password'] == hashed_password:
        session['user_id'] = username
        return jsonify({'message': 'Login successful', 'user': username}), 200
    else:
        return jsonify({'error': 'Invalid credentials'}), 401

@app.route("/api/logout", methods=["POST"])
@login_required
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logout successful'}), 200

@app.route("/api/status", methods=["GET"])
def status():
    if 'user_id' in session:
        return jsonify({'authenticated': True, 'user': session['user_id']}), 200
    else:
        return jsonify({'authenticated': False}), 200

@app.route("/api/change-password", methods=["POST"])
@login_required
def change_password():
    data = request.get_json()
    current_password = data.get('currentPassword')
    new_password = data.get('newPassword')

    if not current_password or not new_password:
        return jsonify({'error': 'Current and new password required'}), 400

    users = load_users()
    username = session['user_id']

    current_hashed = hashlib.sha256(current_password.encode()).hexdigest()
    if users[username]['password'] != current_hashed:
        return jsonify({'error': 'Current password is incorrect'}), 400

    new_hashed = hashlib.sha256(new_password.encode()).hexdigest()
    users[username]['password'] = new_hashed
    save_users(users)

    return jsonify({'message': 'Password changed successfully'}), 200

# -----------------------
# Movements API
# -----------------------
def read_mouvements():
    mouvements = []
    if not os.path.exists(CSV_FILE):
        return mouvements

    with open(CSV_FILE, newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            mouvements.append(row)

    mouvements.reverse()
    return mouvements


@app.route("/api/mouvements", methods=["GET"])
@login_required
def get_mouvements():
    data = read_mouvements()
    return jsonify(data)

@app.route("/captures/<filename>")
@login_required
def get_capture(filename):
    return send_from_directory(CAPTURES_DIR, filename)

# -----------------------
# Security Mode API
# -----------------------
@app.route("/api/security/enable", methods=["POST"])
@login_required
def enable_security():
    global security_mode
    security_mode = True
    return jsonify({"message": "Security mode enabled"}), 200

@app.route("/api/security/disable", methods=["POST"])
@login_required
def disable_security():
    global security_mode
    security_mode = False
    return jsonify({"message": "Security mode disabled"}), 200

# 🚨 Rendue PUBLIQUE pour main.py
@app.route("/api/security/status", methods=["GET"])
def security_status():
    global security_mode, schedule_enabled, schedule_start, schedule_end
    return jsonify({
        "enabled": security_mode,
        "schedule_enabled": schedule_enabled,
        "schedule_start": schedule_start,
        "schedule_end": schedule_end
    }), 200

@app.route("/api/security/schedule", methods=["POST"])
@login_required
def set_schedule():
    global schedule_enabled, schedule_start, schedule_end
    data = request.get_json()
    schedule_enabled = data.get("enabled", False)
    schedule_start = data.get("start", "22:00")
    schedule_end = data.get("end", "06:00")
    return jsonify({
        "message": "Schedule updated",
        "enabled": schedule_enabled,
        "start": schedule_start,
        "end": schedule_end
    }), 200

if __name__ == "__main__":
    init_users_file()
    app.run(debug=True)
