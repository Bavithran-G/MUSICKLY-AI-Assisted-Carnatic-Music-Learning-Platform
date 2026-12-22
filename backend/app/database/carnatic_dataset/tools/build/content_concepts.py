# Concept store. Original explanatory wording; facts traced to the book page or marked as established knowledge.
# ref tuples: ("B", [pdf pages], locator) = book ; ("EK", note) = established knowledge ; ("D", note) = derived/computed ; ("P", note) = pedagogical design
C = []
def c(cid, term, level, definition, explanation, examples=(), refs=(), aliases=(), related=(), variation=None, status=None):
    C.append(dict(cid=cid, term=term, level=level, definition=definition, explanation=explanation, examples=list(examples),
                  refs=list(refs), aliases=list(aliases), related=list(related), variation=variation, status=status))

B = lambda pages, loc: ("B", pages, loc)
EK = lambda note="": ("EK", note)
D = lambda note: ("D", note)

# ---------------- Level 1 ----------------
c("CON-CARNATIC-MUSIC", "Carnatic music", 1,
  "The classical art music tradition of South India, built on raga (melody) and tala (rhythm cycle), and centred on composed songs and improvisation.",
  "Indian classical music has two major traditions: Carnatic (South India) and Hindustani (North India). Both use ragas and talas but differ in repertoire, ornamentation and concert form. Carnatic music is largely vocal in conception: even instrumentalists play compositions with lyrics in mind. Learning traditionally moves from exercises (abhyāsa gānam) to concert pieces (sabhā gānam).",
  ["Composers such as Tyagaraja, Muthuswami Dikshitar and Syama Sastri wrote much of the concert repertoire."],
  [EK("Standard description of the tradition."), B([3, 4], "Foreword/appreciations describe the book as for beginners in 'Lakshana Sangeetha' and Abhyasa gana")],
  related=["CON-ABHYASA-GANAM", "CON-RAGA", "CON-TALA"])
c("CON-ABHYASA-GANAM", "Abhyāsa gānam", 1,
  "Practice music: the graded exercises and simple pieces a student learns before concert repertoire.",
  "Abhyāsa gānam covers varisais, alankaras, geethams, swarajathis, jathiswarams and varnams. The book under study teaches this stage, from the seven swaras up to swarajathis and notes (nottuswarams). Concert music (sabhā gānam) such as kritis and improvisation builds on it.",
  ["Sarali varisai, jantai varisai, alankaras and geethams are all abhyāsa gānam."],
  [B([4], "P. Sambamoorthy's appreciation: 'lessons in Abhyasa gana upto the stage of Varnas'"), B([7], "Preface: lessons from Saptha Swaras up to Swarajathis and notes")],
  aliases=["Abhyasa gana"], related=["CON-SABHA-GANAM"])
c("CON-SABHA-GANAM", "Sabhā gānam", 4,
  "Concert music: compositions and improvisation presented to an audience, such as kritis, varnams, ālāpana and kalpanaswaram.",
  "Once the voice, pitch and rhythm are secure through abhyāsa gānam, the student learns pieces meant for performance. Here interpretation, gamaka and manodharma (creative improvisation) matter as much as correct notes.",
  [], [EK()], aliases=["Sabha gana"], related=["CON-ABHYASA-GANAM", "CON-KRITI", "CON-MANODHARMA"])
c("CON-ORAL-TRADITION", "Oral tradition and notation", 1,
  "Carnatic music is taught mainly by listening and imitating a teacher; written notation supports memory but does not capture everything.",
  "The book's own commendations note that music was traditionally taught orally, and that printed notation saves class time and prevents copying errors. Notation shows swaras and rhythm but not the exact gamakas (ornaments) and intonation, which are learnt by ear. Use the notation in this dataset together with a teacher or reference recordings.",
  [], [B([6], "Alathur V. Venkatesa Iyer: music education traditionally oral"), B([4], "P. Sambamoorthy: books save blackboard time and avoid copying errors")],
  related=["CON-NOTATION-SYMBOLS", "CON-GAMAKA"])
c("CON-NADA", "Nāda", 1,
  "Musical sound: sound that is pleasant and steady enough to be used as music.",
  "Traditional theory treats nāda as the basis of all music. For a beginner the practical point is simple: music is built from steady, sustained tones rather than noise. A tambura drone is a continuous nāda that the singer tunes to.",
  [], [EK("Concept not covered in the book.")], aliases=["Nada"], related=["CON-SHRUTI"], status="requires_review")
