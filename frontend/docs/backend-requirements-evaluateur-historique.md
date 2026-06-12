# Backend Requirements: Évaluateur Historique

## Overview

This document outlines the API endpoints and data structures required for the evaluator history page (`/evaluateur/historique`). The page consists of two main tabs:

1. **Candidatures traitées** - All candidatures treated by the evaluator (all-time, all sessions)
2. **Données historiques** - Historical statistics by university with acceptance data

---

## Tab 1: Candidatures Traitées

### Endpoint

```
GET /evaluateur/historique/candidatures
```

### Description

Returns all candidatures that have been treated (categorized or evaluated) by the authenticated evaluator across all sessions.

### Query Parameters

| Parameter       | Type    | Required | Description                                                    |
| --------------- | ------- | -------- | -------------------------------------------------------------- |
| `page`          | integer | No       | Page number (default: 1)                                       |
| `page_size`     | integer | No       | Items per page (default: 20)                                   |
| `search`        | string  | No       | Search by candidate name, INE, or external ID                  |
| `session_id`    | integer | No       | Filter by specific session                                     |
| `categorie_id`  | integer | No       | Filter by category (Oui++, Oui, Peut-être, Non)                |
| `evaluation_id` | integer | No       | Filter by evaluation (Accepté, Refusé)                         |
| `type_id`       | integer | No       | Filter by candidature type (EEF, eCandidat)                    |
| `year`          | string  | No       | Filter by session year (e.g., "2025")                          |
| `date_from`     | date    | No       | Filter candidatures treated after this date (ISO 8601)         |
| `date_to`       | date    | No       | Filter candidatures treated before this date (ISO 8601)        |
| `sort_by`       | string  | No       | Sort field: `treated_at`, `candidat_nom`, `session_nom`        |
| `sort_order`    | string  | No       | Sort order: `asc`, `desc` (default: `desc`)                    |

### Response

```json
{
  "data": [
    {
      "id": 123,
      "candidat": {
        "id": 456,
        "ine": "1234567890A",
        "nom": "DUPONT",
        "prenom": "Jean",
        "email": "jean.dupont@email.com"
      },
      "session": {
        "id": 1,
        "nom": "Session EEF 2025",
        "type": {
          "id": 1,
          "nom": "EEF"
        },
        "date_debut": "2025-01-15",
        "date_fin": "2025-03-15"
      },
      "categorie": {
        "id": 1,
        "nom": "Oui++"
      },
      "evaluation": {
        "id": 1,
        "nom": "Accepté"
      },
      "type": {
        "id": 1,
        "nom": "EEF"
      },
      "bordereau": "bordereau_eef_2025.xlsx",
      "id_externe": "EEF-2025-00123",
      "treated_at": "2025-02-10T14:30:00Z",
      "created_at": "2025-01-20T10:00:00Z",
      "updated_at": "2025-02-10T14:30:00Z"
    }
  ],
  "meta": {
    "total": 150,
    "page": 1,
    "page_size": 20
  }
}
```

### Notes

- `treated_at` represents when the evaluator categorized or evaluated the candidature
- Only returns candidatures where the evaluator has actually made a decision (categorie or evaluation is not null)
- Results should be ordered by `treated_at` descending by default (most recent first)

---

## Tab 2: Données Historiques (Historical University Statistics)

### Endpoint 1: University Statistics

```
GET /evaluateur/historique/universites
```

### Description

Returns historical statistics grouped by university, showing candidature counts and acceptance rates. This is similar to the "Info. complémentaire" feature but for historical data across sessions.

### Query Parameters

| Parameter       | Type    | Required | Description                                                           |
| --------------- | ------- | -------- | --------------------------------------------------------------------- |
| `page`          | integer | No       | Page number (default: 1)                                              |
| `page_size`     | integer | No       | Items per page (default: 20)                                          |
| `search`        | string  | No       | Search by university name                                             |
| `session_id`    | integer | No       | Filter by specific session (null = all sessions)                      |
| `scope`         | string  | No       | `self` = only evaluator's data, `all` = all evaluators (default: `self`) |
| `year`          | string  | No       | Filter by year (e.g., "2025")                                         |
| `type_id`       | integer | No       | Filter by session type (EEF, eCandidat)                               |
| `sort_by`       | string  | No       | Sort field: `nom`, `candidatures_total`, `candidatures_accepted`, `acceptance_rate` |
| `sort_order`    | string  | No       | Sort order: `asc`, `desc` (default: `desc`)                           |

### Response

```json
{
  "data": [
    {
      "universite": {
        "id": 1,
        "nom": "Université Paris-Saclay",
        "pays": "France"
      },
      "statistics": {
        "candidatures_current_year": 25,
        "candidatures_previous_years": 45,
        "candidatures_total": 70,
        "candidatures_accepted": 12,
        "candidatures_refused": 8,
        "candidatures_pending": 50,
        "acceptance_rate": 60.0
      },
      "levels_breakdown": [
        {
          "niveau": {
            "id": 3,
            "nom": "Bac+3"
          },
          "count": 30,
          "accepted": 5
        },
        {
          "niveau": {
            "id": 4,
            "nom": "Bac+4"
          },
          "count": 25,
          "accepted": 4
        },
        {
          "niveau": {
            "id": 5,
            "nom": "Bac+5"
          },
          "count": 15,
          "accepted": 3
        }
      ],
      "comments": "Université avec un bon niveau général"
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "page_size": 20
  },
  "aggregates": {
    "total_candidatures": 500,
    "total_accepted": 75,
    "total_refused": 50,
    "overall_acceptance_rate": 60.0,
    "universities_count": 50
  }
}
```

