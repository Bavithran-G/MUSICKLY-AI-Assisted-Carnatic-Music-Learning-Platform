import json, os, re, csv, sys, glob
sys.path.insert(0, os.path.dirname(__file__))
from lib_music import *

OUT = sys.argv[1]
TX = "/home/claude/work/tx"
KIND_DIR = {"sarali_varisai": "varisai", "jantai_varisai": "varisai", "dhattu_varisai": "varisai",
            "mel_sthayi_varisai": "varisai", "saptha_tala_alankaram": "alankaras", "suladi_alankaram": "alankaras",
            "geetham": "geethams", "lakshana_geetham": "geethams", "swarajathi": "swarajathis",
            "nottuswaram": "nottuswarams", "bruga_varisai": "varisai"}
KIND_LABEL = {"sarali_varisai": "Sarali (Swaravali) Varisai", "jantai_varisai": "Jantai Varisai", "dhattu_varisai": "Dhattu Varisai",
              "mel_sthayi_varisai": "Mel (Upper) Sthayi Varisai", "saptha_tala_alankaram": "Saptha Tala Alankaram",
              "suladi_alankaram": "Alankaram in the 35 talas", "geetham": "Geetham", "lakshana_geetham": "Lakshana Geetham",
              "swarajathi": "Swarajathi", "nottuswaram": "Nottuswaram (Note)", "bruga_varisai": "Bruga Sadhaka Varisai"}
LESSON_NO = {"sarali_varisai": 1, "jantai_varisai": 2, "dhattu_varisai": 3, "mel_sthayi_varisai": 4, "saptha_tala_alankaram": 6,
             "geetham": 8, "lakshana_geetham": 8, "swarajathi": 9, "nottuswaram": 10, "bruga_varisai": 11, "suladi_alankaram": None}

# composer evidence
COMPOSER = {
 "GEETHAM-03": ("COMPOSER-PURANDARA-DASA", "book_sahitya_mudra", "Sahityam contains the mudra 'Purandara Vitala' (PDF p.34; meaning on p.65)."),
 "GEETHAM-04": ("COMPOSER-PURANDARA-DASA", "book_sahitya_mudra", "Sahityam contains 'abhinava Purandara Vitalla' (PDF p.36)."),
 "GEETHAM-01": ("COMPOSER-PURANDARA-DASA", "established_knowledge", "Widely taught as one of Purandara Dasa's Malahari 'pillari' geethams; the book prints no composer. Requires external verification."),
 "GEETHAM-02": ("COMPOSER-PURANDARA-DASA", "established_knowledge", "Widely taught as one of Purandara Dasa's Malahari 'pillari' geethams; the book prints no composer. Requires external verification."),
 "SWARAJATHI-02": ("COMPOSER-CHINNIKRISHNA-DASAR", "book_sahitya_mudra", "Charanam-5 sahityam contains 'chinnikrishnu' (PDF p.54), read as the mudra of Chinnikrishna Dasar. Requires external confirmation."),
}
for n in range(1, 6):
    COMPOSER[f"NOTE-0{n}"] = ("COMPOSER-MUTHUSWAMI-DIKSHITAR", "book_sahitya_mudra", "Sahityam contains the 'Guruguha' mudra used by Muthuswami Dikshitar (PDF pp.56-59).")

def pp(pdf):
    a = [int(x) for x in str(pdf).split("-")]
    pages = list(range(a[0], a[-1] + 1))
    return pages, [p - 8 for p in pages if 9 <= p <= 79]

issues = {}
with open(f"{TX}/issues.tsv", encoding="utf-8") as f:
    for row in csv.DictReader(f, delimiter="\t"):
        issues.setdefault(row["piece"], []).append(row)

