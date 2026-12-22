"""Core music data + notation parser for the MUSICKLY Carnatic dataset build."""
import re, json, unicodedata

# ---------- swara sthanas (12 positions, Sa = 0) ----------
STHANA = [
    # idx, modern labels (16-name system), book label (Ganamrutha Bodhini 1/2 scheme), names
    (0,  ["S"],        "S",  ["Shadjam"]),
    (1,  ["R1"],       "R1", ["Suddha Rishabham"]),
    (2,  ["R2", "G1"], "R2", ["Chatusruti Rishabham", "Suddha Gandharam"]),
    (3,  ["G2", "R3"], "G1", ["Sadharana Gandharam", "Shatsruti Rishabham"]),
    (4,  ["G3"],       "G2", ["Antara Gandharam"]),
    (5,  ["M1"],       "M1", ["Suddha Madhyamam"]),
    (6,  ["M2"],       "M2", ["Prati Madhyamam"]),
    (7,  ["P"],        "P",  ["Panchamam"]),
    (8,  ["D1"],       "D1", ["Suddha Dhaivatam"]),
    (9,  ["D2", "N1"], "D2", ["Chatusruti Dhaivatam", "Suddha Nishadam"]),
    (10, ["N2", "D3"], "N1", ["Kaisiki Nishadam", "Shatsruti Dhaivatam"]),
    (11, ["N3"],       "N2", ["Kakali Nishadam"]),
]
# book label -> sthana (book p.29 table)
BOOK_TO_STHANA = {"S": 0, "R1": 1, "R2": 2, "G1": 3, "G2": 4, "M1": 5, "M2": 6, "P": 7,
                  "D1": 8, "D2": 9, "N1": 10, "N2": 11}
# modern label -> sthana
MODERN_TO_STHANA = {"S": 0, "R1": 1, "R2": 2, "R3": 3, "G1": 2, "G2": 3, "G3": 4, "M1": 5, "M2": 6,
                    "P": 7, "D1": 8, "D2": 9, "D3": 10, "N1": 9, "N2": 10, "N3": 11}

def modern_label(letter, sthana):
    """Modern label for a swara letter at a sthana (letter decides R/G and D/N reading)."""
    table = {("R", 1): "R1", ("R", 2): "R2", ("R", 3): "R3", ("G", 2): "G1", ("G", 3): "G2", ("G", 4): "G3",
             ("M", 5): "M1", ("M", 6): "M2", ("D", 8): "D1", ("D", 9): "D2", ("D", 10): "D3",
             ("N", 9): "N1", ("N", 10): "N2", ("N", 11): "N3", ("S", 0): "S", ("P", 7): "P"}
    return table[(letter, sthana)]

def book_label(letter, sthana):
    table = {("R", 1): "R1", ("R", 2): "R2", ("G", 3): "G1", ("G", 4): "G2", ("M", 5): "M1", ("M", 6): "M2",
             ("D", 8): "D1", ("D", 9): "D2", ("N", 10): "N1", ("N", 11): "N2", ("S", 0): "S", ("P", 7): "P",
             ("R", 3): "G1*", ("G", 2): "R2*", ("D", 10): "N1*", ("N", 9): "D2*"}
    return table[(letter, sthana)]

