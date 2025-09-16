# Collection Postman - SappoDéchet API

## Configuration de base
- **Base URL**: `http://localhost:4000` (ou le PORT de ton .env)
- **Headers par défaut**: `Content-Type: application/json`

## 1. AUTHENTIFICATION

### 1.1 Inscription
- **Method**: `POST`
- **URL**: `/api/auth/inscription`
- **Body** (raw JSON):
```json
{
  "nomComplet": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
```
- **Réponse attendue**: 201 avec `user` et `accessToken`

### 1.2 Connexion
- **Method**: `POST`
- **URL**: `/api/auth/connexion`
- **Body** (raw JSON):
```json
{
  "email": "john@example.com",
  "password": "123456"
}
```
- **Réponse attendue**: 200 avec `user` et `accessToken`

### 1.3 Profil utilisateur
- **Method**: `GET`
- **URL**: `/api/auth/moi`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Réponse attendue**: 200 avec `user`

### 1.4 Mise à jour profil
- **Method**: `PUT`
- **URL**: `/api/auth/moi`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Body** (raw JSON):
```json
{
  "nomComplet": "John Doe Updated",
  "telephone": "+224123456789",
  "adresse": "Conakry, Guinée"
}
```
- **Réponse attendue**: 200 avec `user` mis à jour

## 2. SIGNALEMENTS (Citoyens)

### 2.1 Créer un signalement (avec photo)
- **Method**: `POST`
- **URL**: `/api/signalements`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Body** (form-data):
  - `lieu`: "Marché Madina" (text)
  - `quartier`: "Matam" (text)
  - `typeDechet`: "plastique" (text, optionnel)
  - `description`: "Déchets plastiques abandonnés" (text, optionnel)
  - `photo`: [fichier image] (file)
- **Réponse attendue**: 201 avec `report` incluant `photoAvantUrl`

### 2.2 Lister mes signalements
- **Method**: `GET`
- **URL**: `/api/signalements/moi`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Query params** (optionnels):
  - `status`: "en_attente" | "en_cours" | "resolu"
- **Réponse attendue**: 200 avec `data` (array de signalements)

### 2.3 Modifier mon signalement
- **Method**: `PUT`
- **URL**: `/api/signalements/moi/{id}`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Body** (raw JSON):
```json
{
  "lieu": "Nouveau lieu",
  "quartier": "Nouveau quartier",
  "typeDechet": "vegetaux",
  "description": "Description mise à jour"
}
```
- **Réponse attendue**: 200 avec `report` mis à jour

### 2.4 Supprimer mon signalement
- **Method**: `DELETE`
- **URL**: `/api/signalements/moi/{id}`
- **Headers**: `Authorization: Bearer {accessToken}`
- **Réponse attendue**: 200 avec `success: true`
- **Note**: Seuls les signalements en attente ou résolus peuvent être supprimés

## 3. SIGNALEMENTS (Agents/Admin)

### 3.1 Lister tous les signalements
- **Method**: `GET`
- **URL**: `/api/signalements`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle agent ou admin)
- **Query params** (optionnels):
  - `quartier`: "Matam"
  - `status`: "en_attente"
  - `type`: "plastique"
  - `from`: "2024-01-01"
  - `to`: "2024-12-31"
  - `page`: 1
  - `limit`: 20
- **Réponse attendue**: 200 avec `data` et `total`

### 3.2 Changer le statut d'un signalement
- **Method**: `PATCH`
- **URL**: `/api/signalements/{id}/statut`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle agent ou admin)
- **Body** (form-data):
  - `status`: "en_cours" | "resolu"
  - `comment`: "Intervention en cours" (text, optionnel)
  - `photo`: [fichier image] (file, optionnel)
- **Réponse attendue**: 200 avec `report` mis à jour

### 3.3 Supprimer un signalement (Admin uniquement)
- **Method**: `DELETE`
- **URL**: `/api/signalements/{id}`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Réponse attendue**: 200 avec `success: true`

## 4. UTILISATEURS (Admin uniquement)

### 4.1 Lister tous les utilisateurs
- **Method**: `GET`
- **URL**: `/api/utilisateurs`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Query params** (optionnels):
  - `role`: "citoyen" | "agent" | "admin"
  - `q`: "recherche" (nom ou email)
  - `page`: 1
  - `limit`: 20
- **Réponse attendue**: 200 avec `data` et `total`

### 4.2 Créer un agent
- **Method**: `POST`
- **URL**: `/api/utilisateurs`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Body** (raw JSON):
```json
{
  "nomComplet": "Agent Test",
  "email": "agent@test.com",
  "password": "motdepasse123",
  "role": "agent",
  "telephone": "+224123456789"
}
```
- **Réponse attendue**: 201 avec `user` créé