problems = []; index = []
os.makedirs(OUT, exist_ok=True)
for path in sorted(glob.glob(f"{TX}/*.txt")):
    for pc in read_tx(path):
        m = pc["meta"]; pid = pc["id"]; kind = m["kind"]; raga = m["raga"]; tala = m["tala"]
        smap = raga_sthana_map(raga)
        apt = int(m.get("aksharas_per_token", 1))
        expect = tala_aksharas(tala); angas = tala_angas(tala)
        pdf_pages, printed = pp(m["pdf"])
        sections = []; total_av = 0; slot_counts = set()
        for si, sec in enumerate(pc["sections"]):
            rows_out = []
            for ri, row in enumerate(sec["rows"]):
                avs_sw = [a.strip() for a in row["swara"].split("||") if a.strip()]
                avs_sa = [a.strip() for a in row["sahitya"].split("||") if a.strip()] if row["sahitya"] else [None] * len(avs_sw)
                if len(avs_sa) != len(avs_sw):
                    problems.append(dict(piece=pid, where=f"sec{si} row{ri}", problem="sahitya avartanam count differs from swara"))
                    avs_sa = (avs_sa + [None] * len(avs_sw))[:len(avs_sw)]
                for ai, (asw, asa) in enumerate(zip(avs_sw, avs_sa)):
                    segs_sw = [s.split() for s in asw.split("|")]
                    segs_sa = [s.split() for s in asa.split("|")] if asa else [None] * len(segs_sw)
                    segs = []; n_ak = 0
                    for gi, seg in enumerate(segs_sw):
                        sa_seg = segs_sa[gi] if gi < len(segs_sa) and segs_sa[gi] is not None else None
                        if sa_seg is not None and len(sa_seg) != len(seg):
                            problems.append(dict(piece=pid, where=f"sec{si} row{ri} av{ai} seg{gi}", problem=f"sahitya tokens {len(sa_seg)} vs swara tokens {len(seg)}"))
                        aks = []
                        for ti, tok in enumerate(seg):
                            slots, splits, inferred = parse_token(tok)
                            slot_counts.add(len(slots))
                            syl = sa_seg[ti] if sa_seg and ti < len(sa_seg) else None
                            sub = syl.split("_") if syl else None
                            sl_out = []
                            for k, (kd, letter, oc) in enumerate(slots):
                                d = dict(type=kd)
                                if kd == "swara": d.update(resolve(letter, oc, smap))
                                if sub and k < len(sub) and sub[k] != "-": d["syllable"] = sub[k]
                                sl_out.append(d)
                            ak = dict(notation=tok, display="".join(slot_display(*s) for s in slots), slots=sl_out)
                            if splits: ak["split_marks"] = splits
                            if inferred: ak["inferred"] = True
                            if syl: ak["sahitya"] = syl.replace("_", " ")
                            aks.append(ak)
                        n_ak += len(seg) * apt
                        anga = angas[gi] if len(segs_sw) == len(angas) else None
                        sd = dict(aksharas=aks)
                        if anga: sd["anga"] = {"L": "laghu", "D": "drutam", "U": "anudrutam"}[anga[0]]; sd["anga_aksharas"] = anga[1]
                        if anga and len(seg) * apt != anga[1]:
                            problems.append(dict(piece=pid, where=f"sec{si} row{ri} av{ai} seg{gi}", problem=f"segment has {len(seg)*apt} aksharas, anga expects {anga[1]}"))
                        segs.append(sd)
                    if n_ak != expect:
                        partial = (ai == len(avs_sw) - 1 and n_ak < expect)
                        problems.append(dict(piece=pid, where=f"sec{si} row{ri} av{ai}", problem=f"avartanam has {n_ak} aksharas, tala {tala} expects {expect}" + (" (partial avartanam at end)" if partial else "")))
                    total_av += 1
                    rows_out.append(dict(avartanam_index=total_av, notation_line=asw + " ||", display=unicode_line(asw) + " ||",
                                         sahitya_line=(asa + " ||").replace("_", " ") if asa else None, aksharas_total=n_ak, segments=segs))
            s = dict(section_index=si + 1, name=sec.get("name"), avartanams=rows_out)
            if sec.get("return_to"): s["return_to_printed"] = sec["return_to"]
            if sec.get("nadai"): s["nadai_slots_per_akshara"] = int(sec["nadai"])
            sections.append(s)
        kind_dir = KIND_DIR[kind]
        cid = "COMP-" + pid
        r = RAGAS_BOOK[raga]
        rec = dict(
            id=cid, piece_code=pid, kind=kind, kind_label=KIND_LABEL[kind], title=m.get("title") or f"{KIND_LABEL[kind]} {pid.split('-')[-1]}",
            raga_id="RAGA-" + raga.replace("_", "-"), tala_id="TALA-" + tala.replace("_", "-"),
            tala_alternative_id=("TALA-" + m["tala_alt"].replace("_", "-")) if m.get("tala_alt") else None,
            aksharas_per_avartanam=expect, aksharas_per_token=apt,
            slots_per_akshara=int(m["nadai"]) if m.get("nadai") else (sorted(slot_counts)[0] if len(slot_counts) == 1 else None),
            book_lesson=LESSON_NO[kind], language_of_sahitya=None,
            sections=sections, end_instruction_printed=pc.get("end_note"),
            notation_conventions="Token = one akshara as printed. Display uses combining dot above (U+0307) for tara sthayi and dot below (U+0323) for mandra sthayi; ',' = karvai (one slot); '-' = the book's split mark (not a slot). Each swara slot carries the book label (1/2 scheme) and the modern 16-name label resolved from the raga.",
            transcription=dict(method="manual transcription from page images of the scanned book (100-130 dpi), one reading pass; Adobe OCR not used for notation",
                               human_proofread=False),
            source_references=[dict(source_id="SRC-BOOK-001", source_type="uploaded_book", pdf_pages=pdf_pages, printed_pages=printed, locator=f"Lesson {LESSON_NO[kind]}" if LESSON_NO[kind] else "35 Alankaras",
                                    verification_status="partially_verified", evidence="book_page")],
            verification_status="partially_verified",
            review_items=[dict(location=i["location"], printed=i["printed"], note=i["note"], proposed_reading=i["proposed"], status="requires_review") for i in issues.get(pid, [])],
        )
        if pid in COMPOSER:
            c = COMPOSER[pid]
            rec["composer"] = dict(composer_id=c[0], evidence=c[1], note=c[2], verification_status="partially_verified" if c[1] == "book_sahitya_mudra" else "requires_review")
        else:
            rec["composer"] = dict(composer_id=None, evidence="none", note="The book prints no composer; attribution not established in this dataset.", verification_status="unverified") if kind in ("geetham", "lakshana_geetham", "swarajathi") else None
        if kind in ("geetham", "lakshana_geetham", "swarajathi", "nottuswaram"):
            rec["language_of_sahitya"] = {"GEETHAM-05": "Telugu (per book note, PDF p.69)"}.get(pid, "requires_review")
        os.makedirs(f"{OUT}/{kind_dir}", exist_ok=True)
        json.dump(rec, open(f"{OUT}/{kind_dir}/{cid}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        index.append(dict(id=cid, kind=kind, title=rec["title"], raga_id=rec["raga_id"], tala_id=rec["tala_id"], file=f"compositions/{kind_dir}/{cid}.json",
                          pdf_pages=pdf_pages, avartanams=total_av, review_items=len(rec["review_items"])))
json.dump(dict(count=len(index), compositions=index), open(f"{OUT}/index.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(problems, open("/home/claude/work/comp_problems.json", "w"), indent=1)
print(len(index), "pieces;", len(problems), "structural flags")
for p in problems: print(p)