### Endpoint 2: University Candidatures Detail

```
GET /evaluateur/historique/universites/{universite_id}/candidatures
```

### Description

Returns the list of candidatures from a specific university. Used when clicking on a university row to see detailed candidature list.

### Path Parameters

| Parameter       | Type    | Description      |
| --------------- | ------- | ---------------- |
| `universite_id` | integer | University ID    |

### Query Parameters

| Parameter       | Type    | Required | Description                                                           |
| --------------- | ------- | -------- | --------------------------------------------------------------------- |
| `page`          | integer | No       | Page number (default: 1)                                              |
| `page_size`     | integer | No       | Items per page (default: 20)                                          |
| `session_id`    | integer | No       | Filter by specific session                                            |
| `scope`         | string  | No       | `self` = only evaluator's data, `all` = all evaluators (default: `self`) |
| `year`          | string  | No       | Filter by year                                                        |
| `categorie_id`  | integer | No       | Filter by category                                                    |
| `evaluation_id` | integer | No       | Filter by evaluation                                                  |

### Response

```json
{
  "data": [
    {
      "id": 123,
      "candidat": {
        "id": 456,
        "ine": "1234567890A",
        "nom": "MARTIN",
        "prenom": "Marie",
        "email": "marie.martin@email.com"
      },
      "session": {
        "id": 1,
        "nom": "Session EEF 2025"
      },
      "diplome_annee": 2024,
      "diplome_niveau": {
        "id": 3,
        "nom": "Bac+3"
      },
      "diplome_moyenne": 14.5,
      "categorie": {
        "id": 1,
        "nom": "Oui++"
      },
      "evaluation": {
        "id": 1,
        "nom": "Accepté"
      },
      "evaluateur": {
        "id": 10,
        "nom": "BERNARD",
        "prenom": "Pierre"
      }
    }
  ],
  "meta": {
    "total": 25,
    "page": 1,
    "page_size": 20
  },
  "universite": {
    "id": 1,
    "nom": "Université Paris-Saclay",
    "pays": "France"
  }
}
```

---

## Supporting Endpoints

### Sessions List for Filter

The existing endpoint should be sufficient:

```
GET /evaluateur/sessions
```

This already returns sessions the evaluator has access to. No changes needed.

### Categories List

```
GET /categories
```

Should return all available categories for filtering.

### Evaluations List

```
GET /evaluations
```

Should return all available evaluations (Accepté, Refusé) for filtering.

---

## Summary Statistics Endpoint (Optional but Recommended)

### Endpoint

```
GET /evaluateur/historique/stats
```

### Description

Returns summary statistics for the evaluator's history dashboard header.

### Response

```json
{
  "data": {
    "total_candidatures_treated": 250,
    "candidatures_by_category": {
      "oui_plus_plus": 50,
      "oui": 80,
      "peut_etre": 70,
      "non": 50
    },
    "candidatures_by_evaluation": {
      "accepted": 100,
      "refused": 50,
      "pending": 100
    },
    "sessions_participated": 12,
    "universities_encountered": 45,
    "average_per_session": 21
  }
}
```

---

## Data Model Considerations

### New Fields Required

The following fields might need to be tracked if not already:

1. **Candidature.treated_at** (datetime): Timestamp when the evaluator made a decision
2. **Candidature.treated_by_id** (integer, FK): The evaluator who made the decision (if different from assigned evaluator)

### University Statistics Table (Optional)

For performance optimization, consider a materialized/cached table:

```sql
CREATE TABLE university_statistics (
  id SERIAL PRIMARY KEY,
  universite_id INTEGER REFERENCES universites(id),
  session_id INTEGER REFERENCES sessions(id) NULL, -- NULL for all-time stats
  evaluateur_id INTEGER REFERENCES utilisateurs(id) NULL, -- NULL for all evaluators
  candidatures_count INTEGER,
  accepted_count INTEGER,
  refused_count INTEGER,
  comments TEXT,
  updated_at TIMESTAMP
);
```

This can be updated via triggers or scheduled jobs for better query performance.

---

## Authentication & Authorization

All endpoints require:
- Valid JWT token in `Authorization: Bearer <token>` header
- User must have `evaluateur` role
- `scope=self` returns only data related to the authenticated evaluator
- `scope=all` returns data from all evaluators (for collaborative insights)

---

## Error Responses

Standard error format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field_name": ["Validation error message"]
  }
}
```

| Status Code | Description                    |
| ----------- | ------------------------------ |
| 400         | Bad request / validation error |
| 401         | Unauthorized                   |
| 403         | Forbidden (wrong role)         |
| 404         | Resource not found             |
| 500         | Internal server error          |

---

## Implementation Priority

1. **High Priority (MVP)**
   - `GET /evaluateur/historique/candidatures` - Core treated candidatures list
   - `GET /evaluateur/historique/universites` - University statistics

2. **Medium Priority**
   - `GET /evaluateur/historique/universites/{id}/candidatures` - University detail
   - `GET /evaluateur/historique/stats` - Summary statistics

3. **Low Priority (Enhancement)**
   - Caching/materialized views for performance
   - Export functionality (CSV, Excel)

---

## Questions for Backend Team

1. Is `treated_at` timestamp already tracked for candidatures, or does it need to be added?
2. Are university comments stored per-session or globally?
3. Should `scope=all` be available to all evaluators or only certain roles?
4. What is the expected data volume (candidatures per session, total historical records)?
5. Should we implement rate limiting for these history endpoints?