c("CON-SHRUTI", "Shruti", 1,
  "(1) The reference pitch (the singer's Sa) to which everything is tuned; (2) in theory, a fine pitch interval.",
  "In everyday use, 'shruti' means the base pitch: 'What is your shruti?' asks which keyboard pitch you take as Sa. The tambura or electronic shruti box sounds Sa and Pa (or Sa and Ma) continuously. In theory texts the word also names fine pitch divisions (a scheme of 22 shrutis is often cited). The book uses the word loosely for the 12 notes ('12 notes (sruthis or swaras)', PDF p.28).",
  ["A male singer might choose Sa = C (shruti 1); a female singer often around G or G#."],
  [B([28], "'12 notes (sruthis or swaras)'"), EK("Reference-pitch meaning and the 22-shruti scheme are not in the book.")],
  aliases=["Sruthi", "Sruti"], related=["CON-SA-MOVABLE", "CON-TAMBURA"],
  variation="The number and tuning of shrutis (e.g. the 22-shruti scheme) is debated among musicologists; the dataset does not take a position.", status="requires_review")
c("CON-SA-MOVABLE", "Sa is movable (relative pitch)", 1,
  "Sa is not a fixed frequency. Each performer chooses a comfortable base pitch and all other swaras are sung relative to it.",
  "The book lists European equivalents (Sa = C, Ri = D-flat, etc., PDF p.29). This only holds if Sa is set at C. Carnatic music is relative: if your Sa is G, your Pa is D. Intonation also differs from a piano's equal temperament, and many swaras are sung with gamaka. Treat the European table as an approximate analogy.",
  ["With Sa = D, Pa sounds at A."],
  [B([28, 29], "European equivalents table"), EK("Relative pitch principle")], related=["CON-SHRUTI", "CON-SWARA-STHANA"], status="requires_review")
c("CON-TAMBURA", "Tambura (drone)", 1,
  "A long-necked plucked instrument that sounds a continuous drone of Sa and Pa (or Ma, or Ni) to give the singer a fixed reference.",
  "The book pictures the tambura among Carnatic instruments (PDF p.80). Today many learners use an electronic tambura or app. Practise every exercise with the drone on so that your Sa and Pa stay true.",
  [], [B([80], "Instrument illustration 'Thambura'"), EK("Function of the drone")], aliases=["Thambura", "Tanpura"], related=["CON-SHRUTI"])
c("CON-SWARA", "Swara", 1,
  "A musical note. Carnatic music has seven basic swaras: Sa, Ri, Ga, Ma, Pa, Da, Ni.",
  "Each swara has a full name and a solfa syllable: Shadjam (S, Sa), Rishabham (R, Ri), Gāndhāram (G, Ga), Madhyamam (M, Ma), Panchamam (P, Pa), Dhaivatam (D, Da), Nishādam (N, Ni). Notation uses the capital letters S R G M P D N.",
  ["S R G M P D N Ṡ is the ascending scale written in letters."],
  [B([28], "Lesson 7 table: swara names, solfa letters, pronunciation")], aliases=["Swaram"], related=["CON-SAPTA-SWARAS"])
c("CON-SAPTA-SWARAS", "Sapta swaras", 1,
  "The seven swaras Sa Ri Ga Ma Pa Da Ni taken together.",
  "'Sapta' means seven. Above Ni the series repeats from Sa in the next octave (tara sthāyi Sa, written Ṡ). The book also gives the ancient Tamil names Kural, Uzhai, Kaikilai, Thuttham, Ili, Vilari, Thāram for Sa to Ni.",
  [], [B([28], "Lesson 7")], aliases=["Saptha swaras"], related=["CON-SWARA", "CON-TAMIL-SWARA-NAMES"])
c("CON-TAMIL-SWARA-NAMES", "Tamil names of the seven swaras", 2,
  "Names used in ancient Tamil music for the seven notes: Kural, Thuttham, Kaikilai, Uzhai, Ili, Vilari, Thāram (assignment varies by source).",
  "The book assigns Sa = Kural, Ri = Uzhai, Ga = Kaikilai, Ma = Thuttham, Pa = Ili, Da = Vilari, Ni = Thāram (PDF p.28). Several Tamil Isai sources give Ri = Thuttham and Ma = Uzhai instead. The dataset records the book's mapping as printed and flags the difference for expert review.",
  [], [B([28], "Lesson 7 paragraph on Tamil names"), EK("Alternative mapping found in Tamil Isai literature")],
  variation="Book: Ri = Uzhai, Ma = Thuttham. Alternative: Ri = Thuttham, Ma = Uzhai. Unresolved.", status="requires_review")
c("CON-PRAKRITI-VIKRITI", "Prakriti and vikriti swaras", 1,
  "Prakriti swaras (Sa and Pa) have one fixed position each. Vikriti swaras (Ri, Ga, Ma, Da, Ni) occur in more than one position.",
  "The book explains that Sa and Pa are fixed, while the other five each have a lower (komal) and higher (teevra) form, giving 10 + 2 = 12 notes. Which form a raga uses is part of its identity.",
  ["Māyāmālavagowla uses the lower Ri (Suddha Rishabham); Sankarābharanam uses the higher one (Chatusruti Rishabham)."],
  [B([28], "Lesson 7: Prakrithi and Vikrithi swaras")], aliases=["Prakrithi", "Vikrithi"], related=["CON-SWARA-STHANA"])
