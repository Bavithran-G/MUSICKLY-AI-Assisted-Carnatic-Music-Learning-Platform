# Curriculum and lesson content. B(pages, locator) = book; EK(note) = established knowledge; P(note) = pedagogy.
B = lambda pages, loc: ("B", pages if isinstance(pages, list) else [pages], loc)
EK = lambda note="": ("EK", note)
PD = lambda note="Teaching method": ("P", note)

LEVELS = {1: ("absolute_beginner", "Absolute Beginner"), 2: ("beginner", "Beginner"), 3: ("intermediate", "Intermediate"),
          4: ("upper_intermediate", "Upper Intermediate"), 5: ("advanced", "Advanced")}
MODULES = [
 ("M01", 1, "Orientation to Carnatic music", "Know what Carnatic music is, how it is learnt, and its instruments."),
 ("M02", 1, "Nāda, shruti and swara", "Find your Sa, sing the seven swaras and understand fixed and variable swaras."),
 ("M03", 1, "Sthāyi and notation", "Read octave dots, commas and bar lines in Carnatic notation."),
 ("M04", 1, "Beat and tala basics", "Keep Ādi tala with the hand while singing."),
 ("M05", 1, "Voice and listening", "Build healthy voice habits and listening routines."),
 ("M06", 2, "Swara sthānas", "Name the 12 sthānas and 16 swara names; convert book labels to modern labels."),
 ("M07", 2, "Varisai in Māyāmālavagowla", "Sing all Sarali, Jantai, Dhāttu and Mel Sthāyi varisais from the book accurately with tala."),
 ("M08", 2, "Kāla (speed)", "Sing exercises in three speeds with a steady tala."),
 ("M09", 2, "The tala system", "Use the six angas, Saptha talas and five jathis; compute akshara counts."),
 ("M10", 2, "Saptha tala alankāras", "Sing the seven alankāras of the book in three speeds."),
 ("M11", 3, "Ragas and the melakarta system", "Explain ragas, ārōhanam/avarōhanam, janaka/janya and the 72 melakartas."),
 ("M12", 3, "Geethams", "Sing the 13 geethams and the lakshana geetham of the book with correct raga and tala."),
 ("M13", 3, "Swarajathis, jathiswaram and notes", "Sing the book's three swarajathis and five notes; understand compositional form."),
 ("M14", 3, "Gamaka foundations", "Understand gamakas and train agility with the bruga varisais."),
 ("M15", 3, "Varnam", "Understand varnam form and how to learn one (notation from an external source)."),
 ("M16", 4, "Kriti", "Understand kriti structure, sangatis and interpretation."),
 ("M17", 4, "Manodharma foundations", "Begin ālāpana, kalpanaswaram and niraval; identify ragas by ear."),
 ("M18", 5, "Advanced tala and laya", "Sing in all 35 talas and work with gati and eduppu."),
 ("M19", 5, "Advanced manodharma and concert preparation", "Tānam, ragam-tānam-pallavi, allied ragas and concert planning."),
]

LESSONS = []
def L(mod, title, minutes, objectives, concepts=(), review=(), theory=(), exercises=(), mistakes=(), revision=(), questions=(),
      comps=(), prereq_extra=(), basis=None, refs=(), auto=None):
    LESSONS.append(dict(mod=mod, title=title, minutes=minutes, objectives=list(objectives), concepts=list(concepts), review=list(review),
                        theory=list(theory), exercises=list(exercises), mistakes=list(mistakes), revision=list(revision),
                        questions=list(questions), comps=list(comps), prereq_extra=list(prereq_extra), basis=basis, refs=list(refs), auto=auto))
def T(heading, body, *refs): return dict(heading=heading, body=body, refs=list(refs))
def X(title, etype, difficulty, instructions, outcome, comps=(), refs=(PD(),), audio=None, answer=None):
    return dict(title=title, type=etype, difficulty=difficulty, instructions=list(instructions), outcome=outcome, comps=list(comps), refs=list(refs), audio=audio, answer=answer)
def Q(qtype, difficulty, prompt, answer, explanation, options=None, refs=(), pairs=None):
    return dict(type=qtype, difficulty=difficulty, prompt=prompt, answer=answer, explanation=explanation, options=options, refs=list(refs), pairs=pairs)

DRONE = "Switch on a tambura or shruti app at your chosen Sa."
TALA_ADI = "Keep Ādi tala with your right hand: beat + 3 finger counts, beat + wave, beat + wave (8 aksharas)."

# ======================= LEVEL 1 =======================
L("M01", "What is Carnatic music?", 20,
  ["Describe Carnatic music in one or two sentences", "Name its two building blocks, raga and tala", "Distinguish abhyāsa gānam from sabhā gānam"],
  concepts=["CON-CARNATIC-MUSIC", "CON-ABHYASA-GANAM", "CON-SABHA-GANAM"],
  theory=[T("Two traditions, one root", "Indian classical music has two traditions: Carnatic in the South and Hindustani in the North. Both organise melody as raga and rhythm as tala, but they differ in repertoire, ornamentation and concert form.", EK()),
          T("Melody and rhythm", "A raga is a melodic framework; a tala is a repeating rhythmic cycle kept with the hand. Every exercise in this course is sung in a raga and a tala, starting with Māyāmālavagowla and Ādi tala.", B([9], "Lesson 1 header")),
          T("From practice music to concert music", "Learning starts with abhyāsa gānam: varisais, alankāras, geethams, swarajathis and varnams. The book used in this course covers this stage up to swarajathis and notes. Concert music (sabhā gānam) such as kritis and improvisation comes later.", B([4, 7], "Sambamoorthy appreciation; preface"))],
  exercises=[X("Listen and describe", "listening", "easy", ["Listen to any short Carnatic vocal recording (5 minutes).", "Note: Is there a drone? Is someone keeping rhythm with the hand or a drum? Which instruments do you hear?"],
               "Learner recognises the drone, the singer, and the rhythmic cycle.", audio="Short Carnatic vocal piece with drone and mridangam (any standard recording); not supplied in this dataset.")],
  mistakes=["Treating Carnatic and Hindustani music as the same style.", "Expecting to learn concert pieces before exercises."],
  revision=["Carnatic = South Indian classical music.", "Raga = melody framework; tala = rhythm cycle.", "Abhyāsa gānam comes before sabhā gānam."],
  questions=[Q("mcq", "easy", "Which region is Carnatic music associated with?", "South India", "Carnatic music is the classical tradition of South India; Hindustani is the northern tradition.", ["North India", "South India", "Western Europe", "Central Asia"], [EK()]),
             Q("mcq", "easy", "Which pair names the two building blocks of Carnatic music?", "Raga and tala", "Raga organises melody and tala organises rhythm.", ["Raga and tala", "Sruti and laya", "Veena and violin", "Geetham and varnam"], [EK()]),
             Q("true_false", "easy", "Abhyāsa gānam means the practice repertoire learnt before concert pieces.", "true", "The book describes its contents as Abhyāsa gāna up to the stage of varnams.", ["true", "false"], [B([4], "Sambamoorthy appreciation")])],
  basis="mixed")
L("M01", "How Carnatic music is learnt", 15,
  ["Explain why notation supports but does not replace a teacher", "Describe the role of daily practice"],
  concepts=["CON-ORAL-TRADITION"],
  theory=[T("Oral tradition", "Carnatic music has always been taught by a teacher singing and a student repeating. The book's commendations note that this oral method is traditional, and that printed notation saves class time and avoids copying mistakes.", B([4, 6], "Appreciations")),
          T("What notation cannot show", "Notation records swaras, timing and lyrics. It does not show gamakas (ornaments) or exact intonation. Use the notation in this course together with a teacher or reference recordings.", EK()),
          T("Practice routine", "Short daily practice beats long occasional sessions. A typical beginner routine: 5 minutes of Sa-Pa-Sa with drone, 15 minutes of the current varisai in three speeds, 5 minutes of revision.", PD())],
  exercises=[X("Plan your practice week", "planning", "easy", ["Write a 7-day plan with 20-30 minutes a day.", "Reserve time for drone work, the current exercise and revision."], "A written practice plan.")],
  mistakes=["Learning only from notation without listening.", "Practising long hours once a week instead of a little every day."],
  revision=["Notation supports memory; listening and imitation remain essential.", "Gamakas are learnt by ear."],
  questions=[Q("mcq", "easy", "What does written Carnatic notation usually NOT show?", "The exact gamakas (ornaments)", "Notation records swaras, rhythm and lyrics; gamakas and intonation are learnt by listening.", ["Which swaras are sung", "Where the tala cycle ends", "The exact gamakas (ornaments)", "The lyrics"], [EK()])],
  basis="mixed")
L("M01", "Instruments of Carnatic music", 15,
  ["Name the eight instruments pictured in the book", "Say which give melody, drone or rhythm"],
  theory=[T("The book's instruments", "The book closes with drawings of the Veena, Thambura, Harmonium, Flute, Nāgaswaram, Violin, Tavil and Mridangam.", B([80], "Carnatic Musical Instruments")),
          T("Roles", "Melody: veena, flute, violin, nāgaswaram (and harmonium, mostly in teaching). Drone: thambura. Rhythm: mridangam (concerts) and tavil (with nāgaswaram).", EK())],
  exercises=[X("Instrument spotting", "listening", "easy", ["Listen to three short recordings: veena solo, violin accompaniment, mridangam solo.", "Name each instrument."], "Learner identifies instruments by sound.", audio="Three short recordings (veena, violin, mridangam); not supplied.")],
  revision=["Thambura gives the drone.", "Mridangam is the main concert percussion."],
  questions=[Q("match", "easy", "Match each instrument to its main role.", {"Thambura": "drone", "Mridangam": "percussion", "Violin": "melody"}, "Thambura sounds the reference pitch; mridangam keeps rhythm; violin plays melody.", None, [B([80], "Instruments"), EK()],
               pairs=[["Thambura", "drone"], ["Mridangam", "percussion"], ["Violin", "melody"]])],
  basis="mixed")

