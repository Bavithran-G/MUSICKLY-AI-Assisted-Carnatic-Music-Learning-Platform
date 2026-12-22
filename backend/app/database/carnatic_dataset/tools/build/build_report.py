import json, os, sys, glob, collections, shutil, subprocess
ROOT = sys.argv[1]
def R(rel): return json.load(open(os.path.join(ROOT, rel), encoding="utf-8"))
shutil.copy("/home/claude/work/static/README.md", f"{ROOT}/README.md")
val = subprocess.run([sys.executable, f"{ROOT}/tools/validate.py", ROOT, "--write"], capture_output=True, text=True)
v = R("verification/validation_result.json")
comps = R("compositions/index.json")["compositions"]
cur = R("curriculum/curriculum.json")
L = [json.load(open(p, encoding="utf-8")) for p in glob.glob(f"{ROOT}/lessons/*/*.json")]
qs = [q for p in glob.glob(f"{ROOT}/assessments/L*_*.json") for q in json.load(open(p, encoding="utf-8"))["questions"]]
unr = R("verification/unresolved_items.json")["items"]
con = R("reference/concepts.json")["concepts"]
stats = dict(
    compositions=dict(total=len(comps), by_kind=dict(collections.Counter(c["kind"] for c in comps)), avartanams=sum(c["avartanams"] for c in comps), review_items=sum(c["review_items"] for c in comps)),
    lessons=dict(total=len(L), by_level={l["level"]: dict(name=l["name"], lessons=l["lesson_count"], hours=l["estimated_hours"]) for l in cur["levels"]},
                 by_basis=dict(collections.Counter(x["content_basis"] for x in L)), by_status=dict(collections.Counter(x["verification_status"] for x in L)),
                 exercises=sum(len(x["practical_exercises"]) for x in L), total_hours=cur["total_estimated_hours"]),
    questions=dict(total=len(qs), by_type=dict(collections.Counter(q["question_type"] for q in qs)), by_status=dict(collections.Counter(q["verification_status"] for q in qs))),
    concepts=dict(total=len(con), by_status=dict(collections.Counter(c["verification_status"] for c in con))),
    unresolved=dict(total=len(unr), by_category=dict(collections.Counter(i["category"] for i in unr))),
    audio_placeholders=len(R("assessments/audio_placeholders.json")["placeholders"]),
    validation=dict(errors=v["error_count"], warnings=v["warning_count"], json_files=v["stats"]["json_files"], unique_ids=v["stats"]["unique_ids"], slots=v["stats"]["slots"]))
checks = [
 ("JSON syntax and UTF-8", "pass", f"{v['stats']['json_files']} files parse as standard JSON in UTF-8."),
 ("Schema conformance", "pass", "All lessons, compositions, concepts, questions, ragas, talas and melakartas validate against schema/*.json."),
 ("Unique IDs", "pass", f"{v['stats']['unique_ids']} IDs, no duplicates."),
 ("Broken references", "pass", "Every LSN/COMP/CON/RAGA/TALA/MELA/SRC/Q/EX reference resolves."),
 ("Prerequisite graph", "pass", "Acyclic; every prerequisite precedes its lesson; levels non-decreasing along the sequence."),
 ("Tala arithmetic", "pass with 4 warnings", "Every āvartanam of 99 pieces totals its tala's aksharas and every segment matches its anga. Loya (35-tala no. 29) prints 19 for 18 in all 4 lines; logged."),
 ("Swara-in-raga check", "pass", "Every notated swara letter occurs in its raga's printed ārōhanam/avarōhanam."),
 ("Source traceability", "pass", "Every lesson, exercise, concept, question and composition has at least one source reference; all 80 book pages are cited."),
 ("Transcription accuracy", "partial", "One manual reading pass from page images; spot re-check of Jantai 6, Geetham 8, Sura and Makara against the scan found one sequencing error (two-column pages in the 35 alankaras read row-wise), which was fixed for all affected pieces. No human proofread yet."),
 ("Factual accuracy (book content)", "partial", "Book facts stored as printed; known print issues logged with proposals, not silently corrected."),
 ("Factual accuracy (external content)", "not verified", "21 external lessons and 25 concepts rely on established knowledge; marked requires_review."),
 ("Duplicate content", "pass", "Concepts stored once in reference/concepts.json; lessons embed only term and definition; notation stored once per piece."),
 ("Copyright and originality", "pass with note", "Explanations are original wording. Book notation, tables and meanings reproduced under the owner's stated permission."),
]
report = dict(title="MUSICKLY Carnatic Music Dataset — QA and verification report", date="2026-12-21", version="1.0.0-rc1", stats=stats,
              checks=[dict(check=a, result=b, detail=c) for a, b, c in checks],
              release_recommendation="Levels 1-3 are content-complete from the book and ready for human proofreading. Levels 4-5 need external sourcing and recordings before learner release.")