c("CON-STHAYI", "Sthāyi (octave register)", 1,
  "A register or octave. The book names five: anumandra, mandra, madhya, tāra and ati-tāra.",
  "Madhya sthāyi is the middle, most comfortable octave and is written without dots. One dot below a letter means mandra (lower) sthāyi; two dots below, anumandra. One dot above means tāra (upper) sthāyi; two dots above, ati-tāra. Most singing uses mandra, madhya and tāra.",
  ["Ṡ = upper Sa; Ṇ = lower Ni."], [B([31], "Sthāyis and dot notation")], aliases=["Sthayi", "Octave"], related=["CON-NOTATION-SYMBOLS"])
c("CON-NOTATION-SYMBOLS", "Notation symbols", 1,
  "Marks used in written Carnatic notation: comma for an extra akshara of duration, single bar for anga divisions, double bar for the end of the tala cycle.",
  "In the book: ',' adds one akshara kāla; ',,' or ';' adds two; '|' separates laghu and drutam; '||' ends the tala āvartanam. A hyphen near swaras splits a group; under sahityam it means the syllable continues. Swaras are capital letters, one akshara each unless grouped.",
  ["S , , ,  = Sa held for four aksharas."], [B([31], "The common symbols used in Carnatic music; NOTE on commas")], related=["CON-AKSHARA", "CON-AVARTANAM"])
c("CON-AKSHARA", "Akshara (beat unit)", 1,
  "The basic counting unit of a tala; each count of the hand is one akshara.",
  "The book measures every anga in aksharas: anudrutam 1, drutam 2, chatusra laghu 4 (PDF p.21). In first-speed exercises one swara lasts one akshara.",
  [], [B([21], "Lesson 5 anga definitions")], aliases=["Akshara kala", "Akshara kāla"], related=["CON-ANGA", "CON-KALA"])
c("CON-TALA", "Tala", 1,
  "A repeating rhythmic cycle, shown with hand beats, finger counts and waves, within which music is sung.",
  "A tala is built from parts called angas. Each complete cycle is one āvartanam. The book teaches the seven Saptha talas and five jathis, which together give 35 talas.",
  [], [B([21, 22], "Lesson 5")], aliases=["Thalam", "Talam", "Thala"], related=["CON-ANGA", "CON-SAPTA-TALAS", "CON-AVARTANAM"])
c("CON-AVARTANAM", "Āvartanam", 1,
  "One complete cycle of a tala. In notation it ends with a double bar '||'.",
  "Adi tala's āvartanam has 8 aksharas. Every line of Sarali varisai in the book is exactly one āvartanam.",
  [], [B([31], "'||' indicates the ending of Thala Avartham")], aliases=["Avartham", "Avartanam"], related=["CON-TALA"])
c("CON-ADI-TALA", "Ādi tala", 1,
  "The most common Carnatic tala: chatusra-jathi triputa tala, 8 aksharas = laghu (4) + drutam (2) + drutam (2).",
  "Count: beat + little, ring and middle finger counts (laghu, 4); beat + wave (drutam, 2); beat + wave (drutam, 2). The book uses Ādi tala for all of Lessons 1–4. Geethams 9 and 11 give 'Chathurasra Jathi Triputa Thalam or Adi Thalam', showing these are the same.",
  ["S R G M | P D | N Ṡ ||"], [B([9], "Lesson 1 header 'Mēlam 15 Ādhi Tālam'"), B([40, 42], "Geetham 9, 11 headers"), B([21], "Triputa = 1 0 0")],
  aliases=["Adi tala", "Ādhi tālam", "Chatusra jathi triputa"], related=["CON-TALA", "CON-LAGHU", "CON-DRUTAM"])
c("CON-KALA", "Kāla (speed)", 1,
  "Speed level: how many swaras are sung in one akshara. First kāla = 1, second = 2, third = 4 for Sarali varisai.",
  "The book shows Sarali varisai in three kālas (PDF p.12) and Jantai varisai with 2, 4 and 8 swaras per akshara (p.16). The tala speed stays the same; only the number of swaras per beat doubles.",
  ["First kāla: S | R | G | M; second: SR | GM; third: SRGM | PDNṠ."], [B([12], "Sarali in three kalas"), B([16], "Jantai in three kalas")],
  aliases=["Kala", "Speed", "Kālam"], related=["CON-AKSHARA"])

# ---------------- Level 2 ----------------
c("CON-SWARA-STHANA", "Swara sthāna", 2,
  "The exact position (pitch slot) of a swara within the octave. There are 12 sthānas.",
  "Sa (0) and Pa (7) are fixed. Ri, Ga, Ma, Da and Ni each take one of two or three positions. The book's table (PDF p.29) lists the 12 sthānas with their names and European equivalents.",
  ["Sthāna 1 = Suddha Rishabham; sthāna 6 = Prati Madhyamam."], [B([29], "12-sthana table")], aliases=["Swarasthanam"], related=["CON-16-SWARA-NAMES", "CON-NOTATION-SCHEMES"])
