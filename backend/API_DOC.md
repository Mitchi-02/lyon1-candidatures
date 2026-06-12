# API - Guide rapide

> Référence OpenAPI disponible sur [`/openapi.yaml`](openapi.yaml) et Swagger UI sur [`/docs`](http://localhost:4000/docs/).

## Sommaire
- [Auth](#auth)
- [Sessions](#sessions)
- [Profile](#profile)
- [Evaluateurs](#evaluateurs)
- [Candidatures](#candidatures)
- [cURL helper](#curl-helper)

---

## Auth
POST `/auth`
```json
{
  "email": "admin@univ-lyon1.fr",
  "password": "password"
}
```
Réponse (ex): `{ "token": "<JWT>" }`

---

## Sessions
- GET `/sessions` (query: page, page_size, session_type_id, formation_id, evaluateur_id, search, year)
- POST `/sessions`
```json
{
  "nom": "Session TIW 2025",
  "date_debut": "2025-01-10",
  "date_fin": "2025-02-10",
  "session_type_id": 1,
  "formation_id": 1,
  "evaluateur_ids": [2]
}
```
- PUT `/sessions/:id` — même payload que POST
- DELETE `/sessions/:id`

---

## Profile
### GET `/profile`
Headers: `Authorization: Bearer <token>`

### PUT `/profile`
Headers: `Authorization: Bearer <token>`
Body (au moins un champ):
```json
{
  "nom": "Dupont",
  "prenom": "Paul",
  "email": "paul.dupont@example.com"
}
```

### PUT `/profile/password`
Headers: `Authorization: Bearer <token>`
```json
{
  "current_password": "password",
  "new_password": "newSecret123"
}
```

---

## Evaluateurs
CRUD sur les utilisateurs ayant le rôle `evaluateur`.

### GET `/evaluateur`
Headers: `Authorization: Bearer <token>`

### GET `/evaluateur/:id`
Headers: `Authorization: Bearer <token>`

### POST `/evaluateur`
Headers: `Authorization: Bearer <token>`
```json
{
  "nom": "Eva",
  "prenom": "Test",
  "email": "eva.test@example.com",
  "password": "pass1234"
}
```

### PUT `/evaluateur/:id`
Headers: `Authorization: Bearer <token>`
```json
{
  "nom": "Eva",
  "prenom": "Updated",
  "email": "eva.test@example.com"
}
```

### DELETE `/evaluateur/:id`
Headers: `Authorization: Bearer <token>`
(No body, retour 204)

---

## Candidatures
CRUD sur les candidatures + assignation + statistiques.

### GET `/candidatures`
Headers: `Authorization: Bearer <token>`
Query params (optionnels): `session_id`, `evaluateur_id`, `statut_id`, `categorie_id`, `evaluation_id`, `type_id`

Exemple:
```bash
curl -s "http://localhost:4000/candidatures?session_id=1" -H "Authorization: Bearer $TOKEN"
```

### GET `/candidatures/:id`
Headers: `Authorization: Bearer <token>`

### POST `/candidatures`
Headers: `Authorization: Bearer <token>`
```json
{
  "candidat_id": 1,
  "session_id": 1,
  "statut_id": 1,
  "bordereau": "bordereau_2025.xlsx",
  "type_id": 1,
  "evaluateur_id": null,
  "categorie_id": null,
  "evaluation_id": null
}
```

### PUT `/candidatures/:id`
Headers: `Authorization: Bearer <token>`
```json
{
  "statut_id": 2,
  "categorie_id": 1,
  "evaluation_id": 1
}
```

### DELETE `/candidatures/:id`
Headers: `Authorization: Bearer <token>`
(No body, retour 204)

### POST `/candidatures/:id/assign`
Assigner ou transférer une candidature à un évaluateur.
Headers: `Authorization: Bearer <token>`
```json
{
  "evaluateur_id": 2
}
```
Pour désassigner, envoyer `"evaluateur_id": null`.

### GET `/candidatures/stats?session_id=1`
Headers: `Authorization: Bearer <token>`
Retourne les statistiques de la session : total, non assignées, catégorisées, évaluées, répartition par statut/catégorie/évaluateur.

### GET `/candidatures/history/:candidat_id`
Headers: `Authorization: Bearer <token>`
Retourne l'historique des candidatures d'un candidat.

---

## cURL helper
```bash
# Obtenir un token
TOKEN=$(curl -s -X POST http://localhost:4000/auth \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@univ-lyon1.fr","password":"password"}' | jq -r .token)

# Ex : Lister évaluateurs
curl -s http://localhost:4000/evaluateur -H "Authorization: Bearer $TOKEN"

```

> Pour faciliter les tests et générer rapidement des requêtes, importez le fichier [`openapi.yaml`](openapi.yaml) dans Postman ou dans tout autre client OpenAPI/Swagger.


