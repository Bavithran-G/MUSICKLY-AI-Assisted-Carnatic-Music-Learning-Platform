import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from lib_music import *
from content_concepts import C

ROOT = sys.argv[1]
TODAY = "2026-12-21"
def W(rel, obj):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def bref(pages, loc, status="partially_verified"):
    pages = pages if isinstance(pages, list) else [pages]
    if len(pages) == 2 and pages[1] > pages[0] + 1 and loc and "pp." not in loc and False: pass
    return dict(source_id="SRC-BOOK-001", source_type="uploaded_book", pdf_pages=pages,
                printed_pages=[p - 8 for p in pages if 9 <= p <= 79], locator=loc, verification_status=status, evidence="book_page")
def ekref(note=""):
    return dict(source_id="SRC-EK-001", source_type="established_knowledge", locator=note or None, verification_status="requires_review", evidence="established_knowledge")
def dref(note):
    return dict(source_id="SRC-DERIVED-001", source_type="derived_computation", locator=note, verification_status="partially_verified", evidence="computed")
def conv(r):
    if r[0] == "B": return bref(r[1], r[2])
    if r[0] == "EK": return ekref(r[1])
    if r[0] == "D": return dref(r[1])
def status_of(refs, explicit=None):
    if explicit: return explicit
    kinds = {r["evidence"] for r in refs}
    if kinds == {"established_knowledge"}: return "requires_review"
    return "partially_verified"

# ---------------- sources ----------------
sources = [
 dict(source_id="SRC-BOOK-001", source_type="uploaded_book", title="Gānāmrutha Bōdhini (Sangeetha Bāla Pādam)", author="A. S. Panchapakesa Iyer",
      publisher="Gānāmrutha Prachuram, Chennai", edition="August 2015 (foreword dated 1953)", file="english_book.pdf", pages=80,
      page_numbering="Printed page = PDF page - 8 for PDF pp.9-79 (PDF p.9 = printed p.1, p.79 = printed p.71); PDF pp.1-8 and p.80 are unnumbered",
      role="primary, authoritative", usage_permission="Permission to use the book's content, tables and notation confirmed by the dataset owner on 2026-12-21 (not independently verified by the build).",
      quality="Image-only scan; no text layer. All notation transcribed manually from page images."),
 dict(source_id="SRC-BOOK-001-OCR", source_type="ocr_text", title="Adobe OCR of SRC-BOOK-001", file="english_book-ocr.docx", role="supplementary (prose only)",
      quality="Unusable for notation: drops all octave dots, misreads tala subscripts, drops table rows and headings. Used only for searchable prose after cross-checking with the scan (front matter, geetham meanings, PDF p.69 note)."),
 dict(source_id="SRC-PPT-001", source_type="uploaded_ppt", title="HackSprint.pptx (Music Buddy pitch deck)", file="HackSprint.pptx", slides=6, role="product context only; no musical content",
      quality="Contains unsourced statistics; not cited for any musical fact."),
 dict(source_id="SRC-DOC-001", source_type="uploaded_report", title="HACKSPRINT Phase 1 Ideathon Report, Team 15 (Music Buddy)", file="HACKSPRINT_Phase1_Ideathon_Report.pdf", pages=12,
      role="product context only (stack: Flask, Librosa, compIAM)", quality="No musical content."),
 dict(source_id="SRC-EK-001", source_type="established_knowledge", title="Established Carnatic music knowledge supplied by the dataset author (language model)",
      role="fills topics absent from the book", quality="Not a citation. Every item from this source is marked requires_review until checked against an authoritative external reference (e.g. university syllabus, P. Sambamoorthy's South Indian Music, Music Academy publications)."),
 dict(source_id="SRC-DERIVED-001", source_type="derived_computation", title="Values computed by the dataset build scripts",
      role="melakarta swaras (6x6x2 rule), tala akshara totals, swara-label mapping, notation validation", quality="Deterministic; inputs documented in tools/ and verification/."),
 dict(source_id="SRC-PED-001", source_type="pedagogical_design", title="Pedagogical design by the dataset authors",
      role="lesson sequencing, practice instructions, common mistakes, assessments", quality="Teaching advice, not musical fact; marked as such."),
]
W("sources/sources.json", dict(access_date=TODAY, sources=sources))

