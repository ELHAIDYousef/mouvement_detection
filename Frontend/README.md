# 🔐 Système de Détection de Mouvements avec Authentification

Application complète de surveillance des mouvements avec authentification sécurisée.

## 🚀 Démarrage Rapide

### 1. **Backend (Flask)**

```bash
# Copier le code backend dans backend/app.py
cd backend
pip install flask flask-cors
python app.py
```

Le backend démarre sur `http://localhost:5000`

### 2. **Frontend (React)**

```bash
# Dans le dossier detection-mouvements
bun install
bun run dev
```

Le frontend démarre sur `http://localhost:5173`

## 🔑 **Authentification**

### **Connexion par défaut :**
- **Utilisateur :** `admin`
- **Mot de passe :** `admin123`

### **Fonctionnalités :**
- ✅ **Page de connexion** sécurisée
- ✅ **Protection** de toutes les routes et API endpoints
- ✅ **Changement de mot de passe** après connexion
- ✅ **Déconnexion** avec nettoyage de session
- ✅ **Sessions persistantes** (Flask sessions + cookies)

## 📁 **Structure des Fichiers**

```
backend/
├── app.py              # Serveur Flask avec authentification
├── users.json          # Stockage sécurisé des utilisateurs (créé auto)
├── mouvements.csv      # Données des mouvements détectés
└── captures/           # Images des captures

frontend/
├── src/
│   ├── contexts/auth-context.tsx      # Contexte d'authentification
│   ├── components/
│   │   ├── login-page.tsx             # Page de connexion
│   │   ├── change-password.tsx        # Modal changement MDP
│   │   └── protected-route.tsx        # Protection des routes
│   └── App.tsx                        # Application principale
```

## 🛡️ **Sécurité**

### **Backend :**
- **Hachage SHA-256** des mots de passe
- **Sessions Flask** sécurisées
- **Protection CORS** configurée
- **Middleware d'authentification** sur tous les endpoints

### **Frontend :**
- **Contexte d'authentification** React
- **Protection automatique** des routes
- **Gestion des erreurs** 401/403
- **Cookies sécurisés** avec credentials

## 🔧 **Utilisation**

### **1. Première connexion :**
1. Démarrer le backend Flask
2. Accéder au frontend
3. Se connecter avec `admin` / `admin123`

### **2. Changer le mot de passe :**
1. Cliquer sur "Changer le mot de passe" dans l'en-tête
2. Entrer le mot de passe actuel
3. Définir le nouveau mot de passe

### **3. Utilisation normale :**
- Toutes les fonctionnalités habituelles sont disponibles
- Déconnexion avec le bouton rouge dans l'en-tête
- Session automatiquement renouvelée

## 📡 **API Endpoints**

### **Authentification :**
- `POST /api/login` - Connexion
- `POST /api/logout` - Déconnexion
- `GET /api/status` - Statut de connexion
- `POST /api/change-password` - Changement de mot de passe

### **Données (protégées) :**
- `GET /api/mouvements` - Liste des mouvements
- `GET /captures/<filename>` - Images des captures

## 🎨 **Design**

- **Design system cohérent** avec l'application existante
- **Mode sombre/clair** disponible
- **Interface responsive** pour tous les appareils
- **Notifications toast** pour les actions
- **États de chargement** et gestion d'erreurs

## 🔄 **Workflow Complet**

1. **Démarrage** → Page de connexion
2. **Authentification** → Redirection vers dashboard
3. **Utilisation** → Toutes fonctionnalités disponibles
4. **Sécurité** → Session automatique + protection
5. **Déconnexion** → Retour à la page de connexion

---

## 🛠️ **Développement**

L'authentification est **simple et extensible** :

- **Un seul utilisateur** (configurable dans `users.json`)
- **Pas de base de données** complexe nécessaire
- **Code minimaliste** et facile à comprendre
- **Prêt pour la production** avec sécurité basique

**Perfect pour débuter** avec l'authentification web ! 🎯