c("CON-16-SWARA-NAMES", "Sixteen swara names", 2,
  "Twelve sthānas carry 16 names because four positions have two names each.",
  "The shared positions are: Chatusruti Rishabham = Suddha Gāndhāram; Sādhārana Gāndhāram = Shatsruti Rishabham; Chatusruti Dhaivatam = Suddha Nishādam; Kaisiki Nishādam = Shatsruti Dhaivatam. The book states that the two names of one position never occur together in the same raga (PDF p.30).",
  [], [B([29, 30], "Same-note pairs; '16 swaras'")], related=["CON-SWARA-STHANA", "CON-MELAKARTA"])
c("CON-NOTATION-SCHEMES", "Book numbering vs modern numbering of swaras", 2,
  "The book marks swaras 1 (komal, lower) and 2 (teevra, higher). Modern texts number by name: R1 R2 R3, G1 G2 G3, D1 D2 D3, N1 N2 N3.",
  "Most labels agree, but Ga and Ni do not. Book G1 = Sādhārana Gāndhāram = modern G2. Book G2 = Antara Gāndhāram = modern G3. Book N1 = Kaisiki Nishādam = modern N2. Book N2 = Kākali Nishādam = modern N3. This dataset stores both labels on every swara so the printed text is preserved and pitches are unambiguous.",
  ["Malahari avarohanam as printed: Ṡ D1 P M1 G2 R1 S. In modern labels: Ṡ D1 P M1 G3 R1 S."],
  [B([29, 30], "Komal/teevra table and note on numbers 1 and 2"), D("Mapping table in reference/swaras.json")], related=["CON-SWARA-STHANA"])
c("CON-KOMAL-TEEVRA", "Komal and teevra", 2,
  "Komal = the lower variety of a vikriti swara; teevra = the higher variety (terms the book borrows from Hindustani usage).",
  "The book labels R1, G1, M1, D1, N1 as komal ('Ko') and R2, G2, M2, D2, N2 as teevra ('Thee'). Carnatic texts more often use the names Suddha, Chatusruti, Sādhārana and so on.",
  [], [B([28, 29], "Komal or Theevra column")], related=["CON-NOTATION-SCHEMES"])
c("CON-ARO-AVA", "Ārōhanam and avarōhanam", 2,
  "The ascending (ārōhanam) and descending (avarōhanam) order of swaras that a raga uses.",
  "The book defines them simply as the ascending and descending order of swaras and illustrates them with a staircase diagram (PDF p.30). Every geetham heading in the book prints the raga's ārōhanam and avarōhanam. The two may differ: Malahari omits Ga going up but uses it coming down.",
  ["Malahari: S R1 M1 P D1 Ṡ / Ṡ D1 P M1 G2 R1 S (book labels)."], [B([30], "Definitions and diagram"), B([32], "Malahari header")],
  aliases=["Arohana", "Avarohana", "Arōhanam", "Avarōhanam"], related=["CON-RAGA"])
c("CON-VARISAI", "Varisai", 2,
  "Graded swara exercises sung in a fixed raga and tala to train pitch, voice and rhythm.",
  "The book's sequence is Sarali (Swarāvali), Jantai, Dhāttu and Upper Sthāyi varisai, all in Māyāmālavagowla and Ādi tala, followed later by Bruga Sādhaka varisai for fast phrases.",
  [], [B([9, 12, 17, 19, 60], "Lessons 1-4, 11")], aliases=["Varisaigal", "Varisa"], related=["CON-SARALI", "CON-JANTAI", "CON-DHATTU", "CON-MEL-STHAYI"])
c("CON-SARALI", "Sarali varisai (Swarāvali)", 2,
  "Plain swara exercises in straight sequences, the first lessons of Carnatic music.",
  "The book gives 14 Sarali varisais (PDF pp.9-11). Each is four āvartanams of Ādi tala, rising to tāra Sa and returning.",
  [], [B([9, 10, 11], "Lesson 1")], aliases=["Swaravali", "Sarali varisaigal"], related=["CON-VARISAI"])
c("CON-JANTAI", "Jantai varisai", 2,
  "Exercises in which every swara is sung twice in succession (jantai = pair).",
  "The second of each pair is articulated with a slight stress, which trains clean repetition. The book gives 9 jantai varisais (PDF pp.12-16) and sings two swaras per akshara as its first kāla.",
  [], [B([12, 16], "Lesson 2 and three-kala table")], aliases=["Janta varisai"], related=["CON-VARISAI"])
c("CON-DHATTU", "Dhāttu varisai", 2,
  "Exercises that skip (leap) between swaras rather than moving step by step.",
  "Dhāttu means a jump. The book's two dhāttu varisais (PDF pp.17-18) zig-zag through the scale, training accurate intervals.",
  [], [B([17, 18], "Lesson 3")], aliases=["Datu varisai", "Dhattu varisaigal"], related=["CON-VARISAI"])
