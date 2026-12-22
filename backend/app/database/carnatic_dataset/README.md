# MUSICKLY Carnatic Music Dataset

Version 1.0.0-rc1 · built 2026-12-21 · UTF-8 JSON (standard JSON, not JSON5)

A structured Carnatic music course and knowledge base, from absolute beginner to advanced, built on **Gānāmrutha Bōdhini (Sangeetha Bāla Pādam)** by A. S. Panchapakesa Iyer (Gānāmrutha Prachuram, 2015 edition). All notation was transcribed by hand from the scanned book. The Adobe OCR text was not used for notation.

## What is inside

| Area | Count | Notes |
| --- | --- | --- |
| Compositions and exercises (notation) | 100 pieces, 924 āvartanams, 10,503 swara/kārvai slots | Every varisai, alankāram, geetham, swarajathi, note and bruga exercise in the book, plus all 35-tala alankāras |
| Lessons | 109 in 19 modules, 5 levels (about 51 hours) | 69 book-based, 13 mixed, 21 external, 6 pedagogy |
| Practical exercises | 160 | Embedded in lessons |
| Assessment items | 464 | MCQ, fill-in, match, arrange, true/false, identify raga, listening, singing (rubric), conceptual |
| Concepts | 72 | Definitions with source traceability |
| Reference | 12 swara sthānas, 15 ragas, 72 melakartas, 36 talas (Ādi + 35), notation symbols, composers, instruments, geetham meanings | |
| Audio | 0 recordings, 81 placeholders | No audio exists; see `assessments/audio_placeholders.json` |

## Folder structure

```
README.md  metadata.json
schema/            JSON Schemas (2020-12): lesson, composition, concept, question, raga, tala, melakarta, source_reference
sources/           sources.json, book_page_map.json (all 80 pages), transcriptions/ (raw hand transcriptions + issues.tsv)
reference/         swaras, notation, ragas, melakartas, talas, concepts, composers, instruments, geetham_meanings
compositions/      index.json + varisai/ alankaras/ geethams/ swarajathis/ nottuswarams/ (one file per piece)
curriculum/        curriculum.json (levels, modules, sequence, prerequisite edges) + one file per level
lessons/           L1/ ... L5/ (one file per lesson)
assessments/       one item bank per level (with module quizzes) + audio_placeholders.json
verification/     validation_result.json, verification_report.json, qa_report.md, unresolved_items.json,
                   claims_register.json, source_mapping.json, ocr_vs_scan.json
tools/             validate.py, build/ (the scripts that generated everything from sources/transcriptions)
```

## ID conventions (stable across batches)

| Entity | Pattern | Example |
| --- | --- | --- |
| Lesson | `LSN-L{level}-M{module}-{nnn}` | `LSN-L2-M07-002` |
| Exercise | `EX-L{level}-M{module}-{nnn}-{nn}` | `EX-L2-M07-002-01` |
| Question | `Q-L{level}-M{module}-{nnn}-{nn}` | `Q-L3-M12-006-02` |
| Composition | `COMP-{KIND}-{nn}[-{NAME}]` | `COMP-GEETHAM-06`, `COMP-ALANKARA35-17-MAKARA` |
| Concept | `CON-{NAME}` | `CON-SWARA-STHANA` |
| Raga / Mela / Tala | `RAGA-{NAME}`, `MELA-{nn}`, `TALA-{SAPTA}-{JATHI}` or `TALA-ADI` | `RAGA-MOHANA`, `MELA-15`, `TALA-JHAMPA-MISRA` |
| Source | `SRC-...` | `SRC-BOOK-001` |

## Notation model

Each composition file holds `sections → avartanams → segments (angas) → aksharas → slots`.