# ---------- ragas as printed in the book (book labels) ----------
# Each: arohanam / avarohanam in the book's notation; '^' marks tara sthayi Sa.
RAGAS_BOOK = {
 "MAYAMALAVAGOWLA": dict(name="Māyāmālavagowla", mela=15, janaka=True, aro="S R1 G2 M1 P D1 N2 S^", ava="S^ N2 D1 P M1 G2 R1 S",
                         pdf=[9, 8], aro_printed=False, note="Book gives only 'Mēlam 15' (PDF p.9); scale taken from the book's melakarta list (p.8) and the mela's standard swaras."),
 "MALAHARI": dict(name="Malahari", mela=15, aro="S R1 M1 P D1 S^", ava="S^ D1 P M1 G2 R1 S", pdf=[32]),
 "SUDDHA_SAVERI": dict(name="Suddha Sāvēri", mela=29, aro="S R2 M1 P D2 S^", ava="S^ D2 P M1 R2 S", pdf=[36],
                       note="Avarohanam first symbol printed unclearly (reads like Ṙ); recorded as Ṡ. See unresolved items."),
 "MOHANA": dict(name="Mōhana", mela=28, aro="S R2 G2 P D2 S^", ava="S^ D2 P G2 R2 S", pdf=[37]),
 "KALYANI": dict(name="Kalyāni", mela=65, janaka=True, aro="S R2 G2 M2 P D2 N2 S^", ava="S^ N2 D2 P M2 G2 R2 S", pdf=[38]),
 "SAVERI": dict(name="Sāvēri", mela=15, aro="S R1 M1 P D1 S^", ava="S^ N2 D1 P M1 G2 R1 S", pdf=[39]),
 "KAMBOJI": dict(name="Kāmbōji", mela=28, aro="S R2 G2 M1 P D2 S^", ava="S^ N1 D2 P M1 G2 R2 S", pdf=[40]),
 "ARABHI": dict(name="Ārabhi", mela=29, aro="S R2 M1 P D2 S^", ava="S^ N2 D2 P M1 G2 R2 S", pdf=[41]),
 "ANANDA_BHAIRAVI": dict(name="Ānanda Bhairavi", mela=20, aro="S G1 R2 G1 M1 P D2 P S^", ava="S^ N1 D2 P M1 G1 R2 S", pdf=[42, 54]),
 "SHREE": dict(name="Shree", mela=22, aro="S R2 M1 P N1 S^", ava="S^ N1 P M1 R2 G1 R2 S", pdf=[44]),
 "BHAIRAVI": dict(name="Bhairavi", mela=20, aro="S G1 R2 G1 M1 P D2 N1 S^", ava="S^ N1 D1 P M1 G1 R2 S", pdf=[46]),
 "HARI_KEDARAGOWLA": dict(name="Hari Kēdāragowla", mela=28, aro="S R2 M1 P N1 S^", ava="S^ N1 D2 P M1 G2 R2 S", pdf=[47]),
 "BILAHARI": dict(name="Bilahari", mela=29, aro="S R2 G2 P D2 S^", ava="S^ N2 D2 P M1 G2 R2 S", pdf=[49]),
 "KAMAS": dict(name="Kāmās", mela=28, aro="S M1 G2 M1 P D2 N1 S^", ava="S^ N1 D2 P M1 G2 R2 S", pdf=[51]),
 "SANKARABHARANAM": dict(name="Sankarābharanam (Dheerasankarābharanam)", mela=29, janaka=True, aro="S R2 G2 M1 P D2 N2 S^", ava="S^ N2 D2 P M1 G2 R2 S", pdf=[56]),
}

def raga_sthana_map(raga_key):
    """letter -> sorted list of sthanas used by the raga (from book aro/ava)."""
    r = RAGAS_BOOK[raga_key]
    m = {}
    for lab in (r["aro"] + " " + r["ava"]).replace("^", "").split():
        st = BOOK_TO_STHANA[lab]
        m.setdefault(lab[0], set()).add(st)
    return {k: sorted(v) for k, v in m.items()}

def book_seq_to_modern(seq):
    out = []
    for lab in seq.split():
        tara = lab.endswith("^"); b = lab.rstrip("^")
        st = BOOK_TO_STHANA[b]
        out.append(modern_label(b[0], st) + ("^" if tara else ""))
    return " ".join(out)

def display_seq(seq):
    """S^ -> Ṡ for display."""
    return " ".join(DOT_ABOVE(t[:-1]) if t.endswith("^") else t for t in seq.split())

DOT_ABOVE = lambda s: s[0] + "\u0307" + s[1:]
DOT_BELOW = lambda s: s[0] + "\u0323" + s[1:]