c("CON-MEL-STHAYI", "Mel sthāyi varisai", 2,
  "Exercises that extend into the upper (tāra) octave.",
  "The book's five Upper Sthāyi varisais (PDF pp.19-20) climb to tāra Ri, Ga, Ma and Pa, building range and control above Sa.",
  [], [B([19, 20], "Lesson 4")], aliases=["Upper sthayi varisai", "Hechu sthayi varisai"], related=["CON-STHAYI", "CON-VARISAI"])
c("CON-MANDRA-STHAYI", "Mandra sthāyi practice", 2,
  "Exercises in the lower octave, below madhya Sa.",
  "The book has no separate mandra sthāyi varisai. Many teachers add one to strengthen the lower range. This dataset provides a practice method (not a traditional text) for review.",
  [], [EK("Mandra sthayi varisai is common in other syllabi; not in the book.")], aliases=["Mandra sthayi varisai", "Taggu sthayi"], related=["CON-STHAYI"], status="requires_review")
c("CON-ANGA", "Anga (tala component)", 2,
  "A part of a tala. The book lists six: anudrutam, drutam, laghu, guru, plutam, kākapādam.",
  "Anudrutam: one beat, 1 akshara (symbol ◡). Drutam: beat and wave, 2 aksharas (O). Laghu: beat plus finger counts, 4 aksharas in chatusra jathi (|). Guru: 8 aksharas (8). Plutam: 12 (8 with a mark). Kākapādam: 16 (+). Only the first three occur in the Saptha talas.",
  [], [B([21], "Lesson 5: six angas")], related=["CON-LAGHU", "CON-DRUTAM", "CON-ANUDRUTAM"])
c("CON-LAGHU", "Laghu", 2,
  "The variable anga: a beat followed by finger counts. Its length depends on the jathi (3, 4, 5, 7 or 9 aksharas).",
  "The book describes a beat and three finger counts starting from the little finger for the 4-akshara laghu. Symbol: | (written 1 in tala formulae, with the jathi count as subscript, e.g. 1₄).",
  [], [B([21, 22], "Laghu definition and jathis")], related=["CON-JATHI", "CON-ANGA"])
c("CON-DRUTAM", "Drutam", 2,
  "A two-akshara anga: a beat and a wave of the hand. Symbol O (written 0₂).",
  "", [], [B([21], "Drutam definition")], related=["CON-ANGA"])
c("CON-ANUDRUTAM", "Anudrutam", 2,
  "A one-akshara anga: a single beat. Symbol ◡ (written U₁ in the 35-tala headings).",
  "It occurs in Jhampa tala.", [], [B([21, 75], "Anudrutam definition; Jhampa headings")], related=["CON-ANGA"])
c("CON-JATHI", "Jathi (laghu class)", 2,
  "The class of laghu that fixes its count: Tisra 3, Chatusra 4, Khanda 5, Misra 7, Sankeerna 9.",
  "The book notes that a laghu is taken as chatusra unless stated otherwise. Combining 7 talas with 5 jathis gives 35 talas.",
  [], [B([21, 22], "Five jathis")], aliases=["Jati", "Jāthi"], related=["CON-LAGHU", "CON-35-TALAS"])
c("CON-SAPTA-TALAS", "Saptha talas", 2,
  "The seven basic talas: Dhruva (1 0 1 1), Matya (1 0 1), Rūpaka (0 1), Jhampa (1 ◡ 0), Triputa (1 0 0), Ata (1 1 0 0), Eka (1).",
  "Here 1 = laghu, 0 = drutam, ◡ = anudrutam. With chatusra laghu, Dhruva has 4+2+4+4 = 14 aksharas (worked example in the book).",
  [], [B([21, 22], "Saptha talas and worked example")], aliases=["Suladi sapta talas", "Saptha Thalas"], related=["CON-35-TALAS"])
c("CON-35-TALAS", "35 talas", 5,
  "The 7 Saptha talas × 5 jathis. Each has a traditional name (e.g. Dhruva: Mani, Sama, Pramāna, Poorna, Bhuvana).",
  "The book prints an alankaram in each of the 35 talas with its name and akshara formula (PDF pp.70-79). Eka tala's tisra form carries no name in the book.",
  [], [B([70, 79], "35 Alankaras")], related=["CON-SAPTA-TALAS", "CON-JATHI"])
c("CON-ALANKARAM", "Alankāram", 2,
  "Swara exercises set to each of the Saptha talas, sung in three speeds and in different ragas.",
  "The book's Lesson 6 gives one alankaram for each Saptha tala in Māyāmālavagowla, and closes with the instruction to sing them in three kālas and in different ragas (PDF p.27).",
  [], [B([22, 27], "Lesson 6")], aliases=["Alankara", "Alankaras"], related=["CON-SAPTA-TALAS"])