# ---------------- book page map ----------------
pm = []
def P(a, b, sec, content, lesson=None):
    for p in range(a, b + 1):
        pm.append(dict(pdf_page=p, printed_page=(p - 8 if 9 <= p <= 79 else None), section=sec, lesson=lesson, content=content))
P(1, 1, "Front matter", "Title page"); P(2, 2, "Front matter", "Copyright notice (August 2015) and printer")
P(3, 3, "Front matter", "Foreword, T. L. Venkatarama Iyer, 13 Dec 1953"); P(4, 4, "Front matter", "Appreciation, P. Sambamoorthy, University of Madras, 17 Dec 1953")
P(5, 5, "Front matter", "Appreciation, N. Natesan, Rasika Ranjani Sabha, 15 Dec 1953"); P(6, 6, "Front matter", "Appreciation, Alathur V. Venkatesa Iyer, 7 Dec 1952")
P(7, 7, "Front matter", "Preface by the author"); P(8, 8, "Melakartha Rāgās", "Names of the 72 melakartas")
P(9, 11, "Lesson 1", "Swarāvali (Sarali) Varisai 1-14", 1); P(12, 12, "Lesson 1 / Lesson 2", "Sarali in three kālas; Jantai 1-2", 1)
P(13, 16, "Lesson 2", "Jantai Varisai 3-9; Jantai in three kālas", 2); P(17, 18, "Lesson 3", "Dhāttu Varisai 1-2", 3)
P(19, 20, "Lesson 4", "Upper Sthāyi Varisai 1-5", 4); P(21, 21, "Lesson 5", "Six angas; Saptha talas; jathis", 5)
P(22, 22, "Lesson 5 / Lesson 6", "Jathis (cont.), akshara example; Dhruva alankaram", 5); P(23, 27, "Lesson 6", "Saptha Tala Alankaras", 6)
P(28, 30, "Lesson 7", "Saptha swaras; Tamil and European names; 12 sthānas; 16 names; raga, ārōhanam, avarōhanam; diagram", 7)
P(31, 31, "Lesson 7 (cont.)", "Sthāyis; common symbols; comma durations; pronunciation key", 7)
P(32, 46, "Lesson 8", "Geethams 1-13", 8); P(47, 49, "Lesson 8", "Lakshana Geetham 'Sree Nātha Guruchē'", 8)
P(49, 55, "Lesson 9", "Swarajathis 1-3", 9); P(56, 59, "Lesson 10", "Notes (nottuswaram) 1-5", 10)
P(60, 63, "Lesson 11", "Bruga Sādhaka Varisai 1-5", 11); P(64, 68, "Meanings of Geethas", "Sahityam and English meaning of Geethams 1-13")
P(69, 69, "Note", "On the Lakshana Geetham's register; Telugu sahityam of 'Anālēkara'; acknowledgement"); P(70, 79, "35 Alankārās", "Alankaram in each of the 35 talas")
P(80, 80, "Carnatic Musical Instruments", "Drawings: Veena, Thambura, Harmonium, Flute, Nāgaswaram, Violin, Tavil, Mridangam")
W("sources/book_page_map.json", dict(source_id="SRC-BOOK-001", note="Verified by viewing every page image.", pages=pm))

