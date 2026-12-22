import json, os, sys, glob, csv, collections, shutil
ROOT = sys.argv[1]; WORK = "/home/claude/work"
def R(rel): return json.load(open(os.path.join(ROOT, rel), encoding="utf-8"))
def W(rel, obj):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

comps = [json.load(open(p, encoding="utf-8")) for p in glob.glob(f"{ROOT}/compositions/*/*.json")]
lessons = [json.load(open(p, encoding="utf-8")) for p in glob.glob(f"{ROOT}/lessons/*/*.json")]
qs = [q for p in glob.glob(f"{ROOT}/assessments/L*_*.json") for q in json.load(open(p, encoding="utf-8"))["questions"]]
concepts = R("reference/concepts.json")["concepts"]

# ---- unresolved items ----
items = []
n = 0
for c in sorted(comps, key=lambda x: x["id"]):
    for r in c["review_items"]:
        n += 1
        items.append(dict(item_id=f"UNR-{n:03d}", category="notation_print_issue", entity_id=c["id"], pdf_pages=c["source_references"][0]["pdf_pages"],
                          location=r["location"], printed=r["printed"], note=r["note"], proposed_reading=r["proposed_reading"], dataset_action="Stored as printed; proposal recorded here.", status="requires_review"))
GLOBAL = [
 ("transcription_proofread", "ALL COMPOSITIONS", "All 100 pieces were transcribed by hand from the page images in one reading pass, with a spot re-check of 4 pieces. No human musician has proofread them.", "Proofread every piece against the scan (and ideally against a teacher's rendition) and set transcription.human_proofread = true."),
 ("terminology_variant", "CON-TAMIL-SWARA-NAMES", "Book: Ri = Uzhai, Ma = Thuttham. Other Tamil Isai sources: Ri = Thuttham, Ma = Uzhai.", "Expert decision on the primary mapping; keep the other as a variant."),
 ("attribution", ["COMP-GEETHAM-01", "COMP-GEETHAM-02"], "Attributed to Purandara Dasa from established knowledge only; the book prints no composer.", "Confirm with an authoritative source."),
 ("attribution", ["COMP-SWARAJATHI-01", "COMP-SWARAJATHI-03", "COMP-LAKSHANA-GEETHAM-01"] + [f"COMP-GEETHAM-{i:02d}" for i in range(5, 14)], "No composer printed and none assigned.", "Research composers; do not guess."),
 ("attribution", "COMP-SWARAJATHI-02", "Composer inferred from the mudra 'chinnikrishnu' in Charanam-5.", "Confirm Chinnikrishna Dasar attribution and dates."),
 ("title", "COMP-SWARAJATHI-03", "Title 'Rave Memaguva' taken from the opening sahityam as printed; the conventional title may differ.", "Confirm the piece's commonly used title."),
 ("language", "ALL GEETHAMS/SWARAJATHIS/NOTES", "Sahityam language recorded only where the book states it (Geetham 5: Telugu).", "Fill language_of_sahitya from an authoritative source."),
 ("pronunciation_key", "reference/notation.json", "Transliteration key (PDF p.31) read from the scan; diacritics approximated.", "Check against the page."),
 ("external_content", "Levels 4-5, M01, M02, M05, M11 (chakras, katapayadi, janya types), M14 (gamaka), M15", "Content from established knowledge (SRC-EK-001), not from the book.", "Verify each item against a university syllabus or standard text; upgrade status."),
 ("raga_variants", ["RAGA-SHREE", "RAGA-KAMBOJI", "RAGA-BILAHARI", "RAGA-KAMAS", "RAGA-ANANDA-BHAIRAVI", "RAGA-MOHANA"], "Anya swaras and alternative scales noted from established knowledge.", "Verify and decide what the app teaches."),
 ("ambiguous_swaras", ["COMP-GEETHAM-13"], "Letter D in Bhairavi may be D1 or D2; the notation does not mark which. Stored with both candidates.", "Mark each D by phrase direction with a teacher's guidance."),
 ("audit_correction", "Phase 1 audit", "The audit said Swarajathi 1 has Charanams 1-5. On full reading it has Charanams 1-3; the 5-charanam piece is Swarajathi 2 (Kāmās).", "None; corrected in this dataset."),
 ("permission", "SRC-BOOK-001", "Permission to use the book's content was stated by the dataset owner; this build did not see the permission document.", "Keep the written permission on file."),
 ("audio", "assessments/audio_placeholders.json", "No recordings exist; every audio item is a placeholder.", "Produce or license recordings."),
]
for cat, ent, note, action in GLOBAL:
    n += 1; items.append(dict(item_id=f"UNR-{n:03d}", category=cat, **({"entity_ids": ent} if isinstance(ent, list) else {"scope": ent}), note=note, dataset_action=action, status="requires_review"))
