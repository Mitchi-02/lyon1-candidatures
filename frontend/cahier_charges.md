# Cahier des Charges Fonctionnel — Gestion des Candidatures Universitaires

## 1. Présentation du Projet

### 1.1 Contexte

Application de gestion des candidatures universitaires permettant le traitement et l'évaluation des dossiers provenant des plateformes EEF (Études en France) et eCandidat.

### 1.2 Méthodologie

Développement Agile

### 1.3 Stack Technique

_À définir_

---

## 2. Acteurs du Système

| Rôle                         | Description                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------ |
| **Responsable de formation** | Gère les sessions d'évaluation, les évaluateurs et prend les décisions finales |
| **Évaluateur**               | Traite et catégorise les candidatures qui lui sont assignées                   |

---

## 3. Flux de Traitement des Candidatures

### 3.1 Réception des dossiers

1. La scolarité transmet au responsable des **bordereaux Excel**
2. Chaque bordereau est accompagné d'un **fichier ZIP** contenant les dossiers PDF (1 PDF = 1 candidature)

### 3.2 Création de session

Le responsable crée une **session d'évaluation** en spécifiant le type (EEF ou eCandidat)

### 3.3 Processus de classification (multi-passes)

| Passe | Action                                                              |
| ----- | ------------------------------------------------------------------- |
| 1     | Retirer les candidatures **hors profil**                            |
| 2     | Attribuer un **niveau de faiblesse** à chaque candidature           |
| 3     | **Catégoriser** les candidatures : Oui++, Oui, Peut-être, Non       |
| 4     | **Décision finale** par le responsable selon les places disponibles |

### 3.4 Notification

Les bordereaux sont complétés pour notifier les étudiants des résultats

---

## 4. Fonctionnalités par Rôle

### 4.1 Responsable de Formation

#### Gestion des évaluateurs

-   Ajouter, modifier, supprimer des évaluateurs

#### Gestion des sessions d'évaluation

-   Créer une session (type EEF ou eCandidat)
-   Sélectionner les évaluateurs participants

#### Gestion des candidatures

-   Importer les bordereaux Excel
-   Importer les fichiers ZIP contenant les PDF
-   Assigner les candidatures aux évaluateurs
-   Consulter les statistiques :
    -   Nombre de candidatures chargées
    -   Pourcentage de candidatures évaluées
    -   Pourcentage de candidatures catégorisées
    -   Pourcentage de candidatures non traitées
    -   Répartition par évaluateur (liste et pourcentage du total)

### 4.2 Évaluateur

#### Gestion du profil

-   Modifier ses informations personnelles

### 4.3 Fonctionnalités Communes

#### Liste des candidatures

-   Afficher les candidatures avec filtres (par évaluateur, statut, etc.)
-   Visualiser les informations des candidats et leurs établissements

#### Page de traitement d'une candidature

La page est divisée en **4 parties** :

| Section                             | Contenu                                                       |
| ----------------------------------- | ------------------------------------------------------------- |
| **1. Visualisation PDF**            | Affichage intégré du dossier PDF                              |
| **2. Informations candidat**        | Consultation et mise à jour des informations du candidat      |
| **3. Informations complémentaires** | Données universitaires de la session (voir détail ci-dessous) |
| **4. Actions**                      | Commandes de traitement (voir détail ci-dessous)              |

**Section 3 — Informations complémentaires :**

-   Statistiques par université pour la session en cours :
    -   Nombre de candidatures 2025
    -   Nombre de candidatures avant 2025
    -   Nombre de recrutés
    -   Niveau
    -   Commentaires
-   Clic sur une ligne → affiche les candidatures de cette université (candidat, année, niveau, moyenne)

**Section 4 — Actions disponibles :**

-   Transférer la candidature à un autre évaluateur de la même session
-   Modifier la catégorie (Oui++, Oui, Peut-être, Non)
-   Modifier l'évaluation (Accepté, Refusé)

#### Historique des candidats

-   Consulter l'historique complet de chaque candidat :
    -   Candidatures précédentes
    -   Évaluations passées
    -   Évolution des catégorisations

---

## 5. Modèle de Données

### 5.1 Utilisateur