# ---------------- swaras / notation ----------------
sth = []
for i, modern, book, names in STHANA:
    eu = ["C", "D-flat", "D", "E-flat", "E", "F", "F-sharp", "G", "A-flat", "A", "B-flat", "B"][i]
    sth.append(dict(sthana=i, semitones_above_sa=i, modern_labels=modern, book_label=book, names=names,
                    book_komal_teevra={"S": None, "P": None}.get(book, "komal" if book.endswith("1") else "teevra"),
                    european_equivalent_if_sa_is_C=eu, source_references=[bref([29], "Lesson 7 swara table, row %d" % (i + 1))],
                    verification_status="partially_verified"))
seven = [dict(letter=l, name=n, solfa=s, tamil_name_book=t, european_solfa_book=e, prakriti=l in "SP") for l, n, s, t, e in [
    ("S", "Shadjam", "Sa", "Kural", "Doh"), ("R", "Rishabham", "Ri", "Uzhai", "Ray"), ("G", "Gāndhāram", "Ga", "Kaikilai", "Me"),
    ("M", "Madhyamam", "Ma", "Thuttham", "Fa"), ("P", "Panchamam", "Pa", "Ili", "Soh"), ("D", "Dhaivatam", "Da", "Vilari", "Lah"),
    ("N", "Nishādam", "Ni", "Thāram", "Si or Te")]]
W("reference/swaras.json", dict(
    seven_swaras=seven, seven_swaras_source=[bref([28], "Lesson 7")],
    tamil_names_review_note="Book maps Ri = Uzhai, Ma = Thuttham. Other Tamil Isai sources map Ri = Thuttham, Ma = Uzhai. Requires expert decision (see verification/unresolved_items.json).",
    sthanas=sth,
    same_note_pairs=[["Chatusruti Rishabham", "Suddha Gāndhāram"], ["Sādhārana Gāndhāram", "Shatsruti Rishabham"], ["Chatusruti Dhaivatam", "Suddha Nishādam"], ["Kaisiki Nishādam", "Shatsruti Dhaivatam"]],
    same_note_rule="The two names of one position do not occur together in a raga (book PDF p.30).",
    label_mapping=dict(book_to_modern={"R1": "R1", "R2": "R2", "G1": "G2", "G2": "G3", "M1": "M1", "M2": "M2", "D1": "D1", "D2": "D2", "N1": "N2", "N2": "N3"},
                       explanation="The book numbers each vikriti swara 1 (komal) or 2 (teevra) by pitch. Modern 16-name notation numbers by name. Ga and Ni labels differ: book G1/G2 = modern G2/G3; book N1/N2 = modern N2/N3. R3, G1, D3, N1 (modern) are the alternate names of shared positions and do not appear in the book's raga headers."),
    european_caveat="European equivalents assume Sa = C and equal temperament; Carnatic Sa is movable and intonation/gamaka differ. Use only as an analogy.",
    source_references=[bref([28, 29, 30], "Lesson 7"), dref("label_mapping derived from the book's table and the standard 16-name scheme")],
    verification_status="partially_verified"))