W("verification/unresolved_items.json", dict(count=len(items), items=items))

# ---- OCR vs scan log ----
W("verification/ocr_vs_scan.json", dict(source_id="SRC-BOOK-001-OCR", conclusion="OCR not used for any notation; used for prose only after comparison with the scan.",
  systematic_errors=[
    dict(type="octave dots dropped", example_book="Ṡ, Ṙ, Ġ, Ṇ", example_ocr="S, s•, plain letters", pages="all notation pages", impact="every notation line ambiguous"),
    dict(type="tala subscripts read as digits", example_book="1₃ + 0₂ + 1₃ + 1₃ = 11", example_ocr="13+02+13+13 = 11", pages="70-79"),
    dict(type="anga symbols garbled", example_book="◡ (anudrutam), | (laghu)", example_ocr="'_,' and 'J'", pages="21"),
    dict(type="table rows dropped", example_book="12-row swara table", example_ocr="rows 4-9 missing", pages="29"),
    dict(type="raga header dropped", example_book="Ārō — S R2 M1 P N1 Ṡ (Shree)", example_ocr="absent", pages="44"),
    dict(type="headings lost or wrong", example_book="LESSON-11 BRUGA SĀDAKA VARISĀS", example_ocr="LESSON-1 BRUGA SADAK.A VARISAS", pages="60"),
    dict(type="script glyphs garbled", example_book="Sanskrit/Tamil pronunciation key", example_ocr="replacement characters", pages="31"),
    dict(type="diagram missing", example_book="ārōhanam/avarōhanam staircase", example_ocr="absent", pages="30")],
  prose_used=[dict(pdf_pages=[3, 7], use="front-matter facts"), dict(pdf_pages=[64, 69], use="geetham sahityam and meanings; checked against PDF pp.65 and 67 at full resolution")]))

# ---- source mapping ----
def pages_of(refs): return sorted({p for r in refs for p in r.get("pdf_pages", [])})
smap = []
for c in comps: smap.append(dict(entity_id=c["id"], entity_type="composition", pdf_pages=pages_of(c["source_references"]), evidence=sorted({r["evidence"] for r in c["source_references"]})))
for l in lessons: smap.append(dict(entity_id=l["lesson_id"], entity_type="lesson", pdf_pages=pages_of(l["source_references"]), evidence=sorted({r["evidence"] for r in l["source_references"]})))
for c in concepts: smap.append(dict(entity_id=c["concept_id"], entity_type="concept", pdf_pages=pages_of(c["source_references"]), evidence=sorted({r["evidence"] for r in c["source_references"]})))
for r in R("reference/ragas.json")["ragas"]: smap.append(dict(entity_id=r["id"], entity_type="raga", pdf_pages=pages_of(r["source_references"]), evidence=sorted({x["evidence"] for x in r["source_references"]})))
for t in R("reference/talas.json")["talas"]: smap.append(dict(entity_id=t["id"], entity_type="tala", pdf_pages=pages_of(t["source_references"]), evidence=sorted({x["evidence"] for x in t["source_references"]})))
for g in R("reference/geetham_meanings.json")["geethams"]: smap.append(dict(entity_id=g["composition_id"] + "#meaning", entity_type="geetham_meaning", pdf_pages=pages_of(g["source_references"]), evidence=["book_page"]))
smap.append(dict(entity_id="SRC-BOOK-001#front_matter", entity_type="source_metadata", pdf_pages=[1, 2, 3, 4, 5, 6, 7], evidence=["book_page"]))
book_pages_used = collections.Counter(p for s in smap for p in s["pdf_pages"])
W("verification/source_mapping.json", dict(entities=smap, book_pages_cited=dict(sorted(book_pages_used.items())),
    book_pages_not_cited=[p for p in range(1, 81) if p not in book_pages_used]))