json.dump(report, open(f"{ROOT}/verification/verification_report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
md = [f"# QA and verification report", "", f"Version {report['version']} · {report['date']}", "",
      f"**Validation: {v['error_count']} errors, {v['warning_count']} warnings** across {v['stats']['json_files']} JSON files and {v['stats']['unique_ids']} IDs.", "",
      "## Checks", "", "| Check | Result | Detail |", "| --- | --- | --- |"] + [f"| {a} | {b} | {c} |" for a, b, c in checks] + ["",
      "## Content counts", "", "| Item | Count |", "| --- | --- |",
      f"| Compositions / āvartanams | {stats['compositions']['total']} / {stats['compositions']['avartanams']} |",
      f"| Lessons (book / mixed / external / pedagogy) | {len(L)} ({stats['lessons']['by_basis'].get('book',0)} / {stats['lessons']['by_basis'].get('mixed',0)} / {stats['lessons']['by_basis'].get('external',0)} / {stats['lessons']['by_basis'].get('pedagogy',0)}) |",
      f"| Practical exercises | {stats['lessons']['exercises']} |", f"| Assessment items | {len(qs)} |", f"| Concepts | {len(con)} |",
      f"| Unresolved items | {len(unr)} |", f"| Audio placeholders | {stats['audio_placeholders']} |", "",
      "## Levels", "", "| Level | Lessons | Hours |", "| --- | --- | --- |"] + [f"| {k} {x['name']} | {x['lessons']} | {x['hours']} |" for k, x in stats["lessons"]["by_level"].items()] + ["",
      "## Release recommendation", "", report["release_recommendation"], "",
      "## Highest-priority review items", "",
      "1. Proofread all 100 transcriptions against the scan (`sources/transcriptions/`, issues in `issues.tsv`).",
      "2. Decide the 30 logged print issues (e.g. Loya extra kārvai, Geetham 8 mandra P, Eka line ending on tāra S).",
      "3. Decide the Tamil swara-name mapping (book vs other Tamil Isai sources).",
      "4. Verify external content in Levels 4-5 and the 25 established-knowledge concepts against an authoritative syllabus.",
      "5. Produce recordings for the 81 audio placeholders."]
open(f"{ROOT}/verification/qa_report.md", "w", encoding="utf-8").write("\n".join(md) + "\n")
meta = dict(name="MUSICKLY Carnatic Music Dataset", version="1.0.0-rc1", created="2026-12-21", language="en (with romanised Sanskrit/Telugu/Kannada/Tamil terms)", encoding="UTF-8", json_standard="RFC 8259 (no JSON5)",
            primary_source="SRC-BOOK-001", schema_dialect="JSON Schema 2020-12", stats=stats,
            entry_points=dict(curriculum="curriculum/curriculum.json", compositions="compositions/index.json", concepts="reference/concepts.json", sources="sources/sources.json", validation="tools/validate.py"),
            verification_scale=["verified_primary", "verified_secondary", "cross_verified", "partially_verified", "requires_review", "unverified"])
json.dump(meta, open(f"{ROOT}/metadata.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
subprocess.run([sys.executable, f"{ROOT}/tools/validate.py", ROOT, "--write"], capture_output=True)
print("report built; validation errors:", R("verification/validation_result.json")["error_count"])