W("reference/notation.json", dict(
    sthayis=[dict(name="Anumandra sthāyi", octave=-2, marking="two dots below", example="S̤"), dict(name="Mandra sthāyi", octave=-1, marking="one dot below", example="Ṣ"),
             dict(name="Madhya sthāyi", octave=0, marking="no dot", example="S"), dict(name="Thāra sthāyi", octave=1, marking="one dot above", example="Ṡ"),
             dict(name="Athi Thāra sthāyi", octave=2, marking="two dots above", example="S̈")],
    symbols=[dict(symbol=",", meaning="one extra akshara kāla"), dict(symbol=",, or ;", meaning="two extra akshara kālas"),
             dict(symbol="|", meaning="division between laghu and drutam (anga boundary)"), dict(symbol="||", meaning="end of the tala āvartanam"),
             dict(symbol="-", meaning="near swaras: splits a group of swaras; under sahityam: the syllable continues")],
    duration_examples=[dict(notation="S", aksharas=1), dict(notation="S ,", aksharas=2), dict(notation="S , ,", aksharas=3), dict(notation="S , , ,", aksharas=4)],
    rule="Swaras are written as capital letters; each takes one akshara kāla unless grouped (higher kāla) or extended by commas.",
    pronunciation_key_book=[dict(roman="ṣ (s with dot below)", sanskrit="स", tamil="ஸ"), dict(roman="ś", sanskrit="श", tamil="ச / ஶ"), dict(roman="ḍ", sanskrit="ड", tamil="ட"),
                            dict(roman="d with accent", sanskrit="द", tamil="த"), dict(roman="l", sanskrit="ल", tamil="ல"), dict(roman="ḷ", sanskrit="ळ", tamil="ள"),
                            dict(roman="n", sanskrit="न", tamil="ந or ன"), dict(roman="ṇ", sanskrit="ण", tamil="ண")],
    pronunciation_key_note="Read from the scan (PDF p.31) at full resolution; diacritic forms approximated. requires_review.",
    dataset_encoding=dict(ascii="S' = tāra, S. = mandra, ',' = karvai, '-' = split mark, '?' = unreadable slot", unicode="combining dot above U+0307 (tāra), dot below U+0323 (mandra)"),
    source_references=[bref([31], "Sthāyis; common symbols; NOTE; pronunciation")], verification_status="partially_verified"))

# ---------------- melakartas ----------------
mel = []
for n in range(1, 73):
    d = mela(n)
    d.update(id=f"MELA-{n:02d}", name_book=MELA_NAMES_BOOK[n - 1],
             swaras_book_scheme=[{"G2": "G1", "G3": "G2", "N2": "N1", "N3": "N2"}.get(x, x) if x not in ("G1", "R3", "N1", "D3") else x + "*" for x in d["swaras_modern"]],
             source_references=[bref([8], f"Melakartha Rāgās list, no. {n}"), dref("Swaras, chakra and vivadi status computed with the standard melakarta rule")],
             verification_status="partially_verified")
    mel.append(d)
W("reference/melakartas.json", dict(rule="Melas 1-36 use M1, 37-72 use M2. Within each half, index i = (n-1) mod 36: Ri-Ga pair = [(R1,G1),(R1,G2),(R1,G3),(R2,G2),(R2,G3),(R3,G3)][i div 6], Da-Ni pair = [(D1,N1),(D1,N2),(D1,N3),(D2,N2),(D2,N3),(D3,N3)][i mod 6]. Chakra = ceil(n/6).",
     book_scheme_note="swaras_book_scheme converts to the book's 1/2 labels; a '*' marks a position the book names only by its other name (e.g. modern G1 = book R2 position).",
     melakartas=mel))

