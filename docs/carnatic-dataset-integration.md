# MUSICKLY — Carnatic Dataset Integration (Phase 1)

## 1. Dataset Location

The read-only **MUSICKLY Carnatic Music Dataset v1.0.0-rc1** is located at:
`backend/app/database/carnatic_dataset/`

## 2. Backend Dataset Access Architecture

- **Service:** `backend/app/services/carnatic_dataset_service.py`
  - Reads JSON files from `DATASET_ROOT` (`backend/app/database/carnatic_dataset/`) using `@lru_cache` to avoid repeated disk reads.
  - Enforces path-traversal protection (`_safe_resolve`) and strict ID format validation (`LSN-L{1-5}-M{nn}-{nnn}`, `COMP-...`).
  - Resolves lesson navigation (`previous_lesson_id`, `next_lesson_id`, `prerequisites`, `unlocks`) from `curriculum/curriculum.json`.
  - Resolves composition paths strictly through `compositions/index.json`.
- **Routes:** `backend/app/api/routes/learning.py` (registered in `backend/main.py` under `/api/learning`)
  - `GET /api/learning/curriculum`
  - `GET /api/learning/levels/{level}`
  - `GET /api/learning/lessons/{lesson_id}`
  - `GET /api/learning/compositions` (optional `kind`, `raga_id` query params)
  - `GET /api/learning/compositions/{composition_id}`
  - `GET /api/learning/assessments/{level}`
  - `GET /api/learning/reference/ragas`
  - `GET /api/learning/reference/talas`

## 3. Frontend Integration

- **API Client:** `frontend/src/services/api.js`
- **Academy Page:** `frontend/src/pages/Academy/Academy.jsx` and `frontend/src/pages/Academy/Academy.css`
  - **Curriculum & Dashboard:** 5 progressive levels, module breakdown, prerequisite locking, and `localStorage` completion tracking.
  - **Lesson Experience:** Objectives, theory sections, practical exercises, composition links, common mistakes, revision points, and previous/next navigation.
  - **Composition Practice:** Filterable by `kind`, displays raga/tala metadata, and renders `sections -> avartanams -> segments -> aksharas -> slots` with `display` combining marks and `sahitya_line`.
  - **Assessments:** Loads level question banks, supports interactive answer checking, and clearly marks `listening` (no audio yet) and `singing` (rubric/voice evaluation) items.

## 4. Adding Future Lessons & Compositions

1. Add lesson JSON under `backend/app/database/carnatic_dataset/lessons/L{level}/LSN-L{level}-M{mm}-{nnn}.json` and register it in `curriculum/curriculum.json` (`modules`, `sequence`, `prerequisite_edges`).
2. Add composition JSON under `backend/app/database/carnatic_dataset/compositions/<kind>/COMP-....json` and register it in `compositions/index.json`.

## 5. Validating the Dataset

Run the dataset validator from `backend/app/database/carnatic_dataset/`:

```bash
python tools/validate.py .
```