### 4.3 Supprimer un utilisateur
- **Method**: `DELETE`
- **URL**: `/api/utilisateurs/{id}`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Réponse attendue**: 200 avec `success: true`
- **Note**: Impossible de supprimer son propre compte

### 4.4 Modifier un utilisateur
- **Method**: `PUT`
- **URL**: `/api/utilisateurs/{id}`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Body** (raw JSON):
```json
{
  "nomComplet": "Nouveau nom",
  "telephone": "+224987654321",
  "adresse": "Nouvelle adresse",
  "role": "agent",
  "actif": true
}
```
- **Réponse attendue**: 200 avec `user`

### 4.4 Activer/Désactiver un utilisateur
- **Method**: `PATCH`
- **URL**: `/api/utilisateurs/{id}/bascule`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Réponse attendue**: 200 avec `user` (actif inversé)

## 5. PLANNINGS DE COLLECTE

### 5.1 Lister les plannings (public)
- **Method**: `GET`
- **URL**: `/api/plannings`
- **Query params** (optionnels):
  - `quartier`: "Matam"
  - `from`: "2024-01-01"
  - `to`: "2024-12-31"
- **Réponse attendue**: 200 avec `data` (array de plannings)

### 5.2 Créer un planning (Agent/Admin)
- **Method**: `POST`
- **URL**: `/api/plannings`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle agent ou admin)
- **Body** (raw JSON):
```json
{
  "quartier": "Matam",
  "date": "2024-12-25T08:00:00.000Z",
  "description": "Collecte des déchets ménagers"
}
```
- **Réponse attendue**: 201 avec `schedule`

### 5.3 Modifier un planning (Agent/Admin)
- **Method**: `PUT`
- **URL**: `/api/plannings/{id}`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle agent ou admin)
- **Body** (raw JSON):
```json
{
  "quartier": "Matam",
  "date": "2024-12-26T08:00:00.000Z",
  "description": "Collecte reportée",
  "publie": true
}
```
- **Réponse attendue**: 200 avec `schedule`

### 5.4 Supprimer un planning (Admin uniquement)
- **Method**: `DELETE`
- **URL**: `/api/plannings/{id}`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Réponse attendue**: 200 avec `success: true`

## 6. STATISTIQUES (Admin uniquement)

### 6.1 Obtenir les statistiques
- **Method**: `GET`
- **URL**: `/api/statistiques`
- **Headers**: `Authorization: Bearer {accessToken}` (rôle admin)
- **Réponse attendue**: 200 avec:
  - `totalReports`: nombre total de signalements
  - `byDistrict`: signalements par quartier
  - `byType`: signalements par type de déchet
  - `resolutionRate`: taux de résolution
  - `avgTreatmentMs`: temps moyen de traitement

## 7. UPLOAD D'IMAGES

### 7.1 Accéder aux images
- **URL**: `http://localhost:4000/uploads/{nom_fichier}`
- **Exemple**: `http://localhost:4000/uploads/image-1234567890.jpg`

### 7.2 Formats acceptés
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)
- Taille maximale: 5MB

## 8. RÔLES ET PERMISSIONS

### 8.1 Citoyen
- ✅ Créer/modifier/supprimer ses signalements
- ✅ Voir ses signalements
- ✅ Modifier son profil
- ❌ Accéder aux statistiques
- ❌ Gérer les utilisateurs

### 8.2 Agent
- ✅ Tout ce qu'un citoyen peut faire
- ✅ Voir tous les signalements
- ✅ Changer le statut des signalements
- ✅ Créer/modifier les plannings
- ❌ Accéder aux statistiques
- ❌ Gérer les utilisateurs

### 8.3 Admin
- ✅ Tout ce qu'un agent peut faire
- ✅ Accéder aux statistiques
- ✅ Gérer tous les utilisateurs
- ✅ Supprimer les plannings

## 9. TESTS RECOMMANDÉS

1. **Test complet d'un citoyen**:
   - Inscription → Connexion → Créer signalement avec photo → Voir ses signalements

2. **Test d'un agent**:
   - Créer un agent (admin) → Connexion → Voir tous signalements → Changer statut avec photo

3. **Test admin**:
   - Connexion admin → Voir statistiques → Gérer utilisateurs → Créer plannings

4. **Test des validations**:
   - Téléphone invalide
   - Email invalide
   - Champs manquants
   - Rôles insuffisants

## 10. VARIABLES ENVIRONNEMENT

Créer un fichier `.env`:
```env
PORT=4000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/sappodechet
MONGODB_DB=sappodechet
JWT_SECRET=ton_secret_jwt_super_securise
NODE_ENV=development
```