# ---------- melakarta computation ----------
MELA_NAMES_BOOK = ["Kanakāngi","Rathnāngi","Gānamoorthy","Vanaspathy","Mānavathy","Thānaroopy","Sēnāvathy","Hanumathōdi","Dhēnuka","Nātakapriya","Kōkilapriya","Roopavathy","Gāyakapriya","Vagulābharanam","Māyāmālavagoula","Chakravākam","Sooryakāntham","Hātakāmbari","Jhankāradhwani","Natabhairavi","Keeravāni","Kharaharapriya","Gowrimanōhari","Varunapriya","Māraranjani","Chārukēsi","Sarasāngi","Harikāmbōji","Dheerasankarābaranam","Nāgānandini","Yāgapriya","Rāgavardhani","Gāngēyabhooshani","Vāgadeeswari","Soolini","Chalanātai",
 "Sālakam","Jalārnavam","Jālavarāli","Navaneetham","Pāvani","Raghupriya","Gavāmbōdhi","Bhavapriya","Subhapanthuvarāli","Shadvithamārgini","Suvarnāngi","Divyamani","Davalāmbari","Nāmanārāyani","Kāmavardhani","Rāmapriya","Gamanāsrama","Viswambari","Syāmalāngi","Shanmukapriya","Simhēndramadhyamam","Hēmavathy","Dharmavathy","Neethimathy","Kanthāmany","Rishabhapriya","Lathāngi","Vāchaspathy","Mēchakalyāni","Chithrāmbari","Sucharithram","Jōthiswaroopini","Dhāthuvardhani","Nāsikābhooshani","Kōsalam","Rasikapriya"]
CHAKRAS = ["Indu","Nētra","Agni","Vēda","Bāna","Rutu","Rishi","Vasu","Brahma","Disi","Rudra","Āditya"]
RG = [("R1","G1"),("R1","G2"),("R1","G3"),("R2","G2"),("R2","G3"),("R3","G3")]
DN = [("D1","N1"),("D1","N2"),("D1","N3"),("D2","N2"),("D2","N3"),("D3","N3")]