# ---------------- Level 3 ----------------
c("CON-RAGA", "Raga", 3,
  "A melodic framework: a set of swaras with characteristic ascent, descent, phrases, ornaments and mood.",
  "The book defines raga as 'the combination of appropriate swaras in the Arohana and Avarohana' (PDF p.30). That is the starting point, not the whole definition: two ragas can share a scale and still differ in their typical phrases and gamakas. Learn a raga through its compositions as well as its scale.",
  [], [B([30], "Raga definition"), EK("Phrases, gamaka and mood as raga identity")], related=["CON-ARO-AVA", "CON-JANAKA-JANYA", "CON-GAMAKA"])
c("CON-MELAKARTA", "Melakarta", 3,
  "A parent scale using all seven swaras, one form of each, in strict ascending and descending order. There are 72.",
  "The 72 come from combining 6 Ri-Ga pairs × 6 Da-Ni pairs × 2 Ma. Melas 1-36 use Suddha Madhyamam; 37-72 use Prati Madhyamam. The book lists all 72 names (PDF p.8); their swaras are computed in this dataset from the standard rule.",
  ["Mela 15 Māyāmālavagowla; mela 29 Dheerasankarābharanam; mela 65 Mēchakalyāni."],
  [B([8], "Melakartha Ragas list"), D("Swaras computed with the standard 6x6x2 rule")], aliases=["Mela", "Mēlakartha", "Janaka raga"], related=["CON-JANAKA-JANYA", "CON-CHAKRA"])
c("CON-CHAKRA", "Chakra", 3,
  "A group of six consecutive melakartas sharing the same Ri-Ga and Ma. There are 12 chakras.",
  "Chakra names (Indu, Nētra, Agni, Vēda, Bāna, Rutu, Rishi, Vasu, Brahma, Disi, Rudra, Āditya) relate to the numbers 1-12. Within a chakra the six melas differ only in Da-Ni.",
  [], [EK("Not in the book.")], related=["CON-MELAKARTA"], status="requires_review")
c("CON-KATAPAYADI", "Katapayādi rule", 3,
  "A traditional code in which the first two syllables of a melakarta name give its number.",
  "Consonants map to digits; the first two are read in reverse. Example: Mā-yā → ma = 5, ya = 1 → reversed 15. It works for the Govindāchārya names used in the book's list.",
  ["Mā-yā-mālavagowla → 15; Kha-ra-harapriya → 22."], [EK("Not in the book.")], related=["CON-MELAKARTA"], status="requires_review")
c("CON-JANAKA-JANYA", "Janaka and janya ragas", 3,
  "Janaka = parent (melakarta) raga; janya = raga derived from a parent, usually by omitting or reordering swaras.",
  "Each geetham heading in the book says e.g. '15th Mela Janyam' (Malahari) or simply '65th Mēlam' (Kalyāni is itself a melakarta).",
  [], [B([32, 38], "Geetham headers")], related=["CON-MELAKARTA", "CON-JANYA-TYPES"])
c("CON-JANYA-TYPES", "Classes of janya ragas", 3,
  "Varja (some swaras omitted), vakra (zig-zag order), upānga (only parent's swaras), bhāshānga (adds an outside swara).",
  "Omitted-note ragas are named by count: audava (5 swaras), shādava (6), sampoorna (7). Mōhana is audava in both directions; Malahari is audava-shādava; Kāmās has a vakra ārōhanam (S M G M P ...).",
  [], [EK("Classification not in the book; ragas from book headers.")], related=["CON-JANAKA-JANYA"], status="requires_review")
c("CON-GEETHAM", "Geetham", 3,
  "A short, simple song in a raga and tala, usually sung straight through with one syllable per swara and few ornaments.",
  "Geethams are the first songs with lyrics (sahityam) a student learns. They introduce raga phrases. The book gives 13 geethams and one lakshana geetham.",
  [], [B([32, 49], "Lesson 8")], aliases=["Geetha", "Githa"], related=["CON-SAHITYAM", "CON-LAKSHANA-GEETHAM"])
c("CON-LAKSHANA-GEETHAM", "Lakshana geetham", 3,
  "A geetham whose words describe the features (lakshana) of a raga or of music theory.",
  "The book's lakshana geetham 'Sree Nātha Guruchē' (Hari Kēdāragowla) names many ragas in its text. The book notes it is really an instrumental piece in tāra sthāyi, printed in madhya sthāyi for easier singing (PDF p.69).",
  [], [B([47, 69], "Lakshana Geetham and note")], related=["CON-GEETHAM"])
c("CON-SAHITYAM", "Sahityam", 3,
  "The words (lyrics) of a composition, sung to the notated swaras.",
  "In notation, sahityam is printed under the swaras, one syllable per swara or akshara. A '-' under a swara means the previous syllable continues.",
  [], [B([31], "Hyphen with sahithyas indicates continuation")], aliases=["Sahitya", "Sahithya", "Lyrics"], related=["CON-GEETHAM"])
c("CON-SWARAJATHI", "Swarajathi", 3,
  "A composition with pallavi (and sometimes anupallavi) and several charanams, each charanam sung first in swaras and then with sahityam.",
  "Swarajathis come after geethams and are longer and more varied in rhythm. The book gives three, in Bilahari, Kāmās and Ānanda Bhairavi.",
  [], [B([49, 55], "Lesson 9"), EK("Performance practice of singing swara then sahitya")], aliases=["Swarajati"], related=["CON-PALLAVI", "CON-CHARANAM"])