L("M02", "Sound, pitch and shruti", 20,
  ["Explain what 'shruti' means in daily practice", "Choose a comfortable Sa"],
  concepts=["CON-NADA", "CON-SHRUTI", "CON-SA-MOVABLE"],
  theory=[T("Musical sound", "Music uses steady, sustained tones. Traditional theory calls such sound nāda.", EK()),
          T("Your shruti", "In practice, 'shruti' means your base pitch (Sa). Each singer chooses a Sa that lets them sing comfortably from the lower Pa to the upper Pa. Everything else is sung relative to it.", EK()),
          T("Relative, not fixed", "The book compares Sa to C, Ri to D-flat and so on (PDF p.29). That comparison is true only if your Sa happens to be C. Carnatic pitch is relative.", B([29], "European equivalents"))],
  exercises=[X("Find your Sa", "voice_practice", "easy", ["Hum gently from low to high and back.", "Pick a pitch in the lower-middle part of your range where you can sustain 'aa' easily.", "Set the drone app to that pitch (e.g. C, C#, D for many men; G, G#, A for many women).", "Check: can you sing the Pa below and the Pa above without strain?"],
               "Learner has chosen and recorded their shruti.", audio="Demonstration of choosing a shruti; not supplied.")],
  mistakes=["Choosing Sa too high to sound bright, which strains the upper range.", "Thinking Sa must always be C."],
  revision=["Shruti = your chosen Sa.", "Sa is movable; swaras are relative to it."],
  questions=[Q("mcq", "easy", "In everyday practice, what does 'What is your shruti?' ask?", "Which pitch you take as Sa", "Shruti in practice means the base pitch on which the drone is tuned.", ["How many swaras you know", "Which pitch you take as Sa", "Which tala you use", "How fast you sing"], [EK()]),
             Q("true_false", "easy", "In Carnatic music Sa is always the note C.", "false", "Sa is chosen by each performer; the book's table assumes Sa = C only for comparison.", ["true", "false"], [B([29], "Equivalents table"), EK()])],
  basis="mixed")
L("M02", "The tambura and singing with a drone", 20,
  ["Explain what the drone does", "Sing Sa and Pa in tune with the drone"],
  concepts=["CON-TAMBURA"], review=["CON-SHRUTI"],
  theory=[T("Why a drone", "The tambura sounds Sa and Pa continuously. Matching it trains the ear to hold pitch steady.", B([80], "Thambura drawing"), EK())],
  exercises=[X("Sa-Pa-Sa with drone", "voice_practice", "easy", [DRONE, "Sing 'Sa' for 8 slow counts, then 'Pa' for 8, then upper 'Sa' for 8.", "Repeat 5 times. Listen for any wavering against the drone."], "Steady Sa, Pa and Ṡ matching the drone.", audio="Drone at C# with model Sa-Pa-Ṡ singing; not supplied.")],
  mistakes=["Singing louder instead of listening.", "Letting pitch drop at the end of a held note."],
  revision=["Tune to the drone before every practice."],
  questions=[Q("mcq", "easy", "Which swaras does a tambura usually sound?", "Sa and Pa", "The standard drone is Sa and Pa (Ma or Ni in some ragas).", ["Sa and Pa", "Ri and Ga", "All seven swaras", "Only Ni"], [EK()])], basis="external")
L("M02", "The seven swaras", 25,
  ["Name the seven swaras with full names and solfa syllables", "Write them as letters"],
  concepts=["CON-SWARA", "CON-SAPTA-SWARAS", "CON-TAMIL-SWARA-NAMES"],
  theory=[T("Names and letters", "Shadjam (S, Sa), Rishabham (R, Ri), Gāndhāram (G, Ga), Madhyamam (M, Ma), Panchamam (P, Pa), Dhaivatam (D, Da), Nishādam (N, Ni).", B([28], "Lesson 7 table")),
          T("Other names", "The book also gives ancient Tamil names (Kural for Sa ... Thāram for Ni) and European solfa (Doh, Ray, Me, Fa, Soh, Lah, Si/Te). The Tamil mapping for Ri and Ma differs between sources and is flagged for review.", B([28], "Lesson 7 paragraphs"))],
  exercises=[X("Sing the scale slowly", "singing_practice", "easy", [DRONE, "Sing S R G M P D N Ṡ and back, one swara per slow count, in Māyāmālavagowla (copy your teacher or a recording).", "Say the full name of each swara before you sing it, once through."], "Learner sings and names the seven swaras.", comps=["COMP-SARALI-01"], refs=[B([9], "Sarali 1"), PD()], audio="Māyāmālavagowla scale, slow, with drone; not supplied.")],
  mistakes=["Confusing Ga and Da letters.", "Forgetting that Ṡ (upper Sa) completes the octave."],
  revision=["S R G M P D N = Sa Ri Ga Ma Pa Da Ni.", "Ṡ = upper Sa."],
  questions=[Q("fill_blank", "easy", "Panchamam is written with the letter ___.", "P", "Book PDF p.28: Panchamam, solfa letter P, pronounced Pa.", None, [B([28], "Lesson 7 table")]),
             Q("match", "easy", "Match the full name to the syllable.", {"Shadjam": "Sa", "Gāndhāram": "Ga", "Nishādam": "Ni", "Dhaivatam": "Da"}, "From the book's Lesson 7 table.", None, [B([28], "Lesson 7 table")],
               pairs=[["Shadjam", "Sa"], ["Gāndhāram", "Ga"], ["Nishādam", "Ni"], ["Dhaivatam", "Da"]]),
             Q("mcq", "medium", "According to the book, which ancient Tamil name corresponds to Sa?", "Kural", "The book lists Sa - Kural, Pa - Ili, Ni - Thāram (PDF p.28).", ["Ili", "Kural", "Vilari", "Thāram"], [B([28], "Tamil names")])],
  basis="book")
L("M02", "Prakriti and vikriti swaras", 20,
  ["State which swaras are fixed", "Explain why there are 12 notes"],
  concepts=["CON-PRAKRITI-VIKRITI"],
  theory=[T("Fixed and variable", "Sa and Pa are fixed (prakriti). Ri, Ga, Ma, Da and Ni each have a lower and a higher form (vikriti). Ten variable forms plus two fixed swaras make 12 notes.", B([28], "Lesson 7"))],
  exercises=[X("Hear the difference", "listening", "medium", [DRONE, "Sing S R1 G3 M1 P (Māyāmālavagowla) and S R2 G3 M1 P (Sankarābharanam) one after the other, with help from a keyboard or teacher.", "Notice that only Ri changed."], "Learner hears that the same letter can be two different pitches.", audio="Comparison of R1 and R2 against drone; not supplied.")],
  revision=["Prakriti: Sa, Pa.", "Vikriti: Ri, Ga, Ma, Da, Ni.", "10 + 2 = 12 notes."],
  questions=[Q("mcq", "easy", "Which two swaras are prakriti (fixed)?", "Sa and Pa", "Book PDF p.28: the first and fifth swaras are fixed notes.", ["Sa and Pa", "Ri and Ga", "Ma and Ni", "Sa and Ma"], [B([28], "Prakrithi swaras")]),
             Q("fill_blank", "easy", "Vikriti swaras (10) + prakriti swaras (2) = ___ notes.", "12", "Book PDF p.28.", None, [B([28], "10 + 2 = 12")])],
  basis="book")
L("M02", "Practice: Sa-Pa and the scale with drone", 25,
  ["Sing Sa, Pa, Ṡ and the Māyāmālavagowla scale in tune"],
  review=["CON-SHRUTI", "CON-SWARA"],
  exercises=[X("Long tones", "voice_practice", "easy", [DRONE, "Hold each swara of S R G M P D N Ṡ for 4 slow counts, ascending and descending.", "Record yourself and compare with the drone."], "Even, steady long tones across the octave.", audio="Model long tones in Māyāmālavagowla; not supplied."),
             X("Self-check recording", "self_assessment", "easy", ["Record one ascent and descent.", "Mark any swara that sounded flat or sharp; repeat that swara 10 times with the drone."], "Learner identifies and corrects own pitch errors.")],
  revision=["Tune first, then sing."], questions=[], basis="pedagogy")

L("M03", "Sthāyis: octave registers and dots", 20,
  ["Name the five sthāyis", "Read dots above and below swaras"],
  concepts=["CON-STHAYI"],
  theory=[T("Five registers", "Anumandra (two dots below), mandra (one dot below), madhya (no dot), tāra (one dot above), ati-tāra (two dots above).", B([31], "Sthāyis"))],
  exercises=[X("Read the dots", "notation_reading", "easy", ["Look at Sarali varisai 1: S R G M | P D | N Ṡ ||.", "Point to the only swara in tāra sthāyi."], "Learner identifies Ṡ as tāra Sa.", comps=["COMP-SARALI-01"], refs=[B([9], "Sarali 1")], answer="Ṡ (the last swara of line 1 and first of line 2)")],
  revision=["Dot above = higher octave; dot below = lower octave."],
  questions=[Q("mcq", "easy", "A swara with ONE dot above it is in which sthāyi?", "Tāra sthāyi", "Book PDF p.31.", ["Mandra sthāyi", "Madhya sthāyi", "Tāra sthāyi", "Anumandra sthāyi"], [B([31], "Sthāyis")]),
             Q("mcq", "easy", "How is madhya sthāyi written?", "With no dot", "Book PDF p.31: swara without dots.", ["With no dot", "One dot below", "Two dots above", "With a comma"], [B([31], "Sthāyis")])],
  basis="book")
L("M03", "Notation symbols: commas and bars", 20,
  ["Read commas as extra aksharas", "Read single and double bars"],
  concepts=["CON-NOTATION-SYMBOLS", "CON-AVARTANAM"],
  theory=[T("Commas", "Each comma adds one akshara: S = 1, S , = 2, S , , = 3, S , , , = 4.", B([31], "NOTE")),
          T("Bars", "'|' separates the angas of the tala (laghu, drutam). '||' marks the end of one tala cycle (āvartanam).", B([31], "Common symbols"))],
  exercises=[X("Count the aksharas", "notation_reading", "easy", ["Count the aksharas in: P , , , | P , | , , ||  (Sarali 10, line 2)."], "Learner counts 8.", comps=["COMP-SARALI-10"], refs=[B([11], "Sarali 10")], answer="8 aksharas: 4 + 2 + 2")],
  revision=["',' = one more akshara.", "'||' = end of āvartanam."],
  questions=[Q("fill_blank", "easy", "'S , , ,' lasts ___ aksharas.", "4", "Book PDF p.31: S , , , = four akshara kālas.", None, [B([31], "NOTE")]),
             Q("mcq", "easy", "What does '||' indicate?", "The end of the tala cycle (āvartanam)", "Book PDF p.31.", ["A breath", "The end of the tala cycle (āvartanam)", "Upper octave", "Repeat twice"], [B([31], "Common symbols")])],
  basis="book")
