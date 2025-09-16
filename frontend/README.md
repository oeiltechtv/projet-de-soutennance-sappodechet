# 🗑️ SappoDéchet - Frontend

Application React moderne pour la gestion des déchets urbains et la sensibilisation environnementale.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+ 
- npm ou yarn
- Backend SappoDéchet en cours d'exécution sur le port 5000

### Installation
```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## 🏗️ Architecture

### Structure des composants
```
src/
├── components/          # Composants réutilisables
│   └── Protected.tsx   # Protection des routes par rôle
├── context/            # Contexte global
│   └── AuthContext.tsx # Gestion de l'authentification
├── views/              # Pages de l'application
│   ├── auth/           # Pages d'authentification
│   ├── public/         # Pages publiques
│   ├── user/           # Interface utilisateur citoyen
│   ├── agent/          # Interface agent/mairie
│   └── admin/          # Interface administrateur
├── api/                # Configuration API
│   └── client.ts       # Client Axios configuré
├── theme.ts            # Thème MUI personnalisé
└── routes.tsx          # Configuration des routes
```

### Technologies utilisées
- **React 18** avec TypeScript
- **Material-UI (MUI)** pour l'interface
- **React Router DOM** pour la navigation
- **Axios** pour les requêtes API
- **Vite** comme bundler

## 🔐 Authentification

### Rôles utilisateurs
- **Citoyen** : Signalement de déchets, suivi des rapports
- **Agent** : Gestion des signalements, mise à jour des statuts
- **Admin** : Gestion des utilisateurs, statistiques complètes

### Flux d'authentification
1. Inscription avec validation du téléphone guinéen (+224XXXXXXXXX)
2. Connexion sécurisée avec JWT
3. Redirection automatique selon le rôle
4. Protection des routes par niveau d'accès

## 📱 Fonctionnalités principales

### 🏠 Page d'accueil publique
- Présentation du projet
- Appels à l'action (inscription/connexion)
- Navigation vers les sections publiques

### 🔐 Authentification
- **Connexion** : Interface moderne avec validation
- **Inscription** : Formulaire complet avec validation téléphone

### 👤 Tableau de bord utilisateur
- Interface adaptée au rôle
- Navigation rapide vers les fonctionnalités
- Actions contextuelles selon les permissions

### 🗑️ Gestion des signalements
- **Nouveau signalement** : Formulaire avec upload photo
- **Mes signalements** : Liste et gestion des rapports
- **Gestion agent** : Tableau complet avec filtres

### 📅 Plannings de collecte
- Affichage public des plannings
- Création/modification (agents/admins)
- Interface calendrier moderne

### 📊 Administration
- **Gestion utilisateurs** : CRUD complet des comptes
- **Statistiques** : Tableaux de bord et analyses

### 📚 Sensibilisation
- Page éducative sur la propreté
- Conseils pratiques de gestion des déchets
- Ressources pédagogiques

## 🎨 Design et UX

### Thème personnalisé
- Couleurs vertes/bleues (environnement)
- Typographie optimisée et lisible
- Composants avec animations et transitions

### Responsive design
- Interface mobile-first
- Adaptation automatique aux écrans
- Navigation intuitive sur tous les appareils

## ⚙️ Configuration

### Variables d'environnement
```bash
# .env.local
VITE_API_URL=http://localhost:5000
```

### Configuration Vite
- Port de développement : 5173
- Hot reload activé
- Alias de chemins configurés

## 🚀 Déploiement

### Build de production
```bash
npm run build
```

### Prévisualisation du build
```bash
npm run preview
```

## 🔧 Développement

### Scripts disponibles
```bash
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run preview      # Prévisualisation du build
npm run lint         # Vérification du code
```

### Structure des composants
Chaque composant suit une structure cohérente :
- Imports organisés
- Types TypeScript définis
- Gestion d'état avec hooks
- Gestion des erreurs
- Interface responsive

## 📝 Notes de développement

### Gestion des erreurs
- Affichage des erreurs utilisateur
- Fallbacks pour les données manquantes
- Messages d'erreur informatifs

### Performance
- Lazy loading des composants
- Optimisation des re-renders
- Gestion efficace de l'état

### Accessibilité
- Navigation au clavier
- Contrastes appropriés
- Labels et descriptions

## 🤝 Contribution

### Standards de code
- TypeScript strict
- Composants fonctionnels avec hooks
- Props typées et validées
- Gestion d'erreur robuste

### Tests
- Tests unitaires recommandés
- Tests d'intégration pour les composants critiques
- Validation des formulaires

## 📞 Support

Pour toute question ou problème :
1. Vérifier que le backend fonctionne sur le port 5000
2. Consulter la console du navigateur pour les erreurs
3. Vérifier la configuration des variables d'environnement

---

**SappoDéchet** - Ensemble pour une ville plus propre et durable 🌱