# ---- claims register (entity-level) ----
claims = []
k = 0
def add(eid, etype, claim, status, evidence, pages):
    global k; k += 1
    claims.append(dict(claim_id=f"CLM-{k:05d}", entity_id=eid, entity_type=etype, claim=claim, verification_status=status, evidence=evidence, pdf_pages=pages, human_signoff=False))
for c in sorted(concepts, key=lambda x: x["concept_id"]): add(c["concept_id"], "concept", c["definition"], c["verification_status"], sorted({r["evidence"] for r in c["source_references"]}), pages_of(c["source_references"]))
for r in R("reference/ragas.json")["ragas"]:
    add(r["id"], "raga", f"{r['name']}: ārōhanam {r['arohanam']['book']} / avarōhanam {r['avarohanam']['book']} (book labels), mela {r['parent_mela_number']}", r["verification_status"], ["book_page"], pages_of(r["source_references"]))
for t in R("reference/talas.json")["talas"]: add(t["id"], "tala", f"{t['name']} = {t['aksharas']} aksharas", t["verification_status"], sorted({x["evidence"] for x in t["source_references"]}), pages_of(t["source_references"]))
for m in R("reference/melakartas.json")["melakartas"]: add(m["id"], "melakarta", f"{m['number']} {m['name_book']}: {' '.join(m['swaras_modern'])}", m["verification_status"], ["book_page", "computed"], [8])
for c in sorted(comps, key=lambda x: x["id"]): add(c["id"], "composition", f"{c['title']} notation ({sum(len(s['avartanams']) for s in c['sections'])} āvartanams) in {c['raga_id']} / {c['tala_id']}", c["verification_status"], ["book_page"], pages_of(c["source_references"]))
for comp in R("reference/composers.json")["composers"]: add(comp["id"], "composer", f"{comp['name']} ({comp['period']})", comp["verification_status"], sorted({x["evidence"] for x in comp["source_references"]}), pages_of(comp["source_references"]))
W("verification/claims_register.json", dict(note="Entity-level claims. Status scale per the project brief. No item has human sign-off yet; 'partially_verified' = checked against the scan by the dataset author (model) only; 'requires_review' = established knowledge not yet checked against an external authority.",
    count=len(claims), claims=claims))

# ---- copy raw transcriptions + tools ----
os.makedirs(f"{ROOT}/sources/transcriptions", exist_ok=True)
for p in glob.glob(f"{WORK}/tx/*"): shutil.copy(p, f"{ROOT}/sources/transcriptions/")
os.makedirs(f"{ROOT}/tools/build", exist_ok=True)
for p in glob.glob(f"{WORK}/scripts/*.py") + glob.glob(f"{WORK}/scripts/*.sh"):
    if p.endswith("validate.py"): shutil.copy(p, f"{ROOT}/tools/validate.py")
    else: shutil.copy(p, f"{ROOT}/tools/build/")
print("verification built:", len(items), "unresolved items,", len(claims), "claims; uncited book pages:", [p for p in range(1, 81) if p not in book_pages_used])