| Champ    | Type   | Description          |
| -------- | ------ | -------------------- |
| id       | int    | Identifiant unique   |
| nom      | string | Nom de famille       |
| prenom   | string | Prénom               |
| email    | string | Adresse email        |
| password | string | Mot de passe (hashé) |
| role_id  | int    | FK vers Role         |

### 5.2 Rôle

| Champ | Type   | Description             |
| ----- | ------ | ----------------------- |
| id    | int    | Identifiant unique      |
| nom   | string | responsable, evaluateur |

### 5.3 Candidat

| Champ                    | Type    | Description                                         |
| ------------------------ | ------- | --------------------------------------------------- |
| id                       | int     | Identifiant unique                                  |
| id_externe               | string  | Identifiant EEF ou eCandidat                        |
| type_source_id           | int     | FK vers TypeSource                                  |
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
| niveau_data              | string  | Niveau en data                                      |
| niveau_dev               | string  | Niveau en développement                             |
| nb_absences_injustifiees | int     | Nombre d'absences injustifiées                      |
| niveau_langues           | string  | Niveau en langues                                   |

### 5.4 Bilan Recommandation

| Champ | Type   | Description                      |
| ----- | ------ | -------------------------------- |
| id    | int    | Identifiant unique               |
| nom   | string | mitigée, positive, très positive |

### 5.5 Type de Source

| Champ | Type   | Description        |
| ----- | ------ | ------------------ |
| id    | int    | Identifiant unique |
| nom   | string | EEF, eCandidat     |

### 5.6 Session

| Champ           | Type   | Description         |
| --------------- | ------ | ------------------- |
| id              | int    | Identifiant unique  |
| nom             | string | description         |
| date_debut      | date   | Date de début       |
| date_fin        | date   | Date de fin         |
| session_type_id | int    | FK vers TypeSession |
| formation_id    | int    | FK vers Formation   |

### 5.7 Session_Evaluateur (table de liaison)

| Champ          | Type | Description         |
| -------------- | ---- | ------------------- |
| id             | int  | Identifiant unique  |
| session_id     | int  | FK vers Session     |
| utilisateur_id | int  | FK vers Utilisateur |

### 5.8 Type de Session

| Champ | Type   | Description        |
| ----- | ------ | ------------------ |
| id    | int    | Identifiant unique |
| nom   | string | eCandidat, EEF     |

### 5.9 Formation

| Champ | Type   | Description         |
| ----- | ------ | ------------------- |
| id    | int    | Identifiant unique  |
| nom   | string | Nom de la formation |

### 5.10 Candidature

| Champ         | Type   | Description                   |
| ------------- | ------ | ----------------------------- |
| id            | int    | Identifiant unique            |
| candidat_id   | int    | FK vers Candidat              |
| session_id    | int    | FK vers Session               |
| evaluateur_id | int    | FK vers Utilisateur           |
| statut_id     | int    | FK vers Statut                |
| categorie_id  | int    | FK vers Catégorie (nullable)  |
| evaluation_id | int    | FK vers Evaluation (nullable) |
| pdf_path      | string | Chemin vers le fichier PDF    |

### 5.11 Statut

| Champ | Type   | Description                                |
| ----- | ------ | ------------------------------------------ |
| id    | int    | Identifiant unique                         |
| nom   | string | en_attente, en_cours, categorisee, evaluee |

### 5.12 Catégorie

| Champ | Type   | Description                |
| ----- | ------ | -------------------------- |
| id    | int    | Identifiant unique         |
| nom   | string | Oui++, Oui, Peut-être, Non |

### 5.13 Évaluation

| Champ | Type   | Description        |
| ----- | ------ | ------------------ |
| id    | int    | Identifiant unique |
| nom   | string | Accepté, Refusé    |

### 5.14 Université

| Champ | Type   | Description         |
| ----- | ------ | ------------------- |
| id    | int    | Identifiant unique  |
| nom   | string | Nom de l'université |
| pays  | string | Pays                |

### 5.15 Niveau

| Champ | Type   | Description                       |
| ----- | ------ | --------------------------------- |
| id    | int    | Identifiant unique                |
| nom   | string | Bac+1, Bac+2, Bac+3, Bac+4, Bac+5 |