def mela(n):
    i = (n - 1) % 36
    rg = RG[i // 6]; dn = DN[i % 6]
    m = "M1" if n <= 36 else "M2"
    modern = ["S", rg[0], rg[1], m, "P", dn[0], dn[1]]
    sth = [MODERN_TO_STHANA[x] for x in modern]
    vivadi = rg in [("R1","G1"),("R3","G3")] or dn in [("D1","N1"),("D3","N3")]
    return dict(number=n, chakra_number=(n - 1) // 6 + 1, chakra=CHAKRAS[(n - 1) // 6],
                madhyamam="suddha" if n <= 36 else "prati", swaras_modern=modern, sthanas=sth, vivadi=vivadi)

# ---------- talas ----------
JATHI = {"TISRA": 3, "CHATHURASRA": 4, "KHANDA": 5, "MISRA": 7, "SANKEERNA": 9}
JATHI_NAME = {"TISRA": "Tisra", "CHATHURASRA": "Chatusra", "KHANDA": "Khanda", "MISRA": "Misra", "SANKEERNA": "Sankeerna"}
SAPTA = {"DHRUVA": "L D L L", "MATYA": "L D L", "RUPAKA": "D L", "JHAMPA": "L U D", "TRIPUTA": "L D D", "ATA": "L L D D", "EKA": "L"}
SAPTA_NAME = {"DHRUVA": "Dhruva", "MATYA": "Matya", "RUPAKA": "Rūpaka", "JHAMPA": "Jhampa", "TRIPUTA": "Triputa", "ATA": "Ata", "EKA": "Eka"}
# 35 tala names exactly as printed in the book (PDF pp.70-79)
NAMES35 = {"DHRUVA": ["Mani","Sama","Pramāna","Poorna","Bhuvana"], "MATYA": ["Sara","Sama","Udaya","Udheena","Rava"],
           "RUPAKA": ["Chakra","Paththi","Raja","Kula","Bindu"], "JHAMPA": ["Kadamba","Makara","Chana","Sura","Kara"],
           "TRIPUTA": ["Sanka","Adi","Dushkara","Leela","Boga"], "ATA": ["Guptha","Lēka","Vithala","Loya","Dheera"],
           "EKA": [None, "Māna", "Ratha", "Raga", "Vasu"]}
ANGA_LEN = {"D": 2, "U": 1}

def tala_angas(tala_id):
    if tala_id == "ADI":
        return [("L", 4), ("D", 2), ("D", 2)]
    t, j = tala_id.split("_")
    out = []
    for a in SAPTA[t].split():
        out.append((a, JATHI[j] if a == "L" else ANGA_LEN[a]))
    return out

def tala_aksharas(tala_id):
    return sum(n for _, n in tala_angas(tala_id))

# ---------- notation parsing ----------
SW = re.compile(r"([SRGMPDN])(['.]?)|(,)|(-)|(\?)")

def parse_token(tok):
    """Parse one akshara token like S',RS or ,-M into slots."""
    inferred = tok.endswith("?") and len(tok) > 1
    t = tok[:-1] if inferred else tok
    slots = []; split_marks = 0; i = 0
    while i < len(t):
        c = t[i]
        if c in "SRGMPDN":
            oct_ = 0
            if i + 1 < len(t) and t[i + 1] == "'": oct_ = 1; i += 1
            elif i + 1 < len(t) and t[i + 1] == ".": oct_ = -1; i += 1
            slots.append(("swara", c, oct_))
        elif c == ",": slots.append(("karvai", None, None))
        elif c == "-": split_marks += 1
        elif c == "?": slots.append(("unreadable", None, None))
        else: raise ValueError(f"bad char {c!r} in token {tok!r}")
        i += 1
    return slots, split_marks, inferred

def slot_display(kind, letter, oct_):
    if kind == "karvai": return ","
    if kind == "unreadable": return "?"
    return DOT_ABOVE(letter) if oct_ == 1 else DOT_BELOW(letter) if oct_ == -1 else letter

def resolve(letter, oct_, smap):
    c = smap.get(letter, [])
    if letter in "SP":
        st = 0 if letter == "S" else 7
        return dict(swara=letter, octave=oct_, sthana=st, modern=letter, book=letter, in_raga=True)
    if len(c) == 1:
        st = c[0]
        return dict(swara=letter, octave=oct_, sthana=st, modern=modern_label(letter, st), book=book_label(letter, st), in_raga=True)
    if len(c) > 1:
        return dict(swara=letter, octave=oct_, sthana=None, sthana_candidates=c,
                    modern_candidates=[modern_label(letter, s) for s in c], book_candidates=[book_label(letter, s) for s in c],
                    in_raga=True, note="Raga uses two variants of this swara; the variant depends on phrase context and is not marked in the book's notation.")
    return dict(swara=letter, octave=oct_, sthana=None, in_raga=False, note="Swara letter not in the raga's printed arohanam/avarohanam.")

def unicode_line(s):
    out = []
    for tok in s.split():
        if tok in ("|", "||"): out.append(tok); continue
        sl, _, inf = parse_token(tok)
        txt = "".join(slot_display(k, l, o) for k, l, o in sl)
        if "-" in tok:  # keep split marks visible
            txt = ""; j = 0
            for ch in re.findall(r"[SRGMPDN]['.]?|,|-|\?", tok):
                txt += "-" if ch == "-" else slot_display(*parse_token(ch)[0][0])
        out.append(txt + ("?" if inf else ""))
    return " ".join(out)

def read_tx(path):
    pieces = []; cur = None; last = {}
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        if not line.strip() or line.startswith("#"): continue
        if line.startswith("@piece"):
            parts = re.findall(r'(\w+)=("[^"]*"|\S+)|(\S+)', line[6:])
            pid = None; meta = {}
            for k, v, bare in parts:
                if bare: pid = bare
                else: meta[k] = v.strip('"')
            for k in ("raga", "tala", "kind"):
                if k not in meta and k in last: meta[k] = last[k]
            for k in ("raga", "tala", "kind"): last[k] = meta.get(k)
            cur = dict(id=pid, meta=meta, sections=[dict(name=None, rows=[])], end_note=None)
            pieces.append(cur); continue
        if line.startswith("@sec"):
            rest = line[4:].strip().split()
            sec = dict(name=rest[0] if rest else None, rows=[])
            for r in rest[1:]:
                k, v = r.split("="); sec[k] = v
            if not cur["sections"][-1]["rows"] and cur["sections"][-1]["name"] is None: cur["sections"].pop()
            cur["sections"].append(sec); continue
        if line.startswith("@ret"):
            cur["sections"][-1]["return_to"] = line[4:].strip(); continue
        if line.startswith("@end"):
            cur["end_note"] = line[4:].strip(); continue
        if line.startswith(">"):
            cur["sections"][-1]["rows"][-1]["sahitya"] = line[1:].strip(); continue
        cur["sections"][-1]["rows"].append(dict(swara=line.strip(), sahitya=None))
    return pieces
