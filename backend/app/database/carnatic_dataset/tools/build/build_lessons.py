import json, os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from lib_music import *
from content_lessons import LESSONS, MODULES, LEVELS, GEETHAM_MEANINGS, EXTRA_Q

ROOT = sys.argv[1]
def W(rel, obj):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
def R(rel): return json.load(open(os.path.join(ROOT, rel), encoding="utf-8"))

concepts = {c["concept_id"]: c for c in R("reference/concepts.json")["concepts"]}
ragas = {r["id"]: r for r in R("reference/ragas.json")["ragas"]}
talas = {t["id"]: t for t in R("reference/talas.json")["talas"]}
melas = R("reference/melakartas.json")["melakartas"]
comp_index = {c["id"]: c for c in R("compositions/index.json")["compositions"]}
def full_id(cid):
    if cid in comp_index: return cid
    m = [k for k in comp_index if k.startswith(cid + "-")]
    assert len(m) == 1, (cid, m); return m[0]
def comp(cid): return R(comp_index[full_id(cid)]["file"])
for _l in LESSONS:
    _l["comps"] = [full_id(c) for c in _l["comps"]]
    for _x in _l["exercises"]: _x["comps"] = [full_id(c) for c in _x["comps"]]

def ref(r):
    if r[0] == "B":
        pages = r[1]
        return dict(source_id="SRC-BOOK-001", source_type="uploaded_book", pdf_pages=pages, printed_pages=[p - 8 for p in pages if 9 <= p <= 79], locator=r[2], verification_status="partially_verified", evidence="book_page")
    if r[0] == "EK": return dict(source_id="SRC-EK-001", source_type="established_knowledge", locator=r[1] or None, verification_status="requires_review", evidence="established_knowledge")
    if r[0] == "D": return dict(source_id="SRC-DERIVED-001", source_type="derived_computation", locator=r[1], verification_status="partially_verified", evidence="computed")
    if r[0] == "P": return dict(source_id="SRC-PED-001", source_type="pedagogical_design", locator=r[1], verification_status="requires_review", evidence="pedagogy")
def dedup(refs):
    seen = set(); out = []
    for r in refs:
        k = json.dumps(r, sort_keys=True)
        if k not in seen: seen.add(k); out.append(r)
    return out
def qstatus(refs):
    ev = {r["evidence"] for r in refs}
    return "partially_verified" if ev & {"book_page", "computed"} else "requires_review"