# ---------------- ragas ----------------
RAGA_EXTRA = {
 "MAYAMALAVAGOWLA": dict(type="melakarta", notes="Used for all first lessons (varisai, alankaram) in the book.", used_in=["varisai", "alankaras", "bruga"]),
 "MALAHARI": dict(type="janya", varjya="audava-shādava (5 swaras ascending, 6 descending)", notes="First geetham raga; morning raga by tradition (EK)."),
 "SUDDHA_SAVERI": dict(type="janya", varjya="audava (5 swaras both ways)"),
 "MOHANA": dict(type="janya", varjya="audava (5 swaras both ways)", classification_variation="Assigned to mela 28 in the book; some texts assign it to other melas because it omits Ma and Ni."),
 "KALYANI": dict(type="melakarta", notes="The book uses the popular name Kalyāni for mela 65 (listed as Mēchakalyāni on PDF p.8)."),
 "SAVERI": dict(type="janya", varjya="audava-shādava", notes="Allied to Malahari in ārōhanam."),
 "KAMBOJI": dict(type="janya", varjya="shādava-sampoorna", notes="Uses N1 (book) = Kaisiki Nishādam in descent; practice also uses Kākali Ni as an anya swara (EK).", anya_swara_note="requires_review"),
 "ARABHI": dict(type="janya", varjya="audava-sampoorna"),
 "ANANDA_BHAIRAVI": dict(type="janya", varjya="vakra (ārōhanam), bhāshānga in practice", notes="Practice adds Chatusruti D2 in some phrases and outside swaras (EK); book prints only the scale.", anya_swara_note="requires_review"),
 "SHREE": dict(type="janya", varjya="audava ārōhanam, vakra avarōhanam", avarohanam_variation="Book: Ṡ N P M R G R S. Some sources include Dha: Ṡ N P D N P M R G R S."),
 "BHAIRAVI": dict(type="janya", notes="Uses D2 in ārōhanam and D1 in avarōhanam (book header); notation letter D is ambiguous without context."),
 "HARI_KEDARAGOWLA": dict(type="janya", varjya="audava-sampoorna"),
 "BILAHARI": dict(type="janya", varjya="audava-sampoorna", notes="Practice also uses Kaisiki Ni as an anya swara (EK).", anya_swara_note="requires_review"),
 "KAMAS": dict(type="janya", varjya="vakra ārōhanam", notes="Practice uses Kākali Ni as an anya swara in some phrases (EK).", anya_swara_note="requires_review"),
 "SANKARABHARANAM": dict(type="melakarta", notes="Book calls it Sankarābharanam; listed as Dheerasankarābaranam (mela 29) on PDF p.8."),
}
ragas = []
for k, r in RAGAS_BOOK.items():
    ex = RAGA_EXTRA.get(k, {})
    refs = [bref(r["pdf"], "Raga header (ārōhanam/avarōhanam)" if r.get("aro_printed", True) else "Mela number in lesson header")]
    if any(("EK" in str(v)) for v in ex.values()) or ex.get("classification_variation") or ex.get("avarohanam_variation"):
        refs.append(ekref("Raga practice notes and variants"))
    ragas.append(dict(id="RAGA-" + k.replace("_", "-"), name=r["name"], type=ex.get("type"),
        parent_mela_id=f"MELA-{r['mela']:02d}", parent_mela_number=r["mela"], parent_mela_name_book=MELA_NAMES_BOOK[r["mela"] - 1],
        arohanam=dict(book=r["aro"], modern=book_seq_to_modern(r["aro"]), display_book=display_seq(r["aro"]), display_modern=display_seq(book_seq_to_modern(r["aro"]))),
        avarohanam=dict(book=r["ava"], modern=book_seq_to_modern(r["ava"]), display_book=display_seq(r["ava"]), display_modern=display_seq(book_seq_to_modern(r["ava"]))),
        arohanam_printed_in_book=r.get("aro_printed", True),
        swara_letters_to_sthanas=raga_sthana_map(k), varjya=ex.get("varjya"), notes=" ".join(x for x in [r.get("note"), ex.get("notes")] if x) or None,
        variations=[v for v in [ex.get("classification_variation"), ex.get("avarohanam_variation")] if v],
        source_references=refs, verification_status="partially_verified"))
W("reference/ragas.json", dict(encoding="'^' marks tāra sthāyi. 'book' uses the book's 1/2 labels; 'modern' uses the 16-name labels.", ragas=ragas))

# ---------------- talas ----------------
talas = [dict(id="TALA-ADI", name="Ādi", sapta_tala="TRIPUTA", jathi="CHATHURASRA", angas=[dict(anga="laghu", aksharas=4), dict(anga="drutam", aksharas=2), dict(anga="drutam", aksharas=2)],
              aksharas=8, formula="1₄ 0₂ 0₂", same_as="TALA-TRIPUTA-CHATHURASRA",
              kriya="Beat, count little, ring, middle finger | beat, wave | beat, wave",
              source_references=[bref([9], "Lesson 1 header"), bref([40, 42], "Geetham 9/11: 'Chathurasra Jathi Triputa Thalam or Adi Thalam'"), ekref("Kriya (hand action) details")], verification_status="partially_verified")]
