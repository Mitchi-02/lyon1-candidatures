# Modèle de Données

## 1 Utilisateur

| Champ    | Type   | Description          |
| -------- | ------ | -------------------- |
| id       | int    | Identifiant unique   |
| nom      | string | Nom de famille       |
| prenom   | string | Prénom               |
| email    | string | Adresse email        |
| password | string | Mot de passe (hashé) |
| role_id  | int    | FK vers Role         |

## 2 Rôle

| Champ | Type   | Description                    |
| ----- | ------ | ------------------------------ |
| id    | int    | Identifiant unique             |
| nom   | string | responsable, evaluateur, admin |

## 3 Candidat

| Champ                    | Type    | Description                                         |
| ------------------------ | ------- | --------------------------------------------------- |
| id                       | int     | Identifiant unique                                  |
| ine                      | string  | Identifiant INE                                     |
| nom                      | string  | Nom de famille                                      |
| prenom                   | string  | Prénom                                              |
| email                    | string  | Adresse email                                       |
| age                      | int     | Âge                                                 |
| diplome_annee            | int     | Année d'obtention du dernier diplôme                |
| diplome_universite_id    | int     | FK vers Université (dernier diplôme)                |
| diplome_formation        | string  | Nom de la formation du dernier diplôme              |
| diplome_niveau_id        | int     | FK vers Niveau (dernier diplôme)                    |
| diplome_moyenne          | float   | Moyenne du dernier diplôme                          |
| en_cesure                | boolean | Indique si le candidat est en césure                |
| annee_universite_id      | int     | FK vers Université (année en cours)                 |
| annee_formation          | string  | Nom de la formation en cours                        |
| annee_niveau_id          | int     | FK vers Niveau (année en cours)                     |
| bilan_recommandations_id | int     | FK vers BilanRecommandation                         |
| labelisation             | string  | Labellisation du candidat (ex: "candidat très bon") |
| personne_recommandation  | string  | Nom de la personne qui recommande                   |
| rang                     | int     | Rang du candidat                                    |
| moyenne                  | float   | Moyenne générale                                    |
| caracteristiques         | json    | valeurs des caracteristiques                        |
| nb_absences_injustifiees | int     | Nombre d'absences injustifiées                      |
| niveau_langues           | string  | Niveau en langues                                   |

## 4 Bilan Recommandation

| Champ | Type   | Description                      |
| ----- | ------ | -------------------------------- |
| id    | int    | Identifiant unique               |
| nom   | string | mitigée, positive, très positive |

## 6 Session

| Champ          | Type   | Description              |
| -------------- | ------ | ------------------------ |
| id             | int    | Identifiant unique       |
| responsable    | int    | Identifiant unique       |
| nom            | string | description              |
| date_debut     | date   | Date de début            |
| date_fin       | date   | Date de fin              |
| type_id        | int    | FK vers Type_Candidature |
| formation_id   | int    | FK vers Formation        |
| responsable_id | int    | FK vers Utilisateur      |

## 7 Session_Evaluateur (table de liaison)

| Champ          | Type | Description         |
| -------------- | ---- | ------------------- |
| session_id     | int  | FK vers Session     |
| utilisateur_id | int  | FK vers Utilisateur |

## 8 Type_Candidature

| Champ | Type   | Description        |
| ----- | ------ | ------------------ |
| id    | int    | Identifiant unique |
| nom   | string | eCandidat, EEF     |

## 9 Formation

| Champ            | Type   | Description                                         |
| ---------------- | ------ | --------------------------------------------------- |
| id               | int    | Identifiant unique                                  |
| nom              | string | Nom de la formation                                 |
| niveau_id        | int    | Id du niveau                                        |
| responsable_id   | int    | FK vers Utilisateur                                 |
| caracteristiques | array  | list des caracteristiques (niveau_data, niveau_dev) |

## 10 Candidature

| Champ         | Type   | Description                              |
| ------------- | ------ | ---------------------------------------- |
| id            | int    | Identifiant unique                       |
| candidat_id   | int    | FK vers Candidat                         |
| session_id    | int    | FK vers Session                          |
| evaluateur_id | int    | FK vers Utilisateur                      |
| statut_id     | int    | FK vers Statut                           |
| categorie_id  | int    | FK vers Catégorie (nullable)             |
| evaluation_id | int    | FK vers Evaluation (nullable)            |
| pdf_path      | string | Chemin vers le fichier PDF               |
| bordereau     | string | Chemin vers le fichier Excel             |
| id_externe    | string | Identifiant Candidature EEF ou eCandidat |
| type_id       | int    | FK vers Type_Candidature                 |

## 11 Statut

| Champ | Type   | Description                                |
| ----- | ------ | ------------------------------------------ |
| id    | int    | Identifiant unique                         |
| nom   | string | en_attente, en_cours, categorisee, evaluee |

## 12 Catégorie

| Champ | Type   | Description                |
| ----- | ------ | -------------------------- |
| id    | int    | Identifiant unique         |
| nom   | string | Oui++, Oui, Peut-être, Non |

## 13 Évaluation

| Champ | Type   | Description        |
| ----- | ------ | ------------------ |
| id    | int    | Identifiant unique |
| nom   | string | Accepté, Refusé    |

## 14 Université

| Champ | Type   | Description         |
| ----- | ------ | ------------------- |
| id    | int    | Identifiant unique  |
| nom   | string | Nom de l'université |
| pays  | string | Pays                |

## 15 Niveau

| Champ | Type   | Description                       |
| ----- | ------ | --------------------------------- |
| id    | int    | Identifiant unique                |
| nom   | string | Bac+1, Bac+2, Bac+3, Bac+4, Bac+5 |
