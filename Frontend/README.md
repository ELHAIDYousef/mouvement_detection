# 🔐 Système de Détection de Mouvements avec Authentification & Contrôle de Sécurité

Application complète de surveillance des mouvements avec authentification sécurisée et contrôles de sécurité avancés.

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

## 🛡️ **Contrôle de Sécurité**

### **Nouvelles fonctionnalités :**
- 🔘 **Toggle de sécurité** - Activer/désactiver la détection en un clic
- 🏷️ **Badge de statut** - Vert (Actif) / Rouge (Inactif) en temps réel
- ⏰ **Planning automatique** - Configuration des heures d'activation
- 📅 **Affichage du planning** - "Planifié : 22:00 → 06:00"

### **Interface de contrôle :**
```
┌─────────────────────────────────────────┐
│ 🛡️ Mode Sécurité              [ACTIF]   │
│ ──────────────────────────────────────  │
│ ⚫ Activer surveillance    [Planning]   │
│ 🕘 Planifié : 22:00 → 06:00            │
└─────────────────────────────────────────┘
```

## 📁 **Structure des Fichiers**

```
backend/
├── app.py              # Serveur Flask avec authentification
├── users.json          # Stockage sécurisé des utilisateurs (créé auto)
├── mouvements.csv      # Données des mouvements détectés
└── captures/           # Images des captures

frontend/
├── src/
│   ├── contexts/auth-context.tsx          # Contexte d'authentification
│   ├── components/
│   │   ├── login-page.tsx                 # Page de connexion
│   │   ├── change-password.tsx            # Modal changement MDP
│   │   ├── protected-route.tsx            # Protection des routes
│   │   ├── security-control.tsx           # Contrôle de sécurité
│   │   └── schedule-modal.tsx             # Configuration du planning
│   └── types/
│       ├── movement.ts                    # Types des mouvements
│       └── security.ts                    # Types de sécurité
│   └── App.tsx                            # Application principale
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

### **2. Contrôle de sécurité :**
1. **Toggle principal** - Activer/désactiver la surveillance
2. **Badge de statut** - Voir l'état en temps réel
3. **Bouton "Planning"** - Configurer les heures automatiques

### **3. Configuration du planning :**
1. Cliquer sur "Planning" dans le contrôle de sécurité
2. **Activer le planning automatique**
3. **Définir les heures** de début et fin (ex: 22:00 → 06:00)
4. **Sauvegarder** - Le planning s'affiche sous le contrôle

### **4. Utilisation normale :**
- Toutes les fonctionnalités habituelles sont disponibles
- **Contrôle manuel** possible même avec planning activé
- **Notifications** pour les changements de statut

## 📡 **API Endpoints**

### **Authentification :**
- `POST /api/login` - Connexion
- `POST /api/logout` - Déconnexion
- `GET /api/status` - Statut de connexion
- `POST /api/change-password` - Changement de mot de passe

### **Contrôle de sécurité :**
- `POST /api/security/enable` - Activer la détection
- `POST /api/security/disable` - Désactiver la détection
- `GET /api/security/status` - Statut de sécurité
- `POST /api/security/schedule` - Configurer le planning

### **Données (protégées) :**
- `GET /api/mouvements` - Liste des mouvements
- `GET /captures/<filename>` - Images des captures

## 🎨 **Design**

- **Design system cohérent** avec l'application existante
- **Mode sombre/clair** disponible
- **Interface responsive** pour tous les appareils
- **Notifications toast** pour les actions
- **États de chargement** et gestion d'erreurs
- **Badges visuels** pour le statut de sécurité
- **Modal élégante** pour la configuration

## 🔄 **Workflow Complet**

1. **Démarrage** → Page de connexion
2. **Authentification** → Redirection vers dashboard
3. **Contrôle de sécurité** → Toggle et configuration du planning
4. **Surveillance** → Détection automatique selon les paramètres
5. **Gestion** → Filtrage, export, notifications temps réel
6. **Déconnexion** → Retour à la page de connexion

## 💡 **Exemples d'utilisation**

### **Surveillance nocturne automatique :**
```
Planning: 22:00 → 06:00
- 22h00 : Sécurité activée automatiquement
- 06h00 : Sécurité désactivée automatiquement
- Manuel : Toujours possible de changer le statut
```

### **Contrôle d'accès bureau :**
```
Planning: 18:00 → 08:00
- Surveillance active en dehors des heures de bureau
- Badge vert = Surveillance active
- Badge rouge = Mode désactivé
```

---

## 🛠️ **Développement**

L'authentification et le contrôle de sécurité sont **simples et extensibles** :

- **Un seul utilisateur** (configurable dans `users.json`)
- **Pas de base de données** complexe nécessaire
- **Code minimaliste** et facile à comprendre
- **APIs REST simples** pour intégration
- **Prêt pour la production** avec sécurité basique

**Perfect pour débuter** avec l'authentification et le contrôle de sécurité web ! 🎯

## 🌐 **Demo en ligne**

**Application déployée :** https://same-r8yyg4ulmfq-latest.netlify.app

- Testez l'authentification avec `admin` / `admin123`
- Explorez les contrôles de sécurité
- Configurez un planning automatique
- Visualisez les données de surveillance