for t in SAPTA:
    for j, n in JATHI.items():
        tid = f"{t}_{j}"; angs = tala_angas(tid)
        name35 = NAMES35[t][list(JATHI).index(j)]
        talas.append(dict(id="TALA-" + tid.replace("_", "-"), name=f"{JATHI_NAME[j]} jathi {SAPTA_NAME[t]}", sapta_tala=t, jathi=j, name_35=name35,
                          angas=[dict(anga={"L": "laghu", "D": "drutam", "U": "anudrutam"}[a], aksharas=x) for a, x in angs], aksharas=sum(x for _, x in angs),
                          formula=" + ".join(f"{'1' if a=='L' else '0' if a=='D' else 'U'}{''.join('₀₁₂₃₄₅₆₇₈₉'[int(ch)] for ch in str(x))}" for a, x in angs) + f" = {sum(x for _, x in angs)}",
                          default_jathi=(t in ("DHRUVA", "MATYA", "RUPAKA", "TRIPUTA", "EKA") and j == "CHATHURASRA") or (t == "JHAMPA" and j == "MISRA") or (t == "ATA" and j == "KHANDA"),
                          source_references=[bref([21, 22], "Saptha talas and jathis"), bref([70, 79], f"35 Alankaras: {name35 or 'unnamed'}")] + ([dref("akshara total computed from angas")]),
                          verification_status="partially_verified"))
W("reference/talas.json", dict(
    angas=[dict(name="Anudrutam", symbol="◡", aksharas=1, kriya="one beat"), dict(name="Drutam", symbol="O", aksharas=2, kriya="beat and wave"),
           dict(name="Laghu", symbol="|", aksharas="3/4/5/7/9 by jathi", kriya="beat and finger counts starting from the little finger"),
           dict(name="Guru", symbol="8", aksharas=8), dict(name="Plutham", symbol="8 with a mark", aksharas=12), dict(name="Kāka Pādham", symbol="+", aksharas=16)],
    angas_source=[bref([21], "Lesson 5")],
    jathis=[dict(name=JATHI_NAME[j], key=j, laghu_aksharas=n) for j, n in JATHI.items()],
    sapta_talas=[dict(key=t, name=SAPTA_NAME[t], anga_pattern=SAPTA[t].replace("L", "1").replace("D", "0").replace("U", "◡")) for t in SAPTA],
    default_jathi_note="The book uses Chatusra for Dhruva, Matya, Rupaka, Triputa (Adi) and Eka, Misra for Jhampa and Khanda for Ata in its Saptha Tala Alankaras (Lesson 6), matching common practice.",
    book_rupaka_note="The book's Rūpaka is drutam + laghu (0 1) = 6 aksharas. Many modern concert notations count Rūpaka as 3 beats of 2 (or laghu first); this dataset follows the book.",
    talas=talas, source_references=[bref([21, 22], "Lesson 5"), bref([70, 79], "35 Alankaras")], verification_status="partially_verified"))

# ---------------- concepts ----------------
concepts = []
for x in C:
    refs = [conv(r) for r in x["refs"]]
    concepts.append(dict(concept_id=x["cid"], term=x["term"], aliases=x["aliases"], level=x["level"], definition=x["definition"],
                         detailed_explanation=x["explanation"] or None, examples=x["examples"], related_concept_ids=x["related"],
                         variation_note=x["variation"], source_references=refs, verification_status=status_of(refs, x["status"])))
W("reference/concepts.json", dict(count=len(concepts), concepts=concepts))