L("M03", "Reading your first notation line", 20,
  ["Read and sing one line of notation with tala"],
  review=["CON-NOTATION-SYMBOLS", "CON-STHAYI"],
  exercises=[X("Sarali varisai 1 read-along", "notation_reading", "easy", [DRONE, "Read aloud: S R G M | P D | N Ṡ || Ṡ N D P | M G | R S ||", "Then sing it slowly, one swara per count, without tala."], "Learner sings Sarali 1 from notation.", comps=["COMP-SARALI-01"], refs=[B([9], "Sarali 1")], audio="Sarali varisai 1, first speed; not supplied.")],
  questions=[], basis="book")

L("M04", "Akshara, kāla and āvartanam", 15,
  ["Define akshara and āvartanam"], concepts=["CON-AKSHARA", "CON-TALA"],
  theory=[T("Counting units", "Each count in a tala is an akshara. A full cycle is an āvartanam. Ādi tala has 8 aksharas.", B([21, 31], "Anga durations; '||'"))],
  questions=[Q("fill_blank", "easy", "One full cycle of a tala is called an ___.", "āvartanam", "The book's '||' marks the end of the tala āvartanam (PDF p.31).", None, [B([31], "Symbols")])], basis="book")
L("M04", "Laghu and drutam with the hand", 20,
  ["Show a 4-count laghu and a drutam with the hand"], concepts=["CON-LAGHU", "CON-DRUTAM"],
  theory=[T("Hand actions", "Laghu (chatusra): beat the palm on the thigh, then count little, ring and middle fingers (4 aksharas). Drutam: beat, then turn the palm up (wave) (2 aksharas).", B([21], "Laghu, drutam definitions"))],
  exercises=[X("Hand drill", "tala_practice", "easy", ["Do laghu (beat-1-2-3) then drutam (beat-wave) 10 times, counting aloud."], "Smooth, even hand actions.", refs=[B([21], "Lesson 5"), PD()], audio="Video of Ādi tala hand actions; not supplied.")],
  questions=[Q("mcq", "easy", "How many aksharas does a drutam have?", "2", "Book PDF p.21: a beat and a wave, two akshara kālas.", ["1", "2", "4", "8"], [B([21], "Dhrutham")])], basis="book")
L("M04", "Ādi tala", 20,
  ["Keep Ādi tala at a steady speed"], concepts=["CON-ADI-TALA"],
  theory=[T("Ādi = chatusra triputa", "Ādi tala = laghu (4) + drutam (2) + drutam (2) = 8 aksharas. The book uses it for all first lessons and calls it 'Chathurasra Jathi Triputa Thalam or Adi Thalam'.", B([9, 40], "Lesson 1 header; Geetham 9 header"))],
  exercises=[X("Ādi tala with metronome", "tala_practice", "easy", [TALA_ADI, "Set a metronome to 60 and keep 10 cycles without stopping."], "10 steady cycles.")],
  questions=[Q("fill_blank", "easy", "Ādi tala has ___ aksharas.", "8", "4 + 2 + 2 = 8.", None, [B([21], "Triputa = 1 0 0"), ("D", "computed")])], basis="book")
L("M04", "Singing with tala", 25,
  ["Sing Sarali 1 while keeping Ādi tala"], review=["CON-ADI-TALA"],
  exercises=[X("Sarali 1 with tala", "singing_practice", "easy", [DRONE, TALA_ADI, "Sing one swara per akshara: S on the beat, R on the little finger, G ring, M middle, P beat, D wave, N beat, Ṡ wave."], "Swaras land exactly on the counts.", comps=["COMP-SARALI-01"], refs=[B([9], "Sarali 1")], audio="Sarali 1 with tala shown; not supplied.")],
  questions=[], basis="book")

L("M05", "Posture, breath and akāram", 20,
  ["Adopt a relaxed singing posture", "Sing an open 'aa' vowel"], concepts=["CON-AKARAM"],
  theory=[T("Posture", "Sit upright with relaxed shoulders. Breathe low into the abdomen, not the chest.", EK()),
          T("Akāram", "Singing on 'a' builds an open, even tone. The book prescribes akāram for its bruga exercises.", B([63], "Bruga instruction"))],
  exercises=[X("Akāram long tones", "voice_practice", "easy", [DRONE, "Sing 'aa' on S, P, Ṡ for 6 counts each, keeping volume even."], "Even tone without pushing.")], questions=[], basis="mixed")
L("M05", "Matching pitch", 20,
  ["Match single swaras played on a keyboard or app"],
  exercises=[X("Echo game", "listening", "easy", ["A partner or app plays one swara of Māyāmālavagowla.", "Sing it back and name it."], "Correct echo and naming for 8 out of 10 swaras.", audio="Single swaras for echo practice; not supplied.")], questions=[], basis="pedagogy")
L("M05", "Listening habits", 15,
  ["Build a weekly listening routine"],
  exercises=[X("Weekly listening", "listening", "easy", ["Listen to one Carnatic concert recording each week.", "Write down the ragas announced and one thing you noticed about each."], "A listening log.")], questions=[], basis="pedagogy")

# ======================= LEVEL 2 =======================
L("M06", "The 12 swara sthānas", 25,
  ["List the 12 sthānas in order", "Name each position"], concepts=["CON-SWARA-STHANA"],
  theory=[T("The table", "Shadjam; Suddha Rishabham; Chatusruti Rishabham / Suddha Gāndhāram; Sādhārana Gāndhāram / Shatsruti Rishabham; Antara Gāndhāram; Suddha Madhyamam; Prati Madhyamam; Panchamam; Suddha Dhaivatam; Chatusruti Dhaivatam / Suddha Nishādam; Kaisiki Nishādam / Shatsruti Dhaivatam; Kākali Nishādam.", B([29], "Swara table"))],
  questions=[Q("arrange", "medium", "Arrange from lowest to highest: Antara Gāndhāram, Suddha Rishabham, Suddha Madhyamam, Chatusruti Rishabham.", ["Suddha Rishabham", "Chatusruti Rishabham", "Antara Gāndhāram", "Suddha Madhyamam"], "Positions 1, 2, 4, 5 in the book's table.", None, [B([29], "Swara table")]),
             Q("mcq", "medium", "Which sthāna is Prati Madhyamam?", "The 7th listed (6 semitones above Sa)", "Book table row 7: Prathi Madhyamam, M2, F-sharp if Sa = C.", ["The 4th listed", "The 6th listed", "The 7th listed (6 semitones above Sa)", "The 9th listed"], [B([29], "Row 7")])], basis="book")
L("M06", "Sixteen names and shared notes", 20,
  ["Explain why 12 positions have 16 names"], concepts=["CON-16-SWARA-NAMES"],
  theory=[T("Shared positions", "Four positions have two names: Chatusruti Ri = Suddha Ga; Sādhārana Ga = Shatsruti Ri; Chatusruti Da = Suddha Ni; Kaisiki Ni = Shatsruti Da. Both names of one position never occur together in a raga.", B([29, 30], "Same Note pairs; rule"))],
  questions=[Q("mcq", "medium", "Which swara shares its position with Chatusruti Rishabham?", "Suddha Gāndhāram", "Book PDF p.29.", ["Sādhārana Gāndhāram", "Suddha Gāndhāram", "Antara Gāndhāram", "Suddha Madhyamam"], [B([29], "Same Note")]),
             Q("fill_blank", "easy", "12 sthānas + 4 alternate names = ___ swara names.", "16", "Book PDF p.30.", None, [B([30], "total number of Swaras amounts to 16")])], basis="book")
L("M06", "Book labels and modern labels", 25,
  ["Convert book labels (1/2) to modern labels (R1-N3)"], concepts=["CON-NOTATION-SCHEMES", "CON-KOMAL-TEEVRA"],
  theory=[T("Two systems", "Book: 1 = komal (lower), 2 = teevra (higher). Modern: numbered by name. Ga and Ni differ: book G1 = modern G2, book G2 = modern G3, book N1 = modern N2, book N2 = modern N3.", B([29, 30], "Komal/teevra table"), ("D", "label mapping"))],
  exercises=[X("Convert Malahari", "writing", "medium", ["Convert the book's Malahari avarōhanam Ṡ D1 P M1 G2 R1 S to modern labels."], "Ṡ D1 P M1 G3 R1 S", refs=[B([32], "Malahari header")], answer="Ṡ D1 P M1 G3 R1 S")],
  questions=[Q("mcq", "medium", "Book label G2 (Antara Gāndhāram) is which modern label?", "G3", "Antara Gāndhāram is G3 in the 16-name system.", ["G1", "G2", "G3", "R3"], [B([29], "Row 5"), ("D", "mapping")]),
             Q("mcq", "medium", "Book label N1 (Kaisiki Nishādam) is which modern label?", "N2", "Kaisiki Nishādam is N2 in the 16-name system.", ["N1", "N2", "N3", "D2"], [B([29], "Row 11"), ("D", "mapping")])], basis="book")
L("M06", "The swaras of Māyāmālavagowla", 20,
  ["Name the exact swaras of Māyāmālavagowla"], review=["CON-SWARA-STHANA"],
  theory=[T("Mela 15", "Māyāmālavagowla (mela 15) uses S, Suddha Ri (R1), Antara Ga (book G2 = modern G3), Suddha Ma (M1), P, Suddha Da (D1), Kākali Ni (book N2 = modern N3).", B([8, 9], "Mela list; Lesson 1 header"), ("D", "mela rule"))],
  questions=[Q("mcq", "medium", "Which Rishabham does Māyāmālavagowla use?", "Suddha Rishabham (R1)", "Mela 15 uses R1 and G3.", ["Suddha Rishabham (R1)", "Chatusruti Rishabham (R2)", "Shatsruti Rishabham (R3)", "It omits Ri"], [("D", "mela rule")])], basis="book")

VAR_INSTR = [DRONE, TALA_ADI, "Sing slowly in first kāla until there are no mistakes.", "Then sing in second kāla (2 swaras per akshara) and third kāla (4 per akshara) as in the book's kāla tables."]
def varisai_lesson(title, codes, pages, focus, minutes=30, extra_q=()):
    ex = [X(f"{c.replace('-', ' ').title()}", "singing_practice", "easy" if int(c.split('-')[1]) < 8 else "medium", VAR_INSTR + [focus], f"{c} sung accurately in three kālas with tala.", comps=[f"COMP-{c}"], refs=[B(pages, title), PD()],
            audio=f"{c} in three kālas, Māyāmālavagowla, Ādi tala; not supplied.") for c in codes]
    L("M07", title, minutes, [f"Sing {', '.join(c.replace('-', ' ').title() for c in codes)} accurately with tala", "Keep pitch steady in all three kālas"],
      concepts=[], review=["CON-VARISAI"], exercises=ex, comps=[f"COMP-{c}" for c in codes], basis="book", auto="notation", questions=list(extra_q),
      mistakes=["Rushing the karvai (commas).", "Letting the hand tala drift when the swara pattern changes."],
      revision=["Practise slowly first; speed only when clean."])