# ---------- auto question generators ----------
def notation_qs(cids, rng):
    qs = []
    for cid in cids:
        d = comp(cid); avs = [a for s in d["sections"] for a in s["avartanams"]]
        for av in [avs[0], avs[len(avs) // 2]][: (2 if len(avs) > 1 else 1)]:
            flat = [(gi, ai, ak) for gi, sg in enumerate(av["segments"]) for ai, ak in enumerate(sg["aksharas"])]
            cand = [x for x in flat if any(s["type"] == "swara" for s in x[2]["slots"])]
            gi, ai, ak = cand[rng.randrange(len(cand))]
            parts = []
            for g, sg in enumerate(av["segments"]):
                parts.append(" ".join("___" if (g == gi and a == ai) else x["display"] for a, x in enumerate(sg["aksharas"])))
            src = [dict(ref("B", ) if False else dict(source_id="SRC-BOOK-001", source_type="uploaded_book", pdf_pages=comp_index[cid]["pdf_pages"],
                        printed_pages=[p - 8 for p in comp_index[cid]["pdf_pages"] if 9 <= p <= 79], locator=f"{d['title']}, āvartanam {av['avartanam_index']}", verification_status="partially_verified", evidence="book_page"))]
            qs.append(dict(type="fill_blank", difficulty="easy", prompt=f"Complete this āvartanam of {d['title']}: {' | '.join(parts)} ||", answer=ak["display"],
                           explanation=f"As printed in the book: {av['display']}", refs=src, composition_id=cid))
        t = talas[d["tala_id"]]
        if cid != cids[0]: continue
        qs.append(dict(type="mcq", difficulty="easy", prompt=f"How many aksharas are in one āvartanam of {d['title']}?", answer=str(t["aksharas"]),
                       options=sorted({str(t["aksharas"]), str(t["aksharas"] + 2), str(max(3, t["aksharas"] - 2)), str(t["aksharas"] * 2)}, key=int),
                       explanation=f"It is in {t['name']} tala ({t.get('formula', '')}).", refs=[dict(source_id="SRC-DERIVED-001", source_type="derived_computation", locator="tala akshara total", verification_status="partially_verified", evidence="computed")], composition_id=cid))
    return qs

def tala_q(tid, kind="aksharas"):
    t = talas[tid]; a = t["aksharas"]
    return dict(type="fill_blank", difficulty="medium", prompt=f"How many aksharas does {t['name']} tala have?", answer=str(a),
                explanation=" + ".join(f"{x['anga']} {x['aksharas']}" for x in t["angas"]) + f" = {a}.",
                refs=[dict(source_id="SRC-BOOK-001", source_type="uploaded_book", pdf_pages=[21, 22], printed_pages=[13, 14], locator="Lesson 5", verification_status="partially_verified", evidence="book_page"),
                      dict(source_id="SRC-DERIVED-001", source_type="derived_computation", locator="sum of anga aksharas", verification_status="partially_verified", evidence="computed")])

BOOKREF = lambda pages, loc: dict(source_id="SRC-BOOK-001", source_type="uploaded_book", pdf_pages=pages, printed_pages=[p - 8 for p in pages if 9 <= p <= 79], locator=loc, verification_status="partially_verified", evidence="book_page")
DREF = lambda loc: dict(source_id="SRC-DERIVED-001", source_type="derived_computation", locator=loc, verification_status="partially_verified", evidence="computed")

def letters(seq): return [x[0] for x in seq.replace("^", "").split()]
def auto_qs(kind, lesson, rng):
    qs = []
    if kind == "notation": qs += notation_qs(lesson["comps"], rng)
    if kind == "tala_patterns":
        for k in ["DHRUVA", "MATYA", "RUPAKA", "JHAMPA", "TRIPUTA", "ATA", "EKA"]:
            pat = SAPTA[k].replace("L", "1").replace("D", "0").replace("U", "◡")
            opts = sorted({pat, "1 0 1 1", "1 0 0", "1 1 0 0", "0 1", "1 ◡ 0", "1 0 1", "1"} - {pat})[:3] + [pat]
            qs.append(dict(type="mcq", difficulty="easy", prompt=f"What is the anga pattern of {SAPTA_NAME[k]} tala (1 = laghu, 0 = drutam, ◡ = anudrutam)?", answer=pat, options=sorted(opts),
                           explanation=f"Book PDF p.21: {SAPTA_NAME[k]} — {pat}.", refs=[BOOKREF([21], "Saptha Thalas and their Angas")]))
    if kind == "jathis":
        for j, n in JATHI.items():
            qs.append(dict(type="fill_blank", difficulty="easy", prompt=f"A {JATHI_NAME[j]} jathi laghu contains ___ aksharas.", answer=str(n), explanation=f"Book PDF pp.21-22.", refs=[BOOKREF([21, 22], "Five jathis")]))
        qs.append(dict(type="fill_blank", difficulty="easy", prompt="7 Saptha talas × 5 jathis = ___ talas.", answer="35", explanation="Each Saptha tala exists in five jathis.", refs=[BOOKREF([70], "35 Alankaras"), DREF("7 x 5")]))
    if kind == "tala_arith":
        for tid in ["TALA-DHRUVA-CHATHURASRA", "TALA-JHAMPA-MISRA", "TALA-ATA-KHANDA", "TALA-TRIPUTA-TISRA", "TALA-MATYA-SANKEERNA", "TALA-RUPAKA-KHANDA"]: qs.append(tala_q(tid))
    if kind == "tala35":
        for c in lesson["comps"][:6]:
            d = comp(c); t = talas[d["tala_id"]]
            qs.append(dict(type="mcq", difficulty="medium", prompt=f"The book names the {t['name']} tala '{t['name_35']}'. How many aksharas does it have?", answer=str(t["aksharas"]),
                           options=sorted({str(t["aksharas"]), str(t["aksharas"] + 1), str(t["aksharas"] + 2), str(t["aksharas"] - 1)}, key=int),
                           explanation=f"{t['formula']} (book PDF pp.70-79).", refs=[BOOKREF(comp_index[c]["pdf_pages"], f"35 Alankaras: {t['name_35']}"), DREF("akshara total")]))
        qs += notation_qs(lesson["comps"][:2], rng)
    if kind in ("raga_aro", "raga_counts", "raga_mela", "raga_profiles", "raga_listening"):
        sel = ["RAGA-MALAHARI", "RAGA-MOHANA", "RAGA-SUDDHA-SAVERI", "RAGA-SHREE", "RAGA-KAMAS", "RAGA-ARABHI", "RAGA-BILAHARI", "RAGA-HARI-KEDARAGOWLA"]
        for rid in sel[:5] if kind != "raga_profiles" else sel:
            r = ragas[rid]; ref_ = BOOKREF(RAGAS_BOOK[rid[5:].replace("-", "_")]["pdf"], f"{r['name']} header")
            if kind == "raga_aro":
                miss = [l for l in "SRGMPDN" if l not in letters(r["arohanam"]["book"])]
                if miss:
                    qs.append(dict(type="mcq", difficulty="medium", prompt=f"Which swara(s) are omitted in the ārōhanam of {r['name']} ({r['arohanam']['display_book']})?", answer=", ".join(miss),
                                   options=sorted({", ".join(miss), "None", "S", "P"}), explanation=f"The ārōhanam uses {', '.join(sorted(set(letters(r['arohanam']['book']))))}.", refs=[ref_]))
            if kind == "raga_mela":
                qs.append(dict(type="mcq", difficulty="medium", prompt=f"{r['name']} is listed in the book under which melakarta number?", answer=str(r["parent_mela_number"]),
                               options=sorted({str(r["parent_mela_number"]), "15", "28", "29", "20"}, key=int)[:4] if str(r["parent_mela_number"]) in sorted({str(r["parent_mela_number"]), "15", "28", "29", "20"}, key=int)[:4] else [str(r["parent_mela_number"]), "15", "28", "29"],
                               explanation=f"Book header: {r['parent_mela_number']} Mēla{' Janyam' if r['type']=='janya' else ''} ({r['parent_mela_name_book']}).", refs=[ref_]))
            if kind == "raga_counts":
                a = len(set(letters(r["arohanam"]["book"]))); v = len(set(letters(r["avarohanam"]["book"])))
                name = {5: "audava", 6: "shādava", 7: "sampoorna"}
                qs.append(dict(type="fill_blank", difficulty="medium", prompt=f"{r['name']} uses how many distinct swaras in ārōhanam and in avarōhanam? (format: aro-ava)", answer=f"{a}-{v}",
                               explanation=f"Ārōhanam {r['arohanam']['display_book']} ({name.get(a, a)}); avarōhanam {r['avarohanam']['display_book']} ({name.get(v, v)}).", refs=[ref_, DREF("distinct swara count")]))
            if kind == "raga_profiles":
                others = [x for x in sel if x != rid][:3]
                qs.append(dict(type="identify_raga", difficulty="medium", prompt=f"Identify the raga from its ārōhanam and avarōhanam (book labels): {r['arohanam']['display_book']} / {r['avarohanam']['display_book']}",
                               answer=r["name"], options=sorted([r["name"]] + [ragas[o]["name"] for o in others]), explanation="As printed in the book's raga header.", refs=[ref_]))
            if kind == "raga_listening":
                qs.append(dict(type="listening", difficulty="hard", prompt=f"Listen to the clip and name the raga.", answer=r["name"], options=sorted([r["name"]] + [ragas[o]["name"] for o in sel if o != rid][:3]),
                               explanation=f"Clip should feature characteristic phrases of {r['name']}.", refs=[dict(source_id="SRC-PED-001", source_type="pedagogical_design", locator="listening item", verification_status="requires_review", evidence="pedagogy")],
                               audio_resource_placeholder=dict(description=f"15-30 second vocal or instrumental clip in {r['name']}, with drone", status="not_available")))
    if kind == "mela":
        for n in (15, 22, 29, 65, 36, 57):
            m = melas[n - 1]
            qs.append(dict(type="fill_blank", difficulty="medium", prompt=f"Mela {n} ({m['name_book']}): which Ri, Ga, Ma, Da, Ni (modern labels) does it use?", answer=" ".join(m["swaras_modern"][1:3] + [m["swaras_modern"][3]] + m["swaras_modern"][5:]),
                           explanation=f"Index rule: chakra {m['chakra']} ({m['chakra_number']}), {m['madhyamam']} madhyamam.", refs=[BOOKREF([8], f"Melakartha list no. {n}"), DREF("melakarta rule")]))
        qs.append(dict(type="mcq", difficulty="easy", prompt="How many melakartas use Prati Madhyamam?", answer="36", options=["12", "36", "48", "72"], explanation="Melas 37-72 (book's 'Prathi Madhyamam' column, PDF p.8).", refs=[BOOKREF([8], "Two columns")]))
    if kind in ("geetham", "composition"):
        for cid in lesson["comps"]:
            d = comp(cid); r = ragas[d["raga_id"]]; t = talas[d["tala_id"]]
            refp = BOOKREF(comp_index[cid]["pdf_pages"], d["title"])
            qs.append(dict(type="mcq", difficulty="easy", prompt=f"In which raga is '{d['title']}' set in the book?", answer=r["name"],
                           options=sorted({r["name"], "Malahari", "Mōhana", "Kalyāni", "Bhairavi", "Sankarābharanam (Dheerasankarābharanam)"} - {r["name"]})[:3] + [r["name"]], explanation="From the book's heading.", refs=[refp]))
            qs.append(dict(type="mcq", difficulty="easy", prompt=f"In which tala is '{d['title']}' set in the book?", answer=t["name"] if d["tala_id"] != "TALA-ADI" else "Ādi",
                           options=sorted({t["name"] if d["tala_id"] != "TALA-ADI" else "Ādi", "Ādi", "Chatusra jathi Rūpaka", "Tisra jathi Triputa", "Chatusra jathi Dhruva"})[:4], explanation="From the book's heading.", refs=[refp]))
            first = d["sections"][0]["avartanams"][0]
            if first.get("sahitya_line"):
                qs.append(dict(type="fill_blank", difficulty="medium", prompt=f"Write the swaras of the first āvartanam of '{d['title']}' (sahityam: {first['sahitya_line']})", answer=first["display"],
                               explanation="As printed in the book.", refs=[refp]))
            rets = [s for s in d["sections"] if s.get("return_to_printed")]
            if rets:
                s = rets[0]
                qs.append(dict(type="conceptual", difficulty="easy", prompt=f"After section {s['section_index']} of '{d['title']}' the book prints '({s['return_to_printed']})'. What should you do?", answer=f"Return to the line beginning '{s['return_to_printed']}' and sing on from there.",
                               explanation="A bracketed syllable is a return marker to the opening line.", refs=[refp]))
            qs += notation_qs([cid], rng)[:1]
    return qs

def concept_qs(lesson, all_concepts, rng):
    qs = []
    for cid in lesson["concepts"][:2]:
        c = concepts[cid]
        pool = [x for x in all_concepts.values() if x["concept_id"] != cid and abs(x["level"] - c["level"]) <= 1]
        rng.shuffle(pool)
        opts = [c["definition"]] + [x["definition"] for x in pool[:3]]
        opts = sorted(opts)
        qs.append(dict(type="mcq", difficulty="easy", prompt=f"Which statement best describes '{c['term']}'?", answer=c["definition"], options=opts,
                       explanation=c["detailed_explanation"] or c["definition"], refs=c["source_references"]))
    return qs

# ---------- build ----------
lvl_of = {m[0]: m[1] for m in MODULES}; mtitle = {m[0]: m[2] for m in MODULES}
counters = {}; lessons_out = []; questions_all = []; audio = []
seq = 0
for i, l in enumerate(LESSONS):
    seq += 1
    lvl = lvl_of[l["mod"]]; counters[l["mod"]] = counters.get(l["mod"], 0) + 1
    l["id"] = f"LSN-L{lvl}-{l['mod']}-{counters[l['mod']]:03d}"
    l["seq"] = seq; l["lvl"] = lvl
for i, l in enumerate(LESSONS):
    rng = random.Random(l["id"])
    lid = l["id"]
    theory = [dict(heading=t["heading"], body=t["body"], source_references=dedup([ref(r) for r in t["refs"]])) for t in l["theory"]]
    exs = []
    for k, x in enumerate(l["exercises"], 1):
        e = dict(exercise_id=f"EX-{lid[4:]}-{k:02d}", lesson_id=lid, title=x["title"], exercise_type=x["type"], difficulty=x["difficulty"], instructions=x["instructions"],
                 composition_ids=x["comps"], expected_outcome=x["outcome"], answer=x["answer"], source_references=dedup([ref(r) for r in x["refs"]]))
        if x["audio"]:
            ph = dict(placeholder_id=f"AUD-{lid[4:]}-{k:02d}", description=x["audio"].replace("; not supplied.", "").replace("; not supplied", ""), status="not_available", required_for=e["exercise_id"])
            e["audio_resource_placeholder"] = ph; audio.append(ph)
        e["verification_status"] = qstatus(e["source_references"]) if x["type"] not in ("planning", "self_assessment") else "requires_review"
        exs.append(e)
    if not exs:
        terms = [concepts[c]["term"] for c in l["concepts"] + l["review"]] or [l["title"]]
        exs.append(dict(exercise_id=f"EX-{lid[4:]}-01", lesson_id=lid, title="Explain it back", exercise_type="conceptual", difficulty="easy",
                        instructions=[f"In 3-4 sentences, explain {', '.join(terms)} to a friend who has never learnt music.", "Give one example from the book or this lesson."],
                        composition_ids=[], expected_outcome="A correct plain-language explanation with an example.", answer=None,
                        source_references=[ref(("P", "Review exercise"))], verification_status="requires_review"))
    # questions
    qs = [dict(type=q["type"], difficulty=q["difficulty"], prompt=q["prompt"], answer=q["answer"], options=q["options"], explanation=q["explanation"],
               refs=dedup([ref(r) for r in q["refs"]]), pairs=q["pairs"]) for q in l["questions"]]
    qs += [dict(type=q["type"], difficulty=q["difficulty"], prompt=q["prompt"], answer=q["answer"], options=q["options"], explanation=q["explanation"],
                refs=dedup([ref(r) for r in q["refs"]]), pairs=q["pairs"]) for q in EXTRA_Q.get(l["title"], [])]
    if l["auto"]: qs += auto_qs(l["auto"], l, rng)
    sing = [x for x in l["exercises"] if x["type"] == "singing_practice"]
    if sing and l["comps"]:
        qs.append(dict(type="singing", difficulty=sing[0]["difficulty"], prompt=f"Performance check: sing {sing[0]['title']} for a teacher or record yourself.",
                       answer="Pass if (1) swaras match the notation, (2) pitch matches the drone, (3) tala is kept with the hand without drifting, (4) sahityam (if any) is aligned.",
                       explanation="Rubric for practical assessment; a human assessor or a pitch-tracking tool judges the recording.", options=None,
                       refs=[ref(("P", "Performance rubric"))] + [BOOKREF(comp_index[sing[0]['comps'][0]]["pdf_pages"], sing[0]["title"])] if sing[0]["comps"] else [ref(("P", "Performance rubric"))], pairs=None))
    if len(qs) < 3: qs += concept_qs(l, concepts, rng)
    if len(qs) < 1:
        qs.append(dict(type="conceptual", difficulty="easy", prompt=f"In your own words, what was the main skill practised in '{l['title']}'?", answer=l["objectives"][0],
                       explanation="Self-check against the lesson objective.", refs=[ref(("P", "Reflection item"))]))
    qids = []
    for k, q in enumerate(qs, 1):
        qid = f"Q-{lid[4:]}-{k:02d}"
        item = dict(question_id=qid, lesson_id=lid, module_id=l["mod"], level=l["lvl"], question_type=q["type"], difficulty=q["difficulty"], prompt=q["prompt"],
                    options=q.get("options"), match_pairs=q.get("pairs"), answer=q["answer"], explanation=q["explanation"], composition_id=q.get("composition_id"),
                    audio_resource_placeholder=q.get("audio_resource_placeholder"), source_references=q["refs"], verification_status=qstatus(q["refs"]))
        if item["options"] is not None and isinstance(item["answer"], str) and item["answer"] not in item["options"]:
            item["options"] = sorted(set(item["options"][:3] + [item["answer"]]))
        questions_all.append(item); qids.append(qid)
    # concept refs
    cobjs = [dict(concept_id=c, term=concepts[c]["term"], definition=concepts[c]["definition"]) for c in l["concepts"]]
    srcs = [r for t in theory for r in t["source_references"]] + [r for e in exs for r in e["source_references"]] + [r for c in l["concepts"] for r in concepts[c]["source_references"]]
    for cid in l["comps"]:
        srcs.append(BOOKREF(comp_index[cid]["pdf_pages"], comp_index[cid]["title"]))
    srcs = dedup(srcs)
    basis = l["basis"]
    status = "requires_review" if basis in ("external", "pedagogy") else "partially_verified"
    revision = l["revision"] or [concepts[c]["definition"] for c in l["concepts"][:3]]
    mistakes = l["mistakes"]
    kinds = set()
    if l["comps"] and not l["revision"]:
        revision = []
        for cid in l["comps"][:3]:
            d = comp(cid); r = ragas[d["raga_id"]]; t = talas[d["tala_id"]]; kinds.add(d["kind"])
            revision.append(f"{d['title']}: {r['name']}, ārōhanam {r['arohanam']['display_book']} / avarōhanam {r['avarohanam']['display_book']} (book labels; modern: {r['arohanam']['display_modern']} / {r['avarohanam']['display_modern']}).")
            revision.append(f"Tala: {'Ādi' if d['tala_id']=='TALA-ADI' else t['name']} = {t['aksharas']} aksharas per āvartanam.")
            if d.get("end_instruction_printed"): revision.append(f"The book says: '{d['end_instruction_printed']}'.")
            rets = sorted({s_.get('return_to_printed') for s_ in d["sections"] if s_.get('return_to_printed')})
            if rets: revision.append(f"Return marker(s) printed: {', '.join('(' + x + ')' for x in rets)} = go back to the line beginning with that syllable.")
            if d.get("composer") and d["composer"].get("composer_id"): revision.append(d["composer"]["note"])
    if not revision: revision = l["objectives"]
    if not mistakes and kinds:
        mistakes = []
        if kinds & {"geetham", "lakshana_geetham", "swarajathi", "nottuswaram"}:
            mistakes += ["Learning sahityam before the swaras are secure.", "Dropping held syllables marked '-' (each still takes its akshara).", "Forgetting to return to the opening line at a bracketed marker."]
        if kinds & {"swarajathi", "nottuswaram"}:
            mistakes += ["Rushing groups of 3-5 swaras inside one akshara; keep the tala steady and fit the group to it."]
        if kinds & {"suladi_alankaram", "saptha_tala_alankaram", "bruga_varisai"}:
            mistakes += ["Counting the wrong number of fingers for the laghu of this jathi.", "Speeding up in second and third kāla."]
    if not mistakes: mistakes = []
    prereq = ([LESSONS[i - 1]["id"]] if i > 0 else []) + l["prereq_extra"]
    out = dict(lesson_id=lid, title=l["title"], level=l["lvl"], level_key=LEVELS[l["lvl"]][0], level_name=LEVELS[l["lvl"]][1], module_id=l["mod"], module_title=mtitle[l["mod"]],
               sequence_number=l["seq"], sequence_in_module=int(lid[-3:]), learning_objectives=l["objectives"], prerequisites=prereq,
               estimated_duration_minutes=l["minutes"], concepts=cobjs, concepts_reviewed=l["review"], theory=theory, practical_exercises=exs,
               composition_ids=l["comps"], common_mistakes=mistakes, revision_points=revision,
               assessment=dict(question_ids=qids, pass_mark_percent=70),
               audio_resource_placeholders=[e["audio_resource_placeholder"] for e in exs if e.get("audio_resource_placeholder")],
               previous_lesson_id=LESSONS[i - 1]["id"] if i > 0 else None, next_lesson_id=LESSONS[i + 1]["id"] if i + 1 < len(LESSONS) else None,
               content_basis=basis, source_references=srcs, verification_status=status)
    W(f"lessons/L{l['lvl']}/{lid}.json", out); lessons_out.append(out)

# meanings
W("reference/geetham_meanings.json", dict(
    note="Sahityam (romanised) and English meaning as printed in the book, PDF pp.64-68. Taken from the OCR text after comparison with the page images; diacritics restored from the scan where legible. Wording kept as printed, including the book's own phrasing.",
    geethams=[dict(composition_id=f"COMP-GEETHAM-{n:02d}", geetham_number=n, sahitya_romanised=v["sahitya"], meaning_english=v["meaning"], book_note=v.get("note"),
                   source_references=[BOOKREF(v["pdf"], f"Meanings of Geethas, Geetham {n}")] + ([BOOKREF([69], "Note")] if v.get("note") else []),
                   verification_status="partially_verified") for n, v in GEETHAM_MEANINGS.items()]))

# curriculum
mods = []
for mid, lvl, title, goal in MODULES:
    ls = [x for x in lessons_out if x["module_id"] == mid]
    mods.append(dict(module_id=mid, level=lvl, title=title, goal=goal, lesson_ids=[x["lesson_id"] for x in ls],
                     estimated_duration_minutes=sum(x["estimated_duration_minutes"] for x in ls), content_basis=sorted({x["content_basis"] for x in ls})))
levels = []
for lvl, (key, name) in LEVELS.items():
    ms = [m for m in mods if m["level"] == lvl]
    levels.append(dict(level=lvl, level_key=key, name=name, module_ids=[m["module_id"] for m in ms], lesson_count=sum(len(m["lesson_ids"]) for m in ms),
                       estimated_hours=round(sum(m["estimated_duration_minutes"] for m in ms) / 60, 1),
                       assessment_file=f"assessments/L{lvl}_{key}.json"))
    W(f"curriculum/L{lvl}_{key}.json", dict(level=lvl, name=name, modules=ms))
W("curriculum/curriculum.json", dict(title="MUSICKLY Carnatic Music Course", levels=levels, modules=mods,
    sequence=[x["lesson_id"] for x in lessons_out],
    prerequisite_edges=[[p, x["lesson_id"]] for x in lessons_out for p in x["prerequisites"]],
    total_lessons=len(lessons_out), total_estimated_hours=round(sum(x["estimated_duration_minutes"] for x in lessons_out) / 60, 1),
    design_notes=["Levels 1-3 follow the book's Abhyāsa Gānam order (Lessons 1-11).", "Raga theory sits in Level 3, after Māyāmālavagowla varisais are sung (Level 2).",
                  "The book's 35 alankaras are used in Level 5 as laya training.", "Levels 4-5 rely on established knowledge and are marked requires_review."]))

# assessments
for lvl, (key, name) in LEVELS.items():
    items = [q for q in questions_all if q["level"] == lvl]
    quizzes = [dict(quiz_id=f"QUIZ-{m['module_id']}", module_id=m["module_id"], title=f"{m['title']} — module quiz", question_ids=[q["question_id"] for q in items if q["module_id"] == m["module_id"]], pass_mark_percent=70)
               for m in mods if m["level"] == lvl]
    W(f"assessments/L{lvl}_{key}.json", dict(level=lvl, name=name, question_count=len(items), module_quizzes=quizzes, questions=items))
W("assessments/audio_placeholders.json", dict(note="No audio files exist in this dataset. Each entry describes a recording that must be produced or licensed.", placeholders=audio +
   [dict(placeholder_id=q["question_id"].replace("Q-", "AUD-Q-"), description=q["audio_resource_placeholder"]["description"], status="not_available", required_for=q["question_id"]) for q in questions_all if q.get("audio_resource_placeholder")]))
print(len(lessons_out), "lessons;", len(questions_all), "questions;", len(audio), "audio placeholders (exercises)")