* An **akshara** is one printed token. It holds 1 slot in first-speed varisai, 2 in Jantai (book's first kāla), 3 in tisra gati, 4 in swarajathis and notes, 5 in khanda gati.
* A **slot** is a swara or a kārvai (`,`). Swara slots carry:
  * `swara` (letter), `octave` (−2 … +2),
  * `book` label (the book's 1/2 scheme) and `modern` label (16-name scheme),
  * `sthana` (0–11 semitone position above Sa), resolved from the raga's printed ārōhanam/avarōhanam,
  * `syllable` of the sahityam where one starts on that slot.
* If a raga uses two forms of a letter (Bhairavi's D1/D2), the slot has `sthana: null` and `sthana_candidates` instead (10 slots in the dataset). The app should not guess.
* `display` strings use combining dots: U+0307 above (tāra), U+0323 below (mandra).
* `notation_line` keeps the ASCII transcription: `S'` tāra, `S.` mandra, `,` kārvai, `-` the book's split mark.

### Book labels vs modern labels

The book numbers each variable swara 1 (lower) or 2 (higher). Modern texts number by name. Ga and Ni differ:

| Position | Book | Modern |
| --- | --- | --- |
| Sādhārana Gāndhāram | G1 | G2 |
| Antara Gāndhāram | G2 | G3 |
| Kaisiki Nishādam | N1 | N2 |
| Kākali Nishādam | N2 | N3 |

Both labels are stored everywhere (ragas, melakartas, every swara slot).

### Pitch for playback

`frequency = Sa_Hz × 2^((sthana + 12 × octave) / 12)` gives an equal-tempered approximation. Carnatic intonation and gamaka differ; use this only for reference tones and pitch-tracking targets.

## Verification model

Every lesson, concept, exercise, question, composition, raga and tala carries `source_references` and a `verification_status` from the project's scale.

| Status used | Meaning in this release |
| --- | --- |
| `partially_verified` | Traced to a book page (or computed from book data) and checked against the scan by the dataset author; **no human musician has signed it off** |
| `requires_review` | From established knowledge (`SRC-EK-001`) or teaching design (`SRC-PED-001`); not yet checked against an external authority |
| `unverified` | Used for absent attributions (e.g. composers the book does not name) |

No item is marked `verified_primary` yet, because transcription has had one reading pass by the author and no human proofread. After a musician proofreads, set `transcription.human_proofread = true` and upgrade statuses; `verification/claims_register.json` lists every entity-level claim with `human_signoff: false` to support that workflow.

Each reference also states its `evidence`: `book_page`, `book_sahitya_mudra`, `computed`, `established_knowledge` or `pedagogy`.

## Integrating into an application

1. Load `curriculum/curriculum.json`. Use `sequence` for order and `prerequisite_edges` for unlocking.
2. For each lesson ID, load `lessons/L{level}/{id}.json`. Render `theory`, `practical_exercises`, `revision_points`, `common_mistakes`.
3. Resolve `composition_ids` through `compositions/index.json` to the notation files. Render `display` + `sahitya_line` per āvartanam, or iterate slots for karaoke-style highlighting and pitch targets.
4. Resolve `assessment.question_ids` in `assessments/L{level}_*.json`. `singing` items are rubrics for a teacher or a pitch tracker; `listening` items need recordings (see placeholders).
5. Join `raga_id` → `reference/ragas.json`, `tala_id` → `reference/talas.json` (anga list for animated tala display).
6. Show `verification_status` to content editors; consider hiding `requires_review` content from learners until reviewed.

For the planned stack (Flask + Librosa/compIAM), slot `sthana` + `octave` + tala `angas` give everything needed for reference-pitch generation and akshara-level timing checks.

## Validation and rebuilding

```
python3 tools/validate.py .            # syntax, schemas, unique IDs, references, prerequisite DAG, tala arithmetic
python3 tools/validate.py . --write    # also writes verification/validation_result.json
sh tools/build/build_all.sh <out_dir>  # regenerate everything from sources/transcriptions (paths inside scripts point to the build workspace; adjust TX/WORK)
```

Current result: 0 errors, 4 warnings (the four āvartanams of the Loya tala alankāram, which the book prints with one extra kārvai; logged in `verification/unresolved_items.json`).

## Known limitations

* **Human proofreading pending** for all 100 transcribed pieces; 30 print issues are logged with proposed readings, stored as printed.
* **Levels 4 and 5 are framework-depth** (21 lessons), written from established knowledge, with no notation for varnams or kritis (the book has none). They need external sources and recordings before release.
* **No audio.** 81 placeholders describe the recordings required.
* Composer attributions are given only where the book's own sahityam carries a mudra (Purandara Vittala, Guruguha, Chinnikrishna) or as `requires_review`.
* The book's Tamil swara-name mapping differs from other Tamil Isai sources; flagged, not resolved.
* Gamakas are not notated (the book does not notate them).
* Copyright: the dataset owner reports permission to use the book's content; keep the written permission with the dataset.