L("M07", "Varisai: purpose and method", 15,
  ["Explain why varisais are sung first"], concepts=["CON-VARISAI", "CON-SARALI"],
  theory=[T("Purpose", "Varisais train pitch, voice and rhythm on simple patterns. The book sets all of them in Māyāmālavagowla and Ādi tala.", B([9], "Lesson 1 header"))], basis="book")
varisai_lesson("Sarali varisai 1-4", ["SARALI-01", "SARALI-02", "SARALI-03", "SARALI-04"], [9], "Focus: the turn at Ṡ and the return.")
varisai_lesson("Sarali varisai 5-9", ["SARALI-05", "SARALI-06", "SARALI-07", "SARALI-08", "SARALI-09"], [10], "Focus: give commas their full akshara.")
varisai_lesson("Sarali varisai 10-14", ["SARALI-10", "SARALI-11", "SARALI-12", "SARALI-13", "SARALI-14"], [11], "Focus: long held swaras (P , , ,) without losing pitch.", 35)
L("M07", "Jantai varisai: technique", 15, ["Explain how jantai (paired) swaras are sung"], concepts=["CON-JANTAI"],
  theory=[T("Paired swaras", "Each swara is sung twice. The second is articulated with a light push so both are heard. The book's first kāla puts two swaras on each akshara.", B([12, 16], "Lesson 2; three-kāla table"), EK("Articulation of the repeated swara"))], basis="book")
varisai_lesson("Jantai varisai 1-3", ["JANTAI-01", "JANTAI-02", "JANTAI-03"], [12, 13], "Focus: clear articulation of the repeated swara; R-S = split group.")
varisai_lesson("Jantai varisai 4-6", ["JANTAI-04", "JANTAI-05", "JANTAI-06"], [13, 14], "Focus: ',-R' starts with a karvai slot before R.")
varisai_lesson("Jantai varisai 7-9", ["JANTAI-07", "JANTAI-08", "JANTAI-09"], [15, 16], "Focus: leaps in Jantai 9 (S S M M ...).")
L("M07", "Dhāttu varisai", 15, ["Explain dhāttu (leap) patterns"], concepts=["CON-DHATTU"],
  theory=[T("Leaps", "Dhāttu varisais jump between swaras (e.g. S R S G | R G | R M). They train accurate intervals.", B([17], "Lesson 3"))], basis="book")
varisai_lesson("Dhāttu varisai 1-2", ["DHATTU-01", "DHATTU-02"], [17, 18], "Focus: hit each leap cleanly without sliding.", 35)
L("M07", "Mel sthāyi varisai: technique", 15, ["Sing into the upper octave without strain"], concepts=["CON-MEL-STHAYI"],
  theory=[T("Upper range", "These exercises reach tāra Ri, Ga, Ma and Pa (Ṙ Ġ Ṁ Ṗ). Keep the throat relaxed and support with breath.", B([19, 20], "Lesson 4"), EK("Vocal technique"))], basis="book")
varisai_lesson("Mel sthāyi varisai 1-3", ["MELSTHAYI-01", "MELSTHAYI-02", "MELSTHAYI-03"], [19], "Focus: hold Ṡ , , , for the full line.")
varisai_lesson("Mel sthāyi varisai 4-5", ["MELSTHAYI-04", "MELSTHAYI-05"], [20], "Focus: tāra Ma and Pa (Ṁ Ṗ) in tune.")
L("M07", "Mandra sthāyi practice", 20, ["Strengthen the lower octave"], concepts=["CON-MANDRA-STHAYI"],
  theory=[T("Not in the book", "The book has no mandra sthāyi varisai. Many teachers add one. The exercise below is a practice method designed for this course, not a traditional composition.", EK())],
  exercises=[X("Descending below Sa", "voice_practice", "medium", [DRONE, "Sing S Ṇ Ḍ Ṗ | Ṗ Ḍ Ṇ S slowly, one swara per akshara in Ādi tala, in Māyāmālavagowla.", "Then extend to Ṃ and Ġ only if comfortable."], "Steady tone down to mandra Pa.", refs=[("P", "Practice method designed for this dataset; requires teacher review")])],
  basis="external")

L("M08", "Three kālas", 20, ["Explain first, second and third kāla"], concepts=["CON-KALA"],
  theory=[T("Doubling", "First kāla: one swara per akshara (Sarali). Second: two. Third: four. For Jantai the book counts 2, 4 and 8 per akshara. The tala speed does not change.", B([12, 16], "Kāla tables"))],
  questions=[Q("mcq", "easy", "In the book's third kāla for Sarali varisai, how many swaras fall on one akshara?", "4", "Book PDF p.12: Third Kālā - Four swaras for an akshara.", ["1", "2", "4", "8"], [B([12], "Three kalas")]),
             Q("mcq", "medium", "In the book's third kāla for Jantai varisai, how many swaras fall on one akshara?", "8", "Book PDF p.16: Third Kālā - Eight swaras for an akshara.", ["2", "4", "6", "8"], [B([16], "Three kalas")])], basis="book")
L("M08", "Speed practice", 25, ["Switch speeds without changing tala tempo"],
  exercises=[X("Sarali 1 in three kālas", "singing_practice", "medium", [DRONE, TALA_ADI, "Sing Sarali 1 once in first kāla, twice in second, four times in third, without stopping the tala."], "Seamless speed changes.", comps=["COMP-SARALI-01"], refs=[B([12], "Three kalas")], audio="Sarali 1 in three kālas; not supplied."),
             X("Jantai 1 in three kālas", "singing_practice", "medium", [DRONE, TALA_ADI, "Sing Jantai 1 in the book's three kālas (2, 4, 8 swaras per akshara)."], "Clean jantai at speed.", comps=["COMP-JANTAI-01"], refs=[B([16], "Three kalas")])], basis="book")

L("M09", "The six angas", 20, ["Name the six angas, symbols and durations"], concepts=["CON-ANGA", "CON-ANUDRUTAM"],
  questions=[Q("match", "medium", "Match anga to duration (aksharas).", {"Anudrutam": "1", "Drutam": "2", "Guru": "8", "Plutham": "12", "Kāka Pādham": "16"}, "Book PDF p.21.", None, [B([21], "Six angas")],
               pairs=[["Anudrutam", "1"], ["Drutam", "2"], ["Guru", "8"], ["Plutham", "12"], ["Kāka Pādham", "16"]])], basis="book")
L("M09", "The Saptha talas", 20, ["Write the anga pattern of each Saptha tala"], concepts=["CON-SAPTA-TALAS"], auto="tala_patterns", basis="book")
L("M09", "Jathis and the 35 talas", 20, ["Name the five jathis and their counts"], concepts=["CON-JATHI"], auto="jathis", basis="book")
L("M09", "Counting aksharas", 25, ["Compute the aksharas of any tala"], review=["CON-JATHI", "CON-SAPTA-TALAS"],
  theory=[T("Worked example", "Chatusra jathi Dhruva = laghu 4 + drutam 2 + laghu 4 + laghu 4 = 14 aksharas.", B([22], "Q&A example"))], auto="tala_arith", basis="book")

ALANK = [("DHRUVA", "Chatusra jathi Dhruva", [22, 23]), ("MATYA", "Chatusra jathi Matya", [23]), ("RUPAKA", "Chatusra jathi Rūpaka", [24]),
         ("JHAMPA", "Misra jathi Jhampa", [24, 25]), ("TRIPUTA", "Tisra jathi Triputa", [25]), ("ATA", "Khanda jathi Ata", [26]), ("EKA", "Eka (Chatusra and Sankeerna)", [26, 27])]
for key, name, pages in ALANK:
    codes = {"DHRUVA": ["ALANKARA7-01-DHRUVA"], "MATYA": ["ALANKARA7-02-MATYA"], "RUPAKA": ["ALANKARA7-03-RUPAKA"], "JHAMPA": ["ALANKARA7-04-JHAMPA"],
             "TRIPUTA": ["ALANKARA7-05-TRIPUTA"], "ATA": ["ALANKARA7-06-ATA"], "EKA": ["ALANKARA7-07A-EKA", "ALANKARA7-07B-EKA-SANKEERNA"]}[key]
    L("M10", f"Alankāram: {name} tala", 30, [f"Keep {name} tala with the hand", "Sing the alankāram in three kālas"],
      concepts=["CON-ALANKARAM"] if key == "DHRUVA" else [], review=["CON-SAPTA-TALAS"],
      exercises=[X(f"{name} alankāram", "singing_practice", "medium", [DRONE, f"Practise the tala's hand actions alone first ({name}).", "Sing the alankāram in first kāla, then second and third.", "Then sing it in another raga you know, as the book advises."],
                   "Alankāram sung with correct tala in three kālas.", comps=[f"COMP-{c}" for c in codes], refs=[B(pages, "Lesson 6"), B([27], "'to be sung in Three kālās and in different Rāgās'")],
                   audio=f"{name} alankāram with tala shown; not supplied.")],
      comps=[f"COMP-{c}" for c in codes], auto="notation", basis="book",
      mistakes=["Losing the anudrutam (single beat) in Jhampa.", "Counting the wrong number of fingers for khanda or misra laghu."])

# ======================= LEVEL 3 =======================
L("M11", "What is a raga?", 25, ["Give the book's definition and its limits"], concepts=["CON-RAGA"],
  questions=[Q("conceptual", "medium", "The book defines a raga as a combination of swaras in ārōhanam and avarōhanam. What else distinguishes ragas that share a scale?", "Characteristic phrases, gamakas and emphasis on particular swaras", "Two ragas with the same scale can differ in phrases and ornamentation.", None, [B([30], "Raga definition"), EK()])], basis="mixed")
L("M11", "Ārōhanam and avarōhanam", 20, ["Read a raga's ārōhanam and avarōhanam"], concepts=["CON-ARO-AVA"], auto="raga_aro", basis="book")
L("M11", "Janaka and janya ragas", 20, ["Distinguish parent and derived ragas"], concepts=["CON-JANAKA-JANYA"], auto="raga_mela", basis="book")
L("M11", "The 72 melakartas", 30, ["Explain how 72 melas are formed", "Find any mela's swaras"], concepts=["CON-MELAKARTA"], auto="mela", basis="mixed")
L("M11", "Chakras and the katapayādi rule", 25, ["Find a mela's number from its name"], concepts=["CON-CHAKRA", "CON-KATAPAYADI"],
  questions=[Q("mcq", "medium", "Using the katapayādi rule, 'Mā-yā' gives which mela number?", "15", "ma = 5, ya = 1; read in reverse = 15.", ["51", "15", "29", "22"], [EK()])], basis="external")
