# Statistiques requises pour le Backend

Ce document récapitule les statistiques nécessaires pour les différentes pages du frontend.

---

## 1. Tableau de bord Responsable (`/responsable`)

| Statistique | Description |
|-------------|-------------|
| Total candidatures | Nombre total de candidatures |
| Pourcentage d'évaluation | Pourcentage des candidatures évaluées |
| Candidats catégorisés | Nombre d'admis / rejetés |
| Examens en attente | Candidatures en attente d'évaluation |
| Analyse des rejets | Répartition par motif de rejet avec nombre et pourcentage |
| Distribution des catégorisations | Nombre par catégorie (OUI++, OUI, PEUT-ÊTRE, NON) |
| Sessions actives | Liste avec statut, date limite, progression |
| Activité récente | Fil d'activité / historique des actions |

---

## 2. Page Statistiques Responsable (`/responsable/statistiques`)

### Comparaison des sessions
| Statistique | Description |
|-------------|-------------|
| Comparaison EEF vs eCandidats | Total, admis, rejetés, en attente, tendances |

### Charge de travail des évaluateurs
| Statistique | Description |
|-------------|-------------|
| Par évaluateur | Candidatures assignées |
| | Candidatures traitées |
| | Candidatures en attente |
| | Pourcentage de la charge totale |
| | Taux de complétion |

### Statistiques par université
| Statistique | Description |
|-------------|-------------|
| Nom de l'université | Identifiant |
| Pays | Pays d'origine |
| Candidatures 2025 | Nombre pour l'année en cours |
| Candidatures pré-2025 | Nombre des années précédentes |
| Recrutés | Nombre de candidats recrutés |
| Taux de réussite | Pourcentage de réussite |

### Distribution géographique
| Statistique | Description |
|-------------|-------------|
| Par pays | Nombre de candidatures par pays |

### Distribution par niveau de diplôme
| Statistique | Description |
|-------------|-------------|
| Par niveau | Nombre par niveau (Bac+3, Bac+4, Bac+5, Autre) |

---

## 3. Page Données de Session (`/responsable/sessions/details/donnees`)

| Statistique | Description |
|-------------|-------------|
| Total candidats | Nombre de candidats dans la session |
| Fichiers traités | Nombre de fichiers uploadés/traités |
| Dossiers manquants | Nombre de dossiers incomplets |
| Pourcentage de complétion | Avec indicateur de tendance |
| Distribution par origine | Par type d'établissement (université, écoles d'ingénieurs, international) |
| Score de qualité | Score de 0 à 100 |
| Historique des lots | Lots d'upload récents avec statut |

---

## 4. Tableau de bord Évaluateur (`/evaluateur`)

| Statistique | Description |
|-------------|-------------|
| Candidatures assignées | Nombre assigné à cet évaluateur |
| Pourcentage de complétion personnel | Progression de l'évaluateur |
| Candidats catégorisés/rejetés | Statistiques personnelles |
| Candidatures en attente | Candidatures en attente d'action |
| Analyse des rejets | Répartition par motif de rejet |
| Distribution des catégorisations | Distribution personnelle par catégorie |

---

## 5. Page Historique Évaluateur (`/evaluateur/historique`)

> **Note:** Cette page est actuellement un placeholder ("Bientôt disponible") - pas encore implémentée.

---

## 6. Page Évaluation Candidature (`/evaluateur/candidatures/evaluate`)

### Onglet "Info. complémentaires" — Statistiques par université

| Statistique | Description |
|-------------|-------------|
| Université | Nom de l'université |
| Pays | Pays de l'université |
| Candidatures 2025 | Nombre de candidatures pour l'année en cours |
| Candidatures < 2025 | Nombre de candidatures des années précédentes |
| Recrutés | Nombre de candidats recrutés depuis cette université |
| Niveau | Appréciation qualitative (ex: Excellent, Très bon, Bon) |
| Commentaires | Commentaires sur l'université (optionnel) |

### Détail par université (au clic sur une ligne)

| Statistique | Description |
|-------------|-------------|
| Candidat | Nom et prénom du candidat |
| Année | Année de la candidature |
| Niveau | Niveau d'études (M1, M2, etc.) |
| Moyenne | Moyenne obtenue |

> **Note:** Ces statistiques sont filtrées par session et par l'université du candidat en cours d'évaluation. Elles permettent à l'évaluateur de contextualiser la candidature par rapport à l'historique de l'université.

---

