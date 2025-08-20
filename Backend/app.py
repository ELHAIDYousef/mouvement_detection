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

# Initialiser le fichier utilisateur s'il n'existe pas
def init_users_file():
    if not os.path.exists(USERS_FILE):
        # Mot de passe par défaut : "admin123"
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

# Charger les utilisateurs
def load_users():
    try:
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {}

# Sauvegarder les utilisateurs
def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

# Décorateur pour protéger les routes
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

# Endpoint de connexion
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

# Endpoint de déconnexion
@app.route("/api/logout", methods=["POST"])
@login_required
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logout successful'}), 200

# Endpoint pour vérifier le statut de connexion
@app.route("/api/status", methods=["GET"])
def status():
    if 'user_id' in session:
        return jsonify({'authenticated': True, 'user': session['user_id']}), 200
    else:
        return jsonify({'authenticated': False}), 200

# Endpoint pour changer le mot de passe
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

    # Vérifier le mot de passe actuel
    current_hashed = hashlib.sha256(current_password.encode()).hexdigest()
    if users[username]['password'] != current_hashed:
        return jsonify({'error': 'Current password is incorrect'}), 400

    # Mettre à jour le mot de passe
    new_hashed = hashlib.sha256(new_password.encode()).hexdigest()
    users[username]['password'] = new_hashed
    save_users(users)

    return jsonify({'message': 'Password changed successfully'}), 200

# Endpoint pour lire les mouvements (protégé)
def read_mouvements():
    mouvements = []
    if not os.path.exists(CSV_FILE):
        return mouvements

    with open(CSV_FILE, newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            mouvements.append(row)
    return mouvements

@app.route("/api/mouvements", methods=["GET"])
@login_required
def get_mouvements():
    data = read_mouvements()
    return jsonify(data)

# Endpoint pour servir les images capturées (protégé)
@app.route("/captures/<filename>")
@login_required
def get_capture(filename):
    return send_from_directory(CAPTURES_DIR, filename)

if __name__ == "__main__":
    init_users_file()
    app.run(debug=True)