L("M11", "Classes of janya ragas", 25, ["Classify ragas as audava, shādava, sampoorna, vakra"], concepts=["CON-JANYA-TYPES"], auto="raga_counts", basis="mixed")
L("M11", "Ragas of this book", 30, ["Recognise the 15 ragas used in the book by their scales"], review=["CON-RAGA"], concepts=["CON-ALLIED-RAGAS"], auto="raga_profiles", basis="book")

GEETHAMS = [(1, "Sree Gananātha", "Malahari", [32]), (2, "Kunda Goura", "Malahari", [33]), (3, "Kereya Neeranu", "Malahari", [34]), (4, "Padumanābha", "Malahari", [35, 36]),
            (5, "Anālēkara", "Suddha Sāvēri", [36, 37]), (6, "Varavīna", "Mōhana", [37, 38]), (7, "Kamalajadala", "Kalyāni", [38, 39]), (8, "Janakasutha", "Sāvēri", [39, 40]),
            (9, "Mandaradhara", "Kāmbōji", [40, 41]), (10, "Rērē Sri Rāmachandra", "Ārabhi", [41, 42]), (11, "Kamalasulōchana", "Ānanda Bhairavi", [42, 44]),
            (12, "Meenākshi Jaya Kāmākshi", "Shree", [44, 45]), (13, "Shree Rāmachandra", "Bhairavi", [46])]
L("M12", "What is a geetham?", 20, ["Describe the geetham form and how to learn one"], concepts=["CON-GEETHAM", "CON-SAHITYAM", "CON-MUDRA"],
  theory=[T("Learning order", "Learn the swaras first, then the sahityam, then sing them together with tala. Markers like '(Lam)' tell you which line to return to; 'To stop with Padumanābhā' tells you where the song ends.", B([32, 36], "Return markers and stop instructions"))], basis="book")
for n, title, raga, pages in GEETHAMS:
    L("M12", f"Geetham {n}: {title} ({raga})", 40 if n > 4 else 35, [f"Sing Geetham {n} in swaras and sahityam with tala", f"Recognise the phrases of {raga}", "Explain the meaning of the sahityam"],
      exercises=[X(f"Geetham {n} swaras", "singing_practice", "medium", [DRONE, "Keep the tala with the hand.", "Sing the swaras line by line, two āvartanams at a time.", "Repeat until the whole geetham is fluent."], "Swaras sung correctly.", comps=[f"COMP-GEETHAM-{n:02d}"], refs=[B(pages, f"Geetham {n}")], audio=f"Geetham {n} ({raga}) sung with swaras and sahityam; not supplied."),
                 X(f"Geetham {n} sahityam", "singing_practice", "medium", ["Sing the same lines with sahityam; hold syllables over '-'."], "Sahityam aligned with swaras and tala.", comps=[f"COMP-GEETHAM-{n:02d}"], refs=[B(pages, f"Geetham {n}")]),
                 X(f"Meaning of Geetham {n}", "reading", "easy", ["Read the meaning in reference/geetham_meanings.json and summarise it in one sentence."], "One-sentence summary.", refs=[B([64, 68], "Meanings of Geethas")])],
      comps=[f"COMP-GEETHAM-{n:02d}"], auto="geetham", basis="book")
L("M12", "Lakshana geetham: Sree Nātha Guruchē (Hari Kēdāragowla)", 45, ["Sing the lakshana geetham", "Explain what a lakshana geetham is"], concepts=["CON-LAKSHANA-GEETHAM"],
  exercises=[X("Lakshana geetham", "singing_practice", "hard", [DRONE, "Learn in four-line sections. Note the raga names in the sahityam (Bhāshānga, Kāmbōji, Kannada, Surati ...)."], "Whole piece sung with tala.", comps=["COMP-LAKSHANA-GEETHAM-01"], refs=[B([47, 49], "Lakshana Geetham"), B([69], "Note on register")], audio="Lakshana geetham sung; not supplied.")],
  comps=["COMP-LAKSHANA-GEETHAM-01"], auto="geetham", basis="book")

L("M13", "Swarajathi form", 20, ["Name the sections of a swarajathi"], concepts=["CON-SWARAJATHI", "CON-PALLAVI", "CON-ANUPALLAVI", "CON-CHARANAM"], basis="mixed")
for n, title, raga, pages in [(1, "Rā rā vēnu gōpabāla", "Bilahari", [49, 51]), (2, "Sāmbasivāyanavē", "Kāmās", [51, 54]), (3, "Rāvē (Ānanda Bhairavi)", "Ānanda Bhairavi", [54, 55])]:
    L("M13", f"Swarajathi {n}: {title} ({raga})", 50, [f"Sing Swarajathi {n} with all sections", "Return correctly to the pallavi"],
      concepts=["CON-GATI"] if n == 2 else [],
      exercises=[X(f"Swarajathi {n}", "singing_practice", "hard", [DRONE, "Each akshara holds a group of swaras; keep Ādi tala steady.", "Learn the pallavi first, then one charanam at a time, singing swaras then sahityam.", "After each charanam return to the pallavi as marked."], "Full swarajathi with tala.", comps=[f"COMP-SWARAJATHI-{n:02d}"], refs=[B(pages, f"Swarajathi {n}")], audio=f"Swarajathi {n} ({raga}); not supplied.")],
      comps=[f"COMP-SWARAJATHI-{n:02d}"], auto="composition", basis="book")
L("M13", "Jathiswaram (form only)", 15, ["Describe the jathiswaram form"], concepts=["CON-JATHISWARAM"],
  theory=[T("No notation here", "The book contains no jathiswaram. Learn one from a teacher or a published notation; this dataset records only the form.", EK())], basis="external")
L("M13", "Notes (nottuswaram): introduction", 15, ["Explain what Dikshitar's notes are"], concepts=["CON-NOTTUSWARAM"], basis="mixed")
for codes, title, pages in [(["NOTE-01", "NOTE-02"], "Notes 1-2: Shyāmale Meenākshi; Santatam Pāhimām", [56, 57]), (["NOTE-03", "NOTE-04"], "Notes 3-4: Shakti Sahita Ganapatim; Vara Shiva Bālam", [58, 59]), (["NOTE-05"], "Note 5: Rāma Janārdhana", [59])]:
    L("M13", title, 35, ["Sing the notes with sahityam and tala"],
      exercises=[X(c.replace("-", " ").title(), "singing_practice", "medium", [DRONE, "Notes 3 and 5 are in tisra gati: three swaras per akshara.", "Sing swaras first, then sahityam."], f"{c} sung with tala.", comps=[f"COMP-{c}"], refs=[B(pages, title)], audio=f"{c} in Sankarābharanam; not supplied.") for c in codes],
      comps=[f"COMP-{c}" for c in codes], auto="composition", basis="book")

L("M14", "What is gamaka?", 25, ["Explain gamaka and why notation omits it"], concepts=["CON-GAMAKA"], basis="external")
L("M14", "Common gamakas", 30, ["Recognise kampita, jāru and sphurita by ear"],
  theory=[T("Three to start with", "Kampita: oscillation on a swara. Jāru: slide between swaras (ēttra jāru up, irakka jāru down). Sphurita: a quick stress on a repeated swara, as in jantai. Names and the full ten-fold list vary between texts.", EK())],
  exercises=[X("Gamaka listening", "listening", "medium", ["Listen to a recording of a Malahari geetham and of a Bhairavi varnam.", "Mark where the voice oscillates or slides."], "Learner marks oscillations and slides.", audio="Malahari geetham and Bhairavi varnam recordings; not supplied.")], basis="external")
L("M14", "Bruga sādhaka varisai 1-2", 35, ["Sing bruga varisais 1-2 cleanly"], concepts=["CON-BRIGA", "CON-AKARAM"],
  exercises=[X("Bruga 1-2", "singing_practice", "hard", [DRONE, TALA_ADI, "Sing slowly in akāram, then increase speed.", "Then sing in Kalyāni, Sankarābharanam, Kharaharapriya and Tōdi as the book suggests."], "Crisp fast phrases.", comps=["COMP-BRUGA-01", "COMP-BRUGA-02"], refs=[B([60, 63], "Lesson 11")], audio="Bruga varisai 1-2; not supplied.")],
  comps=["COMP-BRUGA-01", "COMP-BRUGA-02"], auto="notation", basis="book")
L("M14", "Bruga sādhaka varisai 3-5", 40, ["Sing bruga varisais 3-5 at increasing speed"],
  exercises=[X("Bruga 3-5", "singing_practice", "hard", [DRONE, TALA_ADI, "The dash (—) links groups across the bar; keep the phrase connected."], "Connected fast phrases.", comps=["COMP-BRUGA-03", "COMP-BRUGA-04", "COMP-BRUGA-05"], refs=[B([60, 63], "Lesson 11")])],
  comps=["COMP-BRUGA-03", "COMP-BRUGA-04", "COMP-BRUGA-05"], auto="notation", basis="book")

L("M15", "Varnam form", 25, ["Name the sections of a tāna varnam"], concepts=["CON-VARNAM"], basis="external",
  questions=[Q("mcq", "medium", "Which section of a tāna varnam comes after the anupallavi in the pūrvāngam?", "Muktāyi swaram", "Pūrvāngam = pallavi, anupallavi, muktāyi swaram.", ["Charanam", "Muktāyi swaram", "Ālāpana", "Tānam"], [EK()])])
L("M15", "How to learn a varnam", 20, ["Plan the learning of a varnam in two speeds"], basis="external",
  theory=[T("Two speeds", "Varnams are practised in first and second speed so that phrases become fluent. Choose a beginner varnam (commonly an Ādi tala varnam) from a teacher or published notation.", EK())])
L("M15", "Varnam practice plan", 20, ["Build a four-week varnam plan"], basis="pedagogy",
  exercises=[X("Four-week plan", "planning", "medium", ["Week 1 pallavi-anupallavi; week 2 muktāyi swaram; week 3 charanam; week 4 chittaswarams and both speeds."], "A written plan.")])