c("CON-JATHISWARAM", "Jathiswaram", 3,
  "A composition sung entirely in swaras (no lyrics), with pallavi and charanams; widely used in Bharatanatyam.",
  "The book has no jathiswaram. It is listed so the curriculum is complete; notation must come from another source.",
  [], [EK("Not in the book.")], aliases=["Jatiswaram"], related=["CON-SWARAJATHI"], status="requires_review")
c("CON-NOTTUSWARAM", "Nottuswaram (Note)", 3,
  "Short pieces by Muthuswami Dikshitar set to Western-style tunes, in Sankarābharanam with Sanskrit lyrics.",
  "The book calls them 'Notes' and gives five, all in Sankarābharanam. Each carries the composer's 'Guruguha' signature in its text. Their straightforward melodies make them good early songs.",
  [], [B([56, 59], "Lesson 10; Guruguha mudra in sahityam"), EK("Western-tune origin")], aliases=["Notes", "Nottu swaram"], related=["CON-MUDRA"], status=None)
c("CON-MUDRA", "Mudra (composer's signature)", 3,
  "A word or phrase in the lyrics that identifies the composer.",
  "Examples in the book: 'Purandara Vitala' (Purandara Dāsa) in Geethams 3 and 4; 'Guruguha' (Muthuswami Dikshitar) in Notes 1-5; 'Chinnikrishnu' in the fifth charanam of the Kāmās swarajathi.",
  [], [B([34, 36, 54, 56], "Sahitya text"), EK("Mudra-composer associations")], related=["CON-NOTTUSWARAM"])
c("CON-PALLAVI", "Pallavi", 3,
  "The opening section of a composition, which returns after each later section.",
  "In the book, a return is printed as the first syllable in brackets, e.g. '(Rā)' after a charanam means: go back to the pallavi beginning 'Rā'.",
  [], [B([49, 50], "Swarajathi 1 Pallavi and (Rā) markers")], related=["CON-ANUPALLAVI", "CON-CHARANAM"])
c("CON-ANUPALLAVI", "Anupallavi", 3,
  "The second section of a composition, usually rising to a higher register, sung after the pallavi.",
  "", [], [B([54], "Swarajathi 3 Anupallavi")], related=["CON-PALLAVI"])
c("CON-CHARANAM", "Charanam", 3,
  "A later section of a composition (there may be several), each usually followed by a return to the pallavi.",
  "", [], [B([50, 53], "Swarajathi charanams")], related=["CON-PALLAVI"])
c("CON-GATI", "Gati (nadai)", 3,
  "The subdivision of each beat: tisra (3), chatusra (4), khanda (5), misra (7) or sankeerna (9) units per beat.",
  "The book marks 'Ādi Thālam Thisragathi' for Notes 3 and 5 (three swaras per akshara) and 'Kanda Gathi' for the fifth charanam of the Kāmās swarajathi (five per akshara).",
  [], [B([58, 59, 53], "Thisragathi, Kanda Gathi headings")], aliases=["Nadai", "Gathi"], related=["CON-TALA", "CON-JATHI"])
c("CON-GAMAKA", "Gamaka", 3,
  "Ornamentation of a swara: oscillation, slide or inflection that gives a raga its character.",
  "Written notation in the book does not mark gamakas. The Bruga sādhaka varisais (PDF pp.60-63) train the fast, agile movements that underlie many gamakas. Ten classical types (dasavidha gamakas) are named in theory texts; teachers today often emphasise kampita (oscillation), jāru (slide), sphurita and nokku.",
  [], [B([60, 63], "Bruga varisai purpose"), EK("Gamaka taxonomy")], aliases=["Gamakam"], related=["CON-BRIGA"], status="requires_review")
c("CON-BRIGA", "Briga (bruga)", 3,
  "Fast, crisp clusters of swaras that add brilliance to a phrase.",
  "The book's Bruga Sādhaka varisais (Lesson 11) are to be practised slowly then faster, in akāram, in Māyāmālavagowla, Kalyāni, Sankarābharanam, Kharaharapriya, Tōdi and other sampoorna ragas.",
  [], [B([60, 63], "Lesson 11 and closing instruction")], aliases=["Bruga", "Brika"], related=["CON-GAMAKA", "CON-AKARAM"])
c("CON-AKARAM", "Akāram", 2,
  "Singing on the open vowel 'a' instead of swara names or words.",
  "Akāram builds an even, open tone and is how the book asks students to practise bruga varisais.",
  [], [B([63], "'sung ... in Akara'")], aliases=["Akara"], related=["CON-BRIGA"])
