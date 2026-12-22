# QA and verification report

Version 1.0.0-rc1 · 2026-12-21

**Validation: 0 errors, 4 warnings** across 245 JSON files and 1028 IDs.

## Checks

| Check | Result | Detail |
| --- | --- | --- |
| JSON syntax and UTF-8 | pass | 245 files parse as standard JSON in UTF-8. |
| Schema conformance | pass | All lessons, compositions, concepts, questions, ragas, talas and melakartas validate against schema/*.json. |
| Unique IDs | pass | 1028 IDs, no duplicates. |
| Broken references | pass | Every LSN/COMP/CON/RAGA/TALA/MELA/SRC/Q/EX reference resolves. |
| Prerequisite graph | pass | Acyclic; every prerequisite precedes its lesson; levels non-decreasing along the sequence. |
| Tala arithmetic | pass with 4 warnings | Every āvartanam of 99 pieces totals its tala's aksharas and every segment matches its anga. Loya (35-tala no. 29) prints 19 for 18 in all 4 lines; logged. |
| Swara-in-raga check | pass | Every notated swara letter occurs in its raga's printed ārōhanam/avarōhanam. |
| Source traceability | pass | Every lesson, exercise, concept, question and composition has at least one source reference; all 80 book pages are cited. |
| Transcription accuracy | partial | One manual reading pass from page images; spot re-check of Jantai 6, Geetham 8, Sura and Makara against the scan found one sequencing error (two-column pages in the 35 alankaras read row-wise), which was fixed for all affected pieces. No human proofread yet. |
| Factual accuracy (book content) | partial | Book facts stored as printed; known print issues logged with proposals, not silently corrected. |
| Factual accuracy (external content) | not verified | 21 external lessons and 25 concepts rely on established knowledge; marked requires_review. |
| Duplicate content | pass | Concepts stored once in reference/concepts.json; lessons embed only term and definition; notation stored once per piece. |
| Copyright and originality | pass with note | Explanations are original wording. Book notation, tables and meanings reproduced under the owner's stated permission. |

## Content counts

| Item | Count |
| --- | --- |
| Compositions / āvartanams | 100 / 924 |
| Lessons (book / mixed / external / pedagogy) | 109 (69 / 13 / 21 / 6) |
| Practical exercises | 160 |
| Assessment items | 464 |
| Concepts | 72 |
| Unresolved items | 44 |
| Audio placeholders | 81 |

## Levels

| Level | Lessons | Hours |
| --- | --- | --- |
| 1 Absolute Beginner | 18 | 5.9 |
| 2 Beginner | 31 | 13.2 |
| 3 Intermediate | 39 | 21.0 |
| 4 Upper Intermediate | 10 | 4.3 |
| 5 Advanced | 11 | 6.7 |

## Release recommendation

Levels 1-3 are content-complete from the book and ready for human proofreading. Levels 4-5 need external sourcing and recordings before learner release.

## Highest-priority review items

1. Proofread all 100 transcriptions against the scan (`sources/transcriptions/`, issues in `issues.tsv`).
2. Decide the 30 logged print issues (e.g. Loya extra kārvai, Geetham 8 mandra P, Eka line ending on tāra S).
3. Decide the Tamil swara-name mapping (book vs other Tamil Isai sources).
4. Verify external content in Levels 4-5 and the 25 established-knowledge concepts against an authoritative syllabus.
5. Produce recordings for the 81 audio placeholders.