L("M15", "Varnam and raga phrases", 20, ["Identify raga phrases inside a varnam"], basis="external",
  exercises=[X("Phrase mapping", "listening", "medium", ["Listen to a varnam in a raga from the book (e.g. Kalyāni or Bhairavi).", "Write three phrases that you also met in that raga's geetham."], "Three matching phrases.", audio="Varnam recording in a book raga; not supplied.")])

# ======================= LEVEL 4 =======================
L("M16", "Kriti form", 25, ["Name the sections of a kriti"], concepts=["CON-KRITI"], basis="external")
L("M16", "Sangatis", 25, ["Explain how sangatis develop a line"], concepts=["CON-SANGATI"], basis="external")
L("M16", "Chittaswaram and other passages", 20, ["Recognise chittaswaram in a kriti"], concepts=["CON-CHITTASWARAM"], basis="external")
L("M16", "Interpreting sahityam", 25, ["Connect meaning and phrasing"], basis="external",
  exercises=[X("Meaning to phrasing", "reading", "medium", ["Take Geetham 12 (Meenākshi Jaya Kāmākshi). Read its meaning.", "Mark which words you would stress and why."], "Annotated sahityam.", comps=["COMP-GEETHAM-12"], refs=[B([68], "Meaning of Geetham 12"), PD()])])
L("M16", "Learning a kriti", 30, ["Learn a kriti systematically"], basis="pedagogy",
  exercises=[X("First kriti", "singing_practice", "hard", ["Choose a simple kriti with your teacher.", "Learn pallavi with sangatis, then anupallavi, then charanam.", "Record and compare with a reference recording."], "One kriti learnt.", audio="Reference recording of chosen kriti; not supplied.")])

L("M17", "Manodharma: overview", 20, ["Name the four forms of improvisation"], concepts=["CON-MANODHARMA"], basis="external")
L("M17", "Ālāpana basics", 30, ["Sing a short ālāpana in Mōhana"], concepts=["CON-ALAPANA"], basis="external",
  exercises=[X("Mōhana ālāpana", "improvisation", "hard", [DRONE, "Use only S R2 G3 P D2 (modern labels).", "Sing short phrases around Ga and Pa, then rise to Ṡ and return.", "Keep phrases within those found in Geetham 6."], "A 1-2 minute ālāpana.", comps=["COMP-GEETHAM-06"], refs=[B([37, 38], "Geetham 6"), PD()])])
L("M17", "Kalpanaswaram basics", 30, ["Sing half-āvartanam swara passages ending on a line's start"], concepts=["CON-KALPANASWARAM", "CON-EDUPPU"], basis="external",
  exercises=[X("Kalpanaswaram in Mōhana", "improvisation", "hard", [DRONE, TALA_ADI, "Take the line 'Va ra | vee - nā -' of Geetham 6 as the landing point.", "Sing 4 aksharas of swaras in Mōhana, then sing the line.", "Extend to 8 aksharas."], "Swara passages that land on the line.", comps=["COMP-GEETHAM-06"], refs=[B([37], "Geetham 6"), PD()])])
L("M17", "Niraval basics", 25, ["Vary the melody of one line while keeping its words"], concepts=["CON-NIRAVAL"], basis="external")
L("M17", "Raga recognition", 30, ["Identify the book's ragas by ear"], basis="mixed", auto="raga_listening",
  exercises=[X("Raga ID quiz", "listening", "medium", ["Listen to 10 short clips of ragas from this book.", "Name each raga."], "8 of 10 correct.", audio="Ten clips of book ragas; not supplied.")])