c("CON-VARNAM", "Varnam", 3,
  "A composition bridging exercises and concert music, with pūrvāngam (pallavi, anupallavi, muktāyi swaram) and uttarāngam (charanam and chittaswarams).",
  "Tāna varnams are sung with swaras and sahityam and are usually in Ādi or Ata tala. They train raga phrases at two speeds and are commonly sung at the start of concerts. The book stops before varnams.",
  [], [EK("Not in the book.")], related=["CON-SWARAJATHI"], status="requires_review")

# ---------------- Level 4-5 ----------------
c("CON-KRITI", "Kriti", 4,
  "The main concert composition form, usually in pallavi, anupallavi and charanam(s), emphasising both melody and lyrics.",
  "Kritis may include sangatis (developing variations of a line), chittaswaram and other passages. Most of the concert repertoire of Tyagaraja, Dikshitar and Syama Sastri is kritis.",
  [], [EK("Not in the book.")], aliases=["Krithi", "Keerthana"], related=["CON-SANGATI", "CON-PALLAVI"], status="requires_review")
c("CON-SANGATI", "Sangati", 4,
  "A composed variation of a line in a kriti, each repetition adding ornaments or new phrases.",
  "", [], [EK()], aliases=["Sangathi"], related=["CON-KRITI"], status="requires_review")
c("CON-CHITTASWARAM", "Chittaswaram", 4,
  "A pre-composed passage of swaras attached to a kriti or varnam, usually sung after the anupallavi or charanam.",
  "", [], [EK()], related=["CON-KRITI"], status="requires_review")
c("CON-MANODHARMA", "Manodharma sangeetham", 4,
  "Creative improvisation within a raga and tala: ālāpana, tānam, niraval and kalpanaswaram.",
  "Improvisation draws on everything learnt in exercises and compositions. It is not free invention: it must stay within the raga's grammar and the tala.",
  [], [EK()], aliases=["Manodharma"], related=["CON-ALAPANA", "CON-NIRAVAL", "CON-KALPANASWARAM", "CON-TANAM"], status="requires_review")
c("CON-ALAPANA", "Ālāpana", 4,
  "Unmetred improvisation that unfolds a raga, sung on vowels and syllables without tala.",
  "It typically starts in the lower-middle range, explores characteristic phrases, rises to the upper range and returns.",
  [], [EK()], aliases=["Alapana", "Raga alapana"], related=["CON-MANODHARMA"], status="requires_review")
c("CON-NIRAVAL", "Niraval", 4,
  "Improvised melodic variations on one line of a composition's lyrics, keeping the words in place in the tala.",
  "", [], [EK()], aliases=["Neraval"], related=["CON-MANODHARMA"], status="requires_review")
c("CON-KALPANASWARAM", "Kalpanaswaram", 4,
  "Improvised swara passages sung in tala, each ending by landing on a chosen point (eduppu) of the composition's line.",
  "Beginners start with short passages of half or one āvartanam ending on the line's starting point; advanced singers build long passages ending in a korvai.",
  [], [EK()], aliases=["Swarakalpana", "Kalpana swaram"], related=["CON-EDUPPU", "CON-KORVAI"], status="requires_review")
c("CON-EDUPPU", "Eduppu", 4,
  "The point in the tala cycle where a line or composition starts: on the beat (samam), before it (atīta) or after it (anāgata).",
  "", [], [EK()], aliases=["Graham"], related=["CON-KALPANASWARAM"], status="requires_review")
c("CON-KORVAI", "Korvai", 5,
  "A rhythmic-melodic pattern repeated (often three times) to end a passage exactly on a target point in the tala.",
  "", [], [EK()], related=["CON-KALPANASWARAM"], status="requires_review")
c("CON-TANAM", "Tānam", 5,
  "Rhythmic improvisation of a raga on syllables such as 'ta', 'nam', 'tom', with pulse but without tala.",
  "", [], [EK()], aliases=["Thanam"], related=["CON-RTP"], status="requires_review")
c("CON-RTP", "Ragam-tānam-pallavi", 5,
  "The extended concert centrepiece: ālāpana, then tānam, then a single-line pallavi developed with niraval, tri-speed and kalpanaswaram.",
  "", [], [EK()], aliases=["RTP"], related=["CON-TANAM", "CON-ALAPANA"], status="requires_review")
c("CON-ALLIED-RAGAS", "Allied ragas", 5,
  "Ragas that share most swaras but differ in phrases or one swara, which must be kept distinct.",
  "Example from the book's own repertoire: Malahari and Sāvēri use the same mela-15 swaras in ārōhanam (S R1 M1 P D1 Ṡ) but differ in avarōhanam (Sāvēri adds Ni, book N2 = Kākali) and in character.",
  [], [B([32, 39], "Malahari and Saveri headers"), EK("Allied raga concept")], related=["CON-RAGA"], status="requires_review")
c("CON-CONCERT-FORMAT", "Carnatic concert format", 5,
  "The customary order of a concert: varnam, short pieces, a main kriti with ālāpana, niraval and swaras, often an RTP, then lighter pieces.",
  "Order and items vary by artist and occasion.", [], [EK()], related=["CON-RTP"], status="requires_review")