# ---------------- composers ----------------
W("reference/composers.json", dict(composers=[
 dict(id="COMPOSER-PURANDARA-DASA", name="Purandara Dāsa", period="c. 1484-1564 (traditional dates)", language="Kannada",
      role="Often called the 'Pitāmaha' (grandfather) of Carnatic music; credited with organising the elementary lesson sequence and the Malahari geethams.",
      mudra="Purandara Vittala", in_book=["COMP-GEETHAM-03", "COMP-GEETHAM-04"], evidence="Mudra appears in book sahityam (PDF pp.34, 36); biography from established knowledge.",
      source_references=[bref([34, 36], "Mudra in sahityam"), ekref("Dates and role")], verification_status="requires_review"),
 dict(id="COMPOSER-MUTHUSWAMI-DIKSHITAR", name="Muthuswāmi Dīkshitar", period="1775-1835", language="Sanskrit",
      role="One of the Trinity of Carnatic music; composed the nottuswarams (notes) and many kritis.", mudra="Guruguha", in_book=["COMP-NOTE-01", "COMP-NOTE-02", "COMP-NOTE-03", "COMP-NOTE-04", "COMP-NOTE-05"],
      evidence="'Guruguha' appears in every Note's sahityam (PDF pp.56-59).", source_references=[bref([56, 59], "Mudra in sahityam"), ekref("Dates and role")], verification_status="requires_review"),
 dict(id="COMPOSER-CHINNIKRISHNA-DASAR", name="Chinnikrishna Dāsar", period="requires_review", language="Telugu (sahityam of the Kāmās swarajathi)",
      role="Composer associated with the Kāmās swarajathi 'Sāmbasivāyanavē'.", mudra="Chinnikrishna", in_book=["COMP-SWARAJATHI-02"],
      evidence="'chinnikrishnu' appears in Charanam-5 sahityam (PDF p.54).", source_references=[bref([54], "Mudra in sahityam"), ekref("Attribution")], verification_status="requires_review"),
 dict(id="COMPOSER-TYAGARAJA", name="Tyāgarāja", period="1767-1847", language="Telugu", role="One of the Trinity; the book opens 'Sadguru Sri Thyāgarāja Swāmi Thunai' (PDF p.9).", mudra="Tyāgarāja",
      in_book=[], evidence="Invocation only.", source_references=[bref([9], "Invocation line"), ekref("Dates and role")], verification_status="requires_review"),
 dict(id="COMPOSER-SYAMA-SASTRI", name="Syāma Sāstri", period="1762-1827", language="Telugu", role="One of the Trinity; known for swarajathis and kritis.", mudra="Syāmakrishna",
      in_book=[], evidence="Not in the book.", source_references=[ekref("Dates and role")], verification_status="requires_review"),
 dict(id="AUTHOR-PANCHAPAKESA-IYER", name="A. S. Panchapakesa Iyer", period="20th century", language="English (book)", role="Author of Gānāmrutha Bōdhini; former principal of Rasika Ranjani Sabha Music School, Bharatiya Music College (Mumbai) and Sivan Arts Academy.",
      mudra=None, in_book=[], evidence="Title page and foreword.", source_references=[bref([1, 3, 7], "Title page; foreword; preface")], verification_status="partially_verified"),
]))

# ---------------- instruments ----------------
W("reference/instruments.json", dict(instruments=[dict(id="INST-" + n.upper(), name=n, family=f, role=r) for n, f, r in [
    ("Veena", "plucked string", "melodic solo and accompaniment"), ("Thambura", "plucked string drone", "drone / shruti reference"),
    ("Harmonium", "free-reed keyboard", "melodic (rare in Carnatic concerts; used in teaching)"), ("Flute", "wind", "melodic solo"),
    ("Nāgaswaram", "double-reed wind", "melodic; temple and festival music"), ("Violin", "bowed string", "melodic accompaniment and solo"),
    ("Tavil", "barrel drum", "percussion with nāgaswaram"), ("Mridangam", "double-headed barrel drum", "main percussion")]],
    note="Names and drawings from the book; families and roles from established knowledge.",
    source_references=[bref([80], "Carnatic Musical Instruments"), ekref("Families and roles")], verification_status="partially_verified"))
print("reference built:", len(concepts), "concepts,", len(talas), "talas,", len(ragas), "ragas")