# ======================= LEVEL 5 =======================
for key, title, pages in [("DHRUVA", "35 talas: Dhruva family", [70, 72]), ("MATYA_RUPAKA", "35 talas: Matya and Rūpaka families", [72, 74]),
                          ("JHAMPA_TRIPUTA", "35 talas: Jhampa and Triputa families", [75, 77]), ("ATA_EKA", "35 talas: Ata and Eka families", [77, 79])]:
    fam = key.split("_")
    L("M18", title, 45, ["Keep each tala of the family with the hand", "Sing its alankāram"], concepts=["CON-35-TALAS"] if key == "DHRUVA" else [],
      exercises=[X(title, "tala_practice", "hard", ["For each tala: clap the angas alone, then sing the alankāram in first kāla, then second."], "All talas of the family sung with correct counts.",
                   comps=[f"COMP-ALANKARA35-{i:02d}" for i in range(1, 36) if ["DHRUVA", "MATYA", "RUPAKA", "JHAMPA", "TRIPUTA", "ATA", "EKA"][(i - 1) // 5] in fam], refs=[B(pages, "35 Alankaras")])],
      comps=[f"COMP-ALANKARA35-{i:02d}" for i in range(1, 36) if ["DHRUVA", "MATYA", "RUPAKA", "JHAMPA", "TRIPUTA", "ATA", "EKA"][(i - 1) // 5] in fam],
      auto="tala35", basis="book")
L("M18", "Gati and eduppu", 35, ["Sing in tisra, chatusra and khanda gati", "Start phrases on and off the beat"], concepts=["CON-GATI", "CON-EDUPPU"], basis="mixed",
  exercises=[X("Gati switching", "tala_practice", "hard", [TALA_ADI, "Recite 'ta ki ta' (3 per akshara) for one cycle, 'ta ka di mi' (4) for one, 'ta ka ta ki ta' (5) for one.", "Compare with Note 3 (tisra) and Swarajathi 2 charanam 5 (khanda)."], "Clean gati changes.", comps=["COMP-NOTE-03", "COMP-SWARAJATHI-02"], refs=[B([58, 53], "Thisragathi; Kanda Gathi"), EK("Solkattu syllables")])])
L("M19", "Tānam", 30, ["Describe and attempt tānam"], concepts=["CON-TANAM"], basis="external")
L("M19", "Ragam-tānam-pallavi", 35, ["Describe RTP structure"], concepts=["CON-RTP"], basis="external")
L("M19", "Advanced kalpanaswaram and korvai", 35, ["Build a simple korvai"], concepts=["CON-KORVAI"], basis="external")
L("M19", "Allied ragas: Malahari and Sāvēri", 30, ["Distinguish allied ragas"], review=["CON-ALLIED-RAGAS"], basis="mixed",
  exercises=[X("Compare scales", "analysis", "medium", ["Compare the ārōhanam and avarōhanam of Malahari (Geetham 1) and Sāvēri (Geetham 8) from reference/ragas.json.", "Sing the first line of each geetham back to back."], "Learner states that Sāvēri's avarōhanam adds Ni (Kākali) and contrasts the phrases.", comps=["COMP-GEETHAM-01", "COMP-GEETHAM-08"], refs=[B([32, 39], "Raga headers")], answer="Same ārōhanam S R1 M1 P D1 Ṡ; Sāvēri's avarōhanam adds N (book N2 = Kākali).")],
  questions=[Q("mcq", "medium", "Which swara does Sāvēri's avarōhanam include that Malahari's does not (as printed in the book)?", "Ni (book N2 = Kākali Nishādam)", "Malahari: Ṡ D1 P M1 G2 R1 S; Sāvēri: Ṡ N2 D1 P M1 G2 R1 S.", ["Ga", "Ni (book N2 = Kākali Nishādam)", "Ma", "Pa"], [B([32, 39], "Headers")])])
L("M19", "Concert format and preparation", 30, ["Plan a 60-minute concert list"], concepts=["CON-CONCERT-FORMAT"], basis="external",
  exercises=[X("Plan a recital", "planning", "hard", ["Choose 6 pieces in different ragas and talas.", "Order them: varnam, short kritis, main piece with ālāpana and swaras, closing pieces."], "A balanced 60-minute list.")])
L("M19", "Independent exploration", 25, ["Set a personal learning plan beyond this course"], basis="pedagogy",
  exercises=[X("Next six months", "planning", "medium", ["List 3 ragas to learn, 2 varnams, 3 kritis and one tala goal (e.g. sing all 35 talas in two speeds)."], "A written six-month plan.")])

GEETHAM_MEANINGS = {
 1: dict(sahitya="Śrī Gananātha - sindhūra varna - karunāsāgara - kari vadhana lambōdhara lakumikarā - ambāsutha amaravinutha (Lam). Siddha chārana ganasēvitha siddhi vināyaka thē namō namō (Lam). Sakala vidyādi pūjitha sarvōthama thē namō namō (Lam).",
         meaning="Oh! Lord of all things, red in colour, who is an ocean of mercy, having a big stomach, Oh! son of Pārvathi, you are worshipped by all. Siddhas and Chāranas offer worship to you. My pranāms to you without whom ashta siddhis are impossible. You are worshipped at the beginning of all arts. My pranāms to you who are superior to all Gods.", pdf=[64]),
 2: dict(sahitya="Kuntha goura Gowri vara mandhirāya māna makuta mandāra kusumākara magarantham vāsithuva. Hē makuta simhāsana virupāksha karunākara (Man). Chanda māma mandāgini mandirāya māna makuta (Man).",
         meaning="Oh! Lord of Gowri, you are as white as jasmine flower. You wear the kreeda which looks like a palace. You spread the smell of the honey of the pārijātha. You sit in the golden chair. You have three eyes and you are full of mercy. You have your makuta as the place of residence for the Moon and the Ganga.", pdf=[64]),
 3: dict(sahitya="Kereya neeranu kerega challi varava padedava rante kānirō Hariya karunadolāda bhāgyava - Hari samarpana mādi badukirō Hariya karunadholāda bhāgyava. Sri purandara vitala rāya charanakamalava nōdi badukirō (Hariya).",
         meaning="See those who got the blessings of God by offering the lake's water to the lake itself. Likewise offer the wealth you got by the grace of God to God himself and be blessed. See the lotus feet of Vitala with Ragumāyi of Pandaripura and get blessed.", pdf=[64, 65]),
 4: dict(sahitya="(a) Padumanābhā paramapurushā param jōtiswarūpā - vidura vandya vimala charithā - vihangādi rōhanā - udadi nivāsa uraga sayana unnathōnnatha mahimā - yadukulōtthama yegna rakshaka agna sikshaka Rāma nāma - (b) Vibheeshana pālakā namō, - Subha pradha suma nōrada surēndra manō ranjanā - abhi nava purandaravitalla ballare Rāma nāma.",
         meaning="You have lotus in your navel. You are the best purusha, you have the form of matchless jyoti. You were worshipped by Vidhura. You have a pure history. You have Garuda as your vehicle. You live in the ocean and have Ādisēsha as your bed. You are the best among the praised. You are the best among the Yādavas. You protected yāgas. You taught the rules of yāgas. You bear the name Rāma. You saved Vibheeshana, pranāms to you. You liberated Gajēndra. Pranāms oh! grantor of auspiciousness, having good thoughts. You pleased the mind of Dēvēndra. Only Purandaravittala knows the value of Rāma nāma, with so many attributes.", pdf=[65]),
 5: dict(sahitya="Āna lēkara unni pōladi sakala śāstra purānadhinam thāla dhinam - thāla parigathu - rē rē sēthu vāha, parigatham nam, jatā jūta.",
         meaning="Just as the water stored in a tank leaks through another outlet, even as we watch, so too my life has been wasted without practicing all the śāstras and purānās as prescribed.", pdf=[65],
         note="The book adds (PDF p.69) that the sahityam is Telugu: 'Anālēkara unnapōladi sakala śāstra purānam dinam thāla dinam thāla parigadunu, Rē! Rē! Sēthu vāham pari gadunu! Chūda Chūda.'"),
 6: dict(sahitya="Vara veena mrudupāni - vanaruhalō chana rāni - suruchira - pambara vēni - suranutha kalyāni. Nirupama śubhaguna lōla - nirathajayaprada śeela - varadhā priya Renganāyaki - vānchitha phala dāyaki, sarasi jāsana Janani Jaya Jaya.",
         meaning="With divine veena in hand that is soft, you are the Queen of Paramātma, who has eyes like the petals of the lotus. You have tresses like the beetles, you are worshipped by the Dēvas. You have an auspicious form. You shine with unmatchable good qualities. You are the mistress of Ranganātha, the wishful grantor of boons. You grant desired strength. Oh mother of Brahma, victory to you.", pdf=[65, 66]),
 7: dict(sahitya="Kamalaja dala vimala sunayana - karivarada karunāmbudē karunāsaradē - kamalā kāntha. Kēsi narakāsura vibhēdana varadā vēlapura surōthama karunā sāradē kamalā kāntha.",
         meaning="Oh! Lord who has eyes like the petals of the lotus, you blessed Gajendra with mercy like an ocean. Oh! Lord of Lakshmi, you destroyed Kēsi and Narakāsura. Oh! grantor of boons, you have blessed Vēlapura with your kind presence.", pdf=[66]),
 8: dict(sahitya="Janaka sutha kucha kumkuma - pangitha lānchanu rē rē. Baliharurē khaga vāhana - kāncheepuri nilayā - kari rakshaka bhuja vikrama - kāmitha phaladāyaka - karivarada kalyāna - Perundēvi manōharurē - karigiri nivāsurē.",
         meaning="Oh! Rāma, decorated by the kumkum that is Sita, the daughter of Janaka. You are the one who killed emperor Bali. You have Garuda as your vehicle. You granted boons to Gajendra. You are the lord of the auspicious Lakshmi. You reside in Karigiri.", pdf=[66]),
 9: dict(sahitya="Mandara dharare - mokshamurārē - dhaithya kulānthaka pāvana mūruthē pada subha rēka makuta mayūra.",
         meaning="Holding Mandara parvatha, you are the Koorma avathār. You grant moksha. You are the enemy of Mura asura. You are like Yama for the asuras. You have a pure body, you have the most auspicious lines on your pāda (feet). You wear peacock feathers on your makuta.", pdf=[66, 67]),
 10: dict(sahitya="Rē rē Śrī Rāmachandrā raghuvamśa thilakā Rāghavēndrā Āśritha jana pōsha kurē seetha manōranjanu - rē rē dheerā Rāvanāsura anthakurē deena jana mandārumāmava.",
          meaning="Oh! Rāmachandra, you are like the thilak of the Raghu vamsa, you look like Indra to Kings of the Raghu vamsa. You protect the devetas. You give bliss to Sita. Oh! victorious, the Killer and Ravana, like the pārijātha vriksha you fulfil the desires of the suffering. Please save me.", pdf=[67]),
 11: dict(sahitya="Kamalasulōchana Vimala thatāgini - marāla gāmini karihara madhyē bimbānana vidumandalarē. Chandana kumkuma samkalitha - parimala kastūri thilakatharē rē - jāji śayyā kacha kucha gana jaganāmbōja marāla gāmini (vidu).",
          meaning="One who has eyes like the lotus, who walks like the swan in the pure waters of the lake, you have a thin waist like that of a lion. You have a moon-like face coloured red like the kouvai fruit. You have put on the sweet smelling thilak mixed with sandal and kumkum. You lie down on the bed made of jādi flowers, you are beautiful everywhere.", pdf=[67]),
 12: dict(sahitya="Meenākshi jaya Kāmākshi - Kankatika vāmākshi - Appradhipa prabhā vonnatha - madhura madhura sālamkāra - Ōmkāra Kalitha tābha - yuddha mithra madu Kaitapa - Kanda chanda dandanu jānu (Mee). Madayā valu yānana Kārthikēya janani - jaya Kāthyāni Kāli Rudrāni - Veenā nigvāni Kāranakara nakha sikaram - jaya mudirābham madhurāpriya Sokkanātha swāmy mūruthē.",
          meaning="You have eyes like the fish. May there be auspiciousness. You have eyes which fulfil the desires of the devotees. Your eyes are enchanting. You are the best among the matchless. Your speech accompanies Omkār and it is very sweetly decorated. You have fearful long hands capable of killing the war-loving Madhu and Kaitaba. You are the mother of elephant-faced Vināyaka and Subramanya. May there be auspiciousness. Kāthyāyini, hey Kāli! Rudra priya! you have a sweet voice like that of veena. Your nails shine like the lightning in your body which looks like clouds. You are the mistress of lord Sokkanātha who likes staying in Mathurāpuri.", pdf=[67, 68]),
 13: dict(sahitya="Śrī Rāmachandra sritha pārijātha - samastha kalyāna gunābhi Rāma - Seetha mukhāmbōruha sanchārika - nirantharam mangalam āthanōthu.",
          meaning="Sri Rāmachandra is like the pārijātha vriksha for devotees. He is capable of pleasing everybody with his ever divine qualities. May Sri Rāma, who is like the beetle that flies around the lotus that is Sita's face, provide auspiciousness for ever generously.", pdf=[68]),
}

# ---------- supplementary questions keyed by lesson title ----------
EXTRA_Q = {
 "How Carnatic music is learnt": [Q("mcq", "easy", "According to the book's commendations, what is one benefit of printed notation for a class?", "It saves the time teachers spend writing on the blackboard and avoids copying errors", "P. Sambamoorthy's appreciation (PDF p.4).", ["It replaces the teacher", "It saves the time teachers spend writing on the blackboard and avoids copying errors", "It shows every gamaka", "It removes the need for tala"], [B([4], "Appreciation")])],
 "Instruments of Carnatic music": [Q("mcq", "easy", "Which of these instruments is pictured in the book as a drum?", "Mridangam", "PDF p.80 shows Mridangam and Tavil as drums.", ["Veena", "Mridangam", "Flute", "Violin"], [B([80], "Instruments")]),
                                   Q("true_false", "easy", "The Nāgaswaram is a wind instrument.", "true", "It is a double-reed wind instrument.", ["true", "false"], [EK()])],
 "Sound, pitch and shruti": [Q("mcq", "medium", "If your Sa is the pitch G, which pitch is your Pa?", "D", "Pa is a perfect fifth above Sa; a fifth above G is D.", ["C", "D", "E", "F"], [EK()])],
 "The tambura and singing with a drone": [Q("conceptual", "easy", "Why should you tune to the drone before every practice session?", "So that every swara is sung relative to a fixed, steady Sa and Pa", "The drone gives the reference pitch for the whole session.", None, [EK()])],
 "Prakriti and vikriti swaras": [Q("mcq", "medium", "How many of the seven swaras are vikriti (variable)?", "5", "Ri, Ga, Ma, Da, Ni (book PDF p.28).", ["2", "5", "7", "12"], [B([28], "Vikrithi swaras")])],
 "Practice: Sa-Pa and the scale with drone": [Q("singing", "easy", "Sing S R G M P D N Ṡ and back in Māyāmālavagowla, holding each swara 4 counts.", "Pass if every swara is steady and matches the drone; Sa, Pa and Ṡ exactly in tune.", "Performance check.", None, [PD("Performance rubric")])],
 "Sthāyis: octave registers and dots": [Q("mcq", "easy", "What does Ṇ (N with a dot below) mean?", "Ni in the lower (mandra) sthāyi", "One dot below = mandra sthāyi (PDF p.31).", ["Ni in the upper sthāyi", "Ni in the lower (mandra) sthāyi", "Ni held for two aksharas", "Ni sung softly"], [B([31], "Sthāyis")])],
 "Notation symbols: commas and bars": [Q("mcq", "medium", "Under sahityam, what does a hyphen '-' mean in the book?", "The syllable continues", "PDF p.31: with sahithyas it indicates continuation.", ["A rest", "The syllable continues", "Upper octave", "End of the cycle"], [B([31], "Symbols")])],
 "Reading your first notation line": [Q("fill_blank", "easy", "In S R G M | P D | N Ṡ ||, the bar after M separates the laghu from the first ___.", "drutam", "'|' indicates the splitting of the laghu and drutam (PDF p.31).", None, [B([31], "Symbols")]),
                                      Q("mcq", "easy", "Which swara in S R G M | P D | N Ṡ || is in the upper octave?", "Ṡ", "Only Ṡ carries a dot above.", ["S", "P", "N", "Ṡ"], [B([9], "Sarali 1")])],
 "Ādi tala": [Q("arrange", "easy", "Arrange Ādi tala's angas in order.", ["laghu (4)", "drutam (2)", "drutam (2)"], "Triputa = 1 0 0 with chatusra laghu.", None, [B([21], "Triputa")])],
 "Singing with tala": [Q("mcq", "easy", "In Sarali 1 sung in first kāla with Ādi tala, on which hand action does P fall?", "The beat of the first drutam", "S R G M fall on the laghu (beat + 3 fingers); P on the next beat; D on the wave.", ["The little finger", "The beat of the first drutam", "The final wave", "The middle finger"], [B([9], "Sarali 1"), ("D", "akshara position")])],
 "Posture, breath and akāram": [Q("mcq", "easy", "In which vowel does the book ask you to practise bruga varisais?", "'a' (akāram)", "PDF p.63: 'in Akara'.", ["'i'", "'u'", "'a' (akāram)", "'m' (humming)"], [B([63], "Bruga instruction")])],
 "Matching pitch": [Q("listening", "easy", "Listen to a single swara played against the drone and name it.", "The swara played", "Pitch-matching check.", None, [PD("Listening item")])],
 "Listening habits": [Q("conceptual", "easy", "Name two things to note in your listening log for each concert piece.", "The raga and one musical observation (e.g. tala, instrument, mood)", "The log trains attention and raga memory.", None, [PD()])],
 "The swaras of Māyāmālavagowla": [Q("mcq", "medium", "Which Nishādam does Māyāmālavagowla use?", "Kākali Nishādam (modern N3; book N2)", "Mela 15 uses N3.", ["Kaisiki Nishādam (modern N2)", "Kākali Nishādam (modern N3; book N2)", "Suddha Nishādam (modern N1)", "It omits Ni"], [("D", "mela rule"), B([8], "Mela 15")])],
 "Jantai varisai: technique": [Q("mcq", "easy", "How many swaras per akshara does the book use for Jantai varisai in its FIRST kāla?", "2", "PDF p.16: First Kālā - Two swaras for an Akshara.", ["1", "2", "4", "8"], [B([16], "Three kalas")])],
 "Dhāttu varisai": [Q("mcq", "easy", "What does a dhāttu varisai train most directly?", "Accurate leaps between swaras", "Dhāttu patterns jump rather than step.", ["Long held notes", "Accurate leaps between swaras", "Lyrics", "Fast gamakas"], [B([17], "Lesson 3")])],
 "Mel sthāyi varisai: technique": [Q("mcq", "easy", "What is the highest swara reached in the book's Mel sthāyi varisai 5?", "Ṗ (tāra Pa)", "Line 3: D N Ṡ Ṙ | Ġ Ṁ | Ṗ Ṁ ||.", ["Ṡ", "Ġ", "Ṁ", "Ṗ (tāra Pa)"], [B([20], "Mel sthayi 5")])],
 "Mandra sthāyi practice": [Q("true_false", "easy", "The book contains a separate mandra sthāyi varisai lesson.", "false", "The book covers only upper sthāyi varisai (Lesson 4).", ["true", "false"], [B([19], "Lesson 4")])],
 "Speed practice": [Q("singing", "medium", "Sing Sarali 1 in first, second and third kāla without stopping the tala.", "Pass if the tala tempo never changes and each speed has exactly 1, 2 and 4 swaras per akshara.", "Performance check.", None, [B([12], "Three kalas"), PD("Rubric")])],
 "Jathiswaram (form only)": [Q("mcq", "easy", "What distinguishes a jathiswaram from a swarajathi?", "A jathiswaram has no lyrics; it is sung in swaras only", "Swarajathis have sahityam for their sections.", ["A jathiswaram has no tala", "A jathiswaram has no lyrics; it is sung in swaras only", "A jathiswaram is improvised", "A jathiswaram uses only one swara"], [EK()])],
 "Notes (nottuswaram): introduction": [Q("mcq", "medium", "Which signature word appears in all five Notes in the book?", "Guruguha", "PDF pp.56-59.", ["Purandara Vitala", "Guruguha", "Tyāgarāja", "Chinnikrishna"], [B([56, 59], "Sahityam")])],
 "What is gamaka?": [Q("true_false", "easy", "The book's notation marks every gamaka.", "false", "Gamakas are not marked; they are learnt by ear.", ["true", "false"], [B([32], "Geetham notation"), EK()])],
 "Common gamakas": [Q("match", "medium", "Match the gamaka to its description.", {"Kampita": "oscillation", "Jāru": "slide", "Sphurita": "stress on a repeated swara"}, "Common modern descriptions.", None, [EK()], pairs=[["Kampita", "oscillation"], ["Jāru", "slide"], ["Sphurita", "stress on a repeated swara"]])],
 "How to learn a varnam": [Q("conceptual", "medium", "Why are varnams practised in two speeds?", "To make raga phrases fluent and controlled at different tempos", "Two-speed practice builds fluency.", None, [EK()])],
 "Varnam practice plan": [Q("arrange", "medium", "Arrange the order for learning a tāna varnam.", ["Pallavi and anupallavi", "Muktāyi swaram", "Charanam", "Chittaswarams"], "Pūrvāngam before uttarāngam.", None, [EK()])],
 "Varnam and raga phrases": [Q("conceptual", "medium", "Why compare a varnam's phrases with those in a geetham of the same raga?", "Shared phrases reveal the raga's characteristic movements", "Raga identity lies in phrases, not only the scale.", None, [EK()])],
 "Kriti form": [Q("arrange", "easy", "Arrange the usual sections of a kriti.", ["Pallavi", "Anupallavi", "Charanam"], "Standard order.", None, [EK()])],
 "Sangatis": [Q("mcq", "easy", "What is a sangati?", "A composed variation of a line, adding ornament or phrase each time", "Sangatis develop a line step by step.", ["An improvised swara passage", "A composed variation of a line, adding ornament or phrase each time", "A percussion solo", "A tala anga"], [EK()])],
 "Chittaswaram and other passages": [Q("true_false", "easy", "A chittaswaram is pre-composed, not improvised.", "true", "Chittaswarams are fixed swara passages.", ["true", "false"], [EK()])],
 "Interpreting sahityam": [Q("conceptual", "medium", "In Geetham 12, the meaning describes the goddess's eyes several times. How could this guide phrasing?", "Give gentle emphasis and clear pronunciation to the words naming the eyes (akshi)", "Linking meaning to emphasis is a core interpretive skill.", None, [B([68], "Meaning of Geetham 12"), PD()])],
 "Learning a kriti": [Q("arrange", "medium", "Arrange the steps for learning a kriti.", ["Listen to a reference", "Learn pallavi with sangatis", "Learn anupallavi", "Learn charanam", "Record and compare"], "A practical sequence.", None, [PD()])],
 "Manodharma: overview": [Q("match", "medium", "Match the improvisation to its feature.", {"Ālāpana": "no tala", "Niraval": "keeps the lyric", "Kalpanaswaram": "swara syllables in tala", "Tānam": "rhythmic syllables without tala"}, "Standard definitions.", None, [EK()], pairs=[["Ālāpana", "no tala"], ["Niraval", "keeps the lyric"], ["Kalpanaswaram", "swara syllables in tala"], ["Tānam", "rhythmic syllables without tala"]])],
 "Ālāpana basics": [Q("mcq", "medium", "Which swaras (modern labels) may a Mōhana ālāpana use?", "S R2 G3 P D2", "Book header: S R2 G2 P D2 (book G2 = modern G3).", ["S R1 G3 P D1", "S R2 G3 P D2", "S R2 M1 P D2", "S R2 G2 M1 P"], [B([37], "Mohana header"), ("D", "label mapping")])],
 "Niraval basics": [Q("true_false", "easy", "In niraval the words of the chosen line stay in their place in the tala.", "true", "The melody varies; the lyric and its tala position stay.", ["true", "false"], [EK()])],
 "Tānam": [Q("mcq", "medium", "Which statement describes tānam?", "Rhythmic improvisation on syllables like ta-nam, with pulse but no tala", "Standard description.", ["A composed song", "Rhythmic improvisation on syllables like ta-nam, with pulse but no tala", "Improvisation on lyrics", "A percussion solo"], [EK()])],
 "Ragam-tānam-pallavi": [Q("arrange", "medium", "Arrange the parts of an RTP.", ["Ālāpana", "Tānam", "Pallavi (with niraval and swaras)"], "Standard order.", None, [EK()])],
 "Advanced kalpanaswaram and korvai": [Q("mcq", "hard", "A korvai is usually repeated how many times to land on the target?", "Three", "Common practice is a threefold repetition.", ["Once", "Twice", "Three", "Five"], [EK()])],
 "Allied ragas: Malahari and Sāvēri": [Q("mcq", "medium", "Malahari and Sāvēri both belong to which mela in the book?", "15 (Māyāmālavagowla)", "Both headers say 15th Mēla Janyam.", ["15 (Māyāmālavagowla)", "28 (Harikāmbōji)", "29 (Dheerasankarābharanam)", "20 (Natabhairavi)"], [B([32, 39], "Headers")])],
 "Concert format and preparation": [Q("mcq", "easy", "Which piece commonly opens a Carnatic concert?", "A varnam", "Customary practice.", ["An RTP", "A varnam", "A tillana", "A lullaby"], [EK()])],
 "Independent exploration": [Q("conceptual", "easy", "Name one measurable tala goal you could set after this course.", "e.g. sing all 35 talas' alankaras in two speeds", "Goals should be specific and checkable.", None, [B([70, 79], "35 Alankaras"), PD()])],
 "What is a raga?": [Q("true_false", "medium", "Two ragas with identical ārōhanam and avarōhanam are always the same raga.", "false", "Phrases and gamakas can distinguish them.", ["true", "false"], [EK()])],
 "What is a geetham?": [Q("mcq", "easy", "In the book, what does '(Lam)' after Geetham 1's second section mean?", "Return to the line beginning 'Lambōdhara'", "Bracketed syllables are return markers.", ["Repeat the last line", "Return to the line beginning 'Lambōdhara'", "Stop here", "Sing in tāra sthāyi"], [B([32], "Geetham 1")])],
 "Swarajathi form": [Q("arrange", "easy", "Arrange the sections of the book's Ānanda Bhairavi swarajathi.", ["Pallavi", "Anupallavi", "Charanam-1", "Charanam-2"], "PDF pp.54-55.", None, [B([54, 55], "Swarajathi 3")])],
 "Varnam form": [Q("true_false", "easy", "The book includes varnam notation.", "false", "The book stops before varnams (Sambamoorthy: 'upto the stage of Varnas').", ["true", "false"], [B([4], "Appreciation")])],
 "Gati and eduppu": [Q("mcq", "medium", "How many swaras per akshara are sung in the book's 'Thisragathi' Notes?", "3", "Notes 3 and 5 group three swaras per akshara.", ["2", "3", "4", "5"], [B([58, 59], "Notes 3, 5")])],
 "Three kālas": [], "Varisai: purpose and method": [Q("mcq", "easy", "In which raga does the book set all varisais?", "Māyāmālavagowla", "PDF p.9.", ["Kalyāni", "Māyāmālavagowla", "Mōhana", "Sankarābharanam"], [B([9], "Lesson 1")])],
 "The 12 swara sthānas": [], "Sixteen names and shared notes": [], "Book labels and modern labels": [Q("mcq", "medium", "Book label G1 (Sādhārana Gāndhāram) is which modern label?", "G2", "Sādhārana Gāndhāram = G2.", ["G1", "G2", "G3", "R2"], [B([29], "Row 4"), ("D", "mapping")])],
 "Ādi tala ": [],
}
