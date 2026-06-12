# Cahier des Charges Fonctionnel — Gestion des Candidatures Universitaires

## 1. Présentation du Projet

### 1.1 Contexte

Application de gestion des candidatures universitaires permettant le traitement et l'évaluation des dossiers provenant des plateformes EEF (Études en France) et eCandidat.

### 1.2 Méthodologie

Développement Agile

### 1.3 Stack Technique

Frontend :

-   NextJS.
-   TailwindCSS.

Backend :

-   Node.js avec Express.js
-   TypeScript.

Base de données :

-   PostgreSQL (relationnel)
-   MinIO pour le stockage des fichiers.

Déploiement & Infrastructure :

-   Docker (déploiement, conteneurisation)
-   Nginx (reverse proxy, fichiers statiques)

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
