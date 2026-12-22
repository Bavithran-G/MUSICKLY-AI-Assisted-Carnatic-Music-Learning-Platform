/* ============================================================
   MUSICKLY – SWARA LOKAM
   STRICTLY APPROVED 20-RAGA CARNATIC DATASET
   Sources cross-verified from karnatik.com, ragasurabhi.com,
   rasika.life, shivkumar.org & Wikipedia Carnatic archives.
   NO ragas outside this approved list are permitted anywhere.
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  /**
   * Just-intonation ratios relative to tonic Sa = 1.0
   * Covers all 12 standard Carnatic swarasthanas + upper octave Ṡ
   */
  const SWARA_META = Object.freeze({
    S:  { label: 'S',  display: 'Sa', full: 'Shadjam',             ratio: 1,       semitone: 0,  isVariant: false, tamil: 'சட்ஜம் (ஸ)' },
    R1: { label: 'R₁', display: 'Ri₁', full: 'Shuddha Rishabham',   ratio: 16 / 15, semitone: 1,  isVariant: true,  tamil: 'சுத்த ரிஷபம் (ரி₁)' },
    R2: { label: 'R₂', display: 'Ri₂', full: 'Chatusruti Rishabham',ratio: 9 / 8,   semitone: 2,  isVariant: false, tamil: 'சதுஸ்ருதி ரிஷபம் (ரி₂)' },
    G2: { label: 'G₂', display: 'Ga₂', full: 'Sadharana Gandharam', ratio: 6 / 5,   semitone: 3,  isVariant: true,  tamil: 'சாதாரண காந்தாரம் (க₂)' },
    G3: { label: 'G₃', display: 'Ga₃', full: 'Antara Gandharam',    ratio: 5 / 4,   semitone: 4,  isVariant: false, tamil: 'அந்தர காந்தாரம் (க₃)' },
    M1: { label: 'M₁', display: 'Ma₁', full: 'Shuddha Madhyamam',   ratio: 4 / 3,   semitone: 5,  isVariant: false, tamil: 'சுத்த மத்யமம் (ம₁)' },
    M2: { label: 'M₂', display: 'Ma₂', full: 'Prati Madhyamam',     ratio: 45 / 32, semitone: 6,  isVariant: true,  tamil: 'ப்ரதி மத்யமம் (ம₂)' },
    P:  { label: 'P',  display: 'Pa',  full: 'Panchamam',           ratio: 3 / 2,   semitone: 7,  isVariant: false, tamil: 'பஞ்சமம் (ப)' },
    D1: { label: 'D₁', display: 'Da₁', full: 'Shuddha Dhaivatam',   ratio: 8 / 5,   semitone: 8,  isVariant: true,  tamil: 'சுத்த தைவதம் (த₁)' },
    D2: { label: 'D₂', display: 'Da₂', full: 'Chatusruti Dhaivatam',ratio: 5 / 3,   semitone: 9,  isVariant: false, tamil: 'சதுஸ்ருதி தைவதம் (த₂)' },
    N2: { label: 'N₂', display: 'Ni₂', full: 'Kaishiki Nishadam',   ratio: 9 / 5,   semitone: 10, isVariant: true,  tamil: 'கைசிகி நிஷாதம் (நி₂)' },
    N3: { label: 'N₃', display: 'Ni₃', full: 'Kakali Nishadam',     ratio: 15 / 8,  semitone: 11, isVariant: false, tamil: 'காகலி நிஷாதம் (நி₃)' },
    S2: { label: 'Ṡ',  display: 'Ṡa',  full: 'Tara Shadjam',        ratio: 2,       semitone: 12, isVariant: false, tamil: 'தார சட்ஜம் (ஸ̇)' }
  });

  const SAPTA_SWARAS = Object.freeze([
    { code: 'S',  name: 'Sa', full: 'Shadjam',   animal: 'Peacock',  color: '#d49b35', tamil: 'ஸ – சட்ஜம் (மயில்)' },
    { code: 'R2', name: 'Ri', full: 'Rishabham', animal: 'Bull',     color: '#c95d6e', tamil: 'ரி – ரிஷபம் (எருது)' },
    { code: 'G3', name: 'Ga', full: 'Gandharam', animal: 'Goat',     color: '#e08b3e', tamil: 'க – காந்தாரம் (ஆடு)' },
    { code: 'M1', name: 'Ma', full: 'Madhyamam', animal: 'Heron',    color: '#3f9c6f', tamil: 'ம – மத்யமம் (கொக்கு)' },
    { code: 'P',  name: 'Pa', full: 'Panchamam', animal: 'Cuckoo',   color: '#2b8c8e', tamil: 'ப – பஞ்சமம் (குயில்)' },
    { code: 'D2', name: 'Da', full: 'Dhaivatam', animal: 'Horse',    color: '#5aa7d4', tamil: 'த – தைவதம் (குதிரை)' },
    { code: 'N3', name: 'Ni', full: 'Nishadam',  animal: 'Elephant', color: '#6d55a6', tamil: 'நி – நிஷாதம் (யானை)' }
  ]);

  /**
   * Teacher-approved recorded audio URL registry.
   * Keep null until verified vocal/instrumental recordings are attached.
   * The audio engine clearly indicates "Synthesized Swara Reference" when null.
   */
  const AUDIO_REGISTRY = {};

  /**
   * EXACTLY 20 APPROVED RAGAS — Preserve rank, name, type and difficulty.
   */
  const APPROVED_RAGAS = Object.freeze([
    {
      id: 'shankarabharanam',
      rank: 1,
      name: 'Shankarabharanam',
      fullName: 'Dheera Shankarabharanam',
      type: 'Melakarta',
      difficulty: 'Easy',
      melakartaNo: 29,
      parentMelakarta: '29th Melakarta (Self)',
      arohanam: ['S', 'R2', 'G3', 'M1', 'P', 'D2', 'N3', 'S2'],
      avarohanam: ['S2', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Majestic, joyful, foundational',
      explanationEn: 'The grand 29th Melakarta raga. It shares the same swara intervals as the major scale and is the base for many beginner melodies.',
      explanationTa: '29-வது மேளகர்த்தா ராகம். கம்பீரமான, மகிழ்ச்சியான உணர்வைத் தரும் அடிப்படை ராகம். ஹம்சத்வனி, சுத்த சாவேரி போன்ற ஜன்ய ராகங்களின் தாய் ராகம்.',
      signatureHint: 'Contains all 7 bright swaras: S R₂ G₃ M₁ P D₂ N₃ Ṡ.',
      gamakaNote: 'Smooth Kampita oscillation on G₃, M₁, and N₃ gives it its Carnatic identity beyond a plain major scale.',
      compositions: [
        { title: 'Enduku Peddala', composer: 'Tyagaraja' },
        { title: 'Saroja Dala Netri', composer: 'Syama Sastri' },
        { title: 'Akshaya Linga Vibho', composer: 'Muthuswami Dikshitar' }
      ],
      worldIntro: 1
    },
    {
      id: 'kalyani',
      rank: 2,
      name: 'Kalyani',
      fullName: 'Mecha Kalyani',
      type: 'Melakarta',
      difficulty: 'Easy',
      melakartaNo: 65,
      parentMelakarta: '65th Melakarta (Self)',
      arohanam: ['S', 'R2', 'G3', 'M2', 'P', 'D2', 'N3', 'S2'],
      avarohanam: ['S2', 'N3', 'D2', 'P', 'M2', 'G3', 'R2', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Auspicious, radiant, grand',
      explanationEn: 'Like Shankarabharanam but with the sharp Prati Madhyamam (M₂), giving Kalyani a bright, soaring, evening-lamp glow.',
      explanationTa: '65-வது மேளகர்த்தா ராகம். சங்கராபரணத்தின் ம₁-க்கு பதிலாக ப்ரதி மத்யமம் (ம₂) வருவதால் மிகவும் மங்களகரமான, பிரகாசமான ஒலியைத் தருகிறது.',
      signatureHint: 'Look for Prati Madhyamam (M₂) with G₃ and N₃.',
      gamakaNote: 'Expansive glides between G₃–M₂–P and N₃–Ṡ create Kalyani’s uplifting grandeur.',
      compositions: [
        { title: 'Nidhi Chala Sukhama', composer: 'Tyagaraja' },
        { title: 'Birana Varalichi', composer: 'Syama Sastri' },
        { title: 'Kamalamba Samrakshatu', composer: 'Muthuswami Dikshitar' }
      ],
      worldIntro: 1
    },
    {
      id: 'mohanam',
      rank: 3,
      name: 'Mohanam',
      fullName: 'Mohanam',
      type: 'Janya',
      difficulty: 'Easy',
      melakartaNo: null,
      parentMelakarta: 'Harikambhoji (28th Melakarta)',
      arohanam: ['S', 'R2', 'G3', 'P', 'D2', 'S2'],
      avarohanam: ['S2', 'D2', 'P', 'G3', 'R2', 'S'],
      structureType: 'Audava-Audava (5-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Sweet, universal, serene',
      explanationEn: 'A beloved 5-note (pentatonic) janya raga omitting Ma and Ni. Instantly recognizable across classical and folk traditions worldwide.',
      explanationTa: 'ஹரிகாம்போஜி (28) மேளகர்த்தாவின் ஜன்ய ராகம். ம, நி ஆகிய ஸ்வரங்கள் இல்லாத ஐந்து ஸ்வர (ஔடவ) இனிமையான ராகம்.',
      signatureHint: 'Pentatonic without Ma and Ni: S R₂ G₃ P D₂ Ṡ.',
      gamakaNote: 'Gentle oscillations on G₃ and D₂ turn simple pentatonic leaps into unmistakable Mohanam phrases.',
      compositions: [
        { title: 'Nannu Palimpa', composer: 'Tyagaraja' },
        { title: 'Kapali', composer: 'Papanasam Sivan' }
      ],
      worldIntro: 1
    },
    {
      id: 'hamsadhwani',
      rank: 4,
      name: 'Hamsadhwani',
      fullName: 'Hamsadhwani',
      type: 'Janya',
      difficulty: 'Easy',
      melakartaNo: null,
      parentMelakarta: 'Dheera Shankarabharanam (29th Melakarta)',
      arohanam: ['S', 'R2', 'G3', 'P', 'N3', 'S2'],
      avarohanam: ['S2', 'N3', 'P', 'G3', 'R2', 'S'],
      structureType: 'Audava-Audava (5-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Uplifting, auspicious, energetic',
      explanationEn: 'Named “sound of the swan,” this bright 5-note raga skips Ma and Da. Often chosen to open Carnatic concerts.',
      explanationTa: 'சங்கராபரணத்தின் ஜன்ய ராகம். ம, த இல்லாத ஐந்து ஸ்வர ராகம். கச்சேரிகளின் தொடக்கத்தில் பாடப்படும் மங்களகரமான ராகம்.',
      signatureHint: 'Pentatonic without Ma and Da: S R₂ G₃ P N₃ Ṡ.',
      gamakaNote: 'Crisp landing on N₃ and bright G₃–P–N₃ phrases give Hamsadhwani its joyful sparkle.',
      compositions: [
        { title: 'Vatapi Ganapatim Bhaje', composer: 'Muthuswami Dikshitar' },
        { title: 'Raghuvamsa Sudha', composer: 'Patnam Subramania Iyer' }
      ],
      worldIntro: 1
    },
    {
      id: 'mayamalavagowla',
      rank: 5,
      name: 'Mayamalavagowla',
      fullName: 'Mayamalavagowla',
      type: 'Melakarta',
      difficulty: 'Easy',
      melakartaNo: 15,
      parentMelakarta: '15th Melakarta (Self)',
      arohanam: ['S', 'R1', 'G3', 'M1', 'P', 'D1', 'N3', 'S2'],
      avarohanam: ['S2', 'N3', 'D1', 'P', 'M1', 'G3', 'R1', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Calm, devotional, symmetrical',
      explanationEn: 'The classic first raga taught in Carnatic training (Sarali & Janta Varisais). Its symmetrical R₁–G₃ and D₁–N₃ pairs anchor pitch control.',
      explanationTa: '15-வது மேளகர்த்தா ராகம். சரளி வரிசை, ஜண்டை வரிசை போன்ற ஆரம்ப கர்நாடக இசைப் பயிற்சிகளுக்குப் பயன்படும் அடிப்படை ராகம்.',
      signatureHint: 'Distinctive gaps between R₁–G₃ and D₁–N₃.',
      gamakaNote: 'Slow, deliberate kampita on R₁ and D₁ builds strong ear training for microtonal spacing.',
      compositions: [
        { title: 'Meru Samana', composer: 'Tyagaraja' },
        { title: 'Deva Deva Kalayami', composer: 'Swathi Thirunal' }
      ],
      worldIntro: 1
    },
    {
      id: 'todi',
      rank: 6,
      name: 'Todi (Hanumathodi)',
      fullName: 'Hanumathodi',
      type: 'Melakarta',
      difficulty: 'Medium',
      melakartaNo: 8,
      parentMelakarta: '8th Melakarta (Self)',
      arohanam: ['S', 'R1', 'G2', 'M1', 'P', 'D1', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D1', 'P', 'M1', 'G2', 'R1', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Deep, soulful, devotional',
      explanationEn: 'The 8th Melakarta and one of Carnatic music’s grandest concert pillars, using all four flat variants (R₁, G₂, D₁, N₂).',
      explanationTa: '8-வது மேளகர்த்தா ராகம். ரி₁, க₂, த₁, நி₂ ஆகிய மென்மையான ஸ்வரங்களுடன் ஆழமான பக்தி மற்றும் கருணை உணர்வைத் தரும் பிரதான ராகம்.',
      signatureHint: 'Uses all komala/lower variants: R₁ G₂ D₁ N₂ with M₁.',
      gamakaNote: 'Signature deep waves on G₂, D₁, and R₁ give Todi immense emotional gravity.',
      compositions: [
        { title: 'Kaddanuvariki', composer: 'Tyagaraja' },
        { title: 'Ninne Namminanu', composer: 'Syama Sastri' },
        { title: 'Enduku Daya Radura', composer: 'Tyagaraja' }
      ],
      worldIntro: 4
    },
    {
      id: 'bhairavi',
      rank: 7,
      name: 'Bhairavi',
      fullName: 'Bhairavi',
      type: 'Janya',
      difficulty: 'Medium',
      melakartaNo: null,
      parentMelakarta: 'Natabhairavi (20th Melakarta)',
      arohanam: ['S', 'R2', 'G2', 'M1', 'P', 'D2', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D1', 'P', 'M1', 'G2', 'R2', 'S'],
      structureType: 'Sampurna Bhashanga',
      bhashanga: true,
      vakra: false,
      mood: 'Profound, classical, majestic',
      explanationEn: 'A celebrated bhashanga janya raga: it ascends with D₂ (Chatusruti Dhaivatam) and descends with D₁ (Shuddha Dhaivatam).',
      explanationTa: 'நடபைரவி (20) ராகத்தின் ஜன்ய மற்றும் பாஷாங்க ராகம். ஆரோகணத்தில் த₂-வும் அவரோகணத்தில் த₁-வும் வருவது இதன் சிறப்பம்சம்.',
      signatureHint: 'Classic clue: D₂ going up, D₁ coming down!',
      gamakaNote: 'Contrasting D₂/D₁ usage demands attentive listening to ascending vs. descending direction.',
      compositions: [
        { title: 'Koluvaiyunnade', composer: 'Tyagaraja' },
        { title: 'Upacharamu Jese', composer: 'Tyagaraja' },
        { title: 'Viriboni (Varnam)', composer: 'Pachimiriam Adiyappiah' }
      ],
      worldIntro: 4
    },
    {
      id: 'kambhoji',
      rank: 8,
      name: 'Kambhoji',
      fullName: 'Kambhoji',
      type: 'Janya',
      difficulty: 'Medium',
      melakartaNo: null,
      parentMelakarta: 'Harikambhoji (28th Melakarta)',
      arohanam: ['S', 'R2', 'G3', 'M1', 'P', 'D2', 'S2'],
      avarohanam: ['S2', 'N2', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
      structureType: 'Shadava-Sampurna Bhashanga',
      bhashanga: true,
      vakra: false,
      mood: 'Regal, stately, expansive',
      explanationEn: 'A royal janya raga that omits Ni in ascent (6 notes) and brings N₂ down in descent (7 notes), with rare N₃ touches in classical phrases.',
      explanationTa: 'ஹரிகாம்போஜி (28) ஜன்ய ராகம். ஆரோகணத்தில் நி இல்லாமல் 6 ஸ்வரங்களும், அவரோகணத்தில் நி₂ உடன் 7 ஸ்வரங்களும் வரும் கம்பீரமான ராகம்.',
      signatureHint: 'Skips Ni going up, includes N₂ coming down.',
      gamakaNote: 'Phrases like P–D₂–Ṡ and majestic glides across M₁–G₃–R₂ mark Kambhoji’s royal aura.',
      compositions: [
        { title: 'O Rangasayee', composer: 'Tyagaraja' },
        { title: 'Sri Subramanyaya Namaste', composer: 'Muthuswami Dikshitar' },
        { title: 'Evarimata', composer: 'Tyagaraja' }
      ],
      worldIntro: 4
    },
    {
      id: 'kharaharapriya',
      rank: 9,
      name: 'Kharaharapriya',
      fullName: 'Kharaharapriya',
      type: 'Melakarta',
      difficulty: 'Medium',
      melakartaNo: 22,
      parentMelakarta: '22nd Melakarta (Self)',
      arohanam: ['S', 'R2', 'G2', 'M1', 'P', 'D2', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D2', 'P', 'M1', 'G2', 'R2', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Expressive, vibrant, poignant',
      explanationEn: 'The 22nd Melakarta and parent of popular ragas like Madhyamavati, Abheri, and Kapi. Richly emotional with R₂, G₂, D₂, N₂.',
      explanationTa: '22-வது மேளகர்த்தா ராகம். மத்யமாவதி, ஆபேரி, காபி ஆகிய பல பிரபல ராகங்களின் தாய் ராகம். உணர்ச்சிப்பூர்வமான க₂, நி₂ ஒலி.',
      signatureHint: 'Same D₂ in both directions (unlike Bhairavi!).',
      gamakaNote: 'Symmetric R₂–G₂ and D₂–N₂ oscillations lend Kharaharapriya a sweeping melodic flow.',
      compositions: [
        { title: 'Chakkani Raja', composer: 'Tyagaraja' },
        { title: 'Smarane Onde Salade', composer: 'Purandara Dasa' }
      ],
      worldIntro: 4
    },
    {
      id: 'keeravani',
      rank: 10,
      name: 'Keeravani',
      fullName: 'Keeravani',
      type: 'Melakarta',
      difficulty: 'Medium',
      melakartaNo: 21,
      parentMelakarta: '21st Melakarta (Self)',
      arohanam: ['S', 'R2', 'G2', 'M1', 'P', 'D1', 'N3', 'S2'],
      avarohanam: ['S2', 'N3', 'D1', 'P', 'M1', 'G2', 'R2', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Tender, yearning, dramatic',
      explanationEn: 'The 21st Melakarta, closely resembling the harmonic minor scale with its gripping pair of D₁ and sharp leading tone N₃.',
      explanationTa: '21-வது மேளகர்த்தா ராகம். த₁ மற்றும் நி₃ இணைந்து ஆழமான, இனிமையான ஏக்க உணர்வை உருவாக்கும் ராகம்.',
      signatureHint: 'Minor-like G₂ paired with dramatic D₁–N₃–Ṡ.',
      gamakaNote: 'Smooth pull from D₁ toward P and bright resolution from N₃ to Ṡ.',
      compositions: [
        { title: 'Kaligiyunte Gada', composer: 'Tyagaraja' },
        { title: 'Ambikam Upasamahe', composer: 'Muthuswami Dikshitar' }
      ],
      worldIntro: 4
    },
    {
      id: 'hindolam',
      rank: 11,
      name: 'Hindolam',
      fullName: 'Hindolam',
      type: 'Janya',
      difficulty: 'Easy',
      melakartaNo: null,
      parentMelakarta: 'Natabhairavi (20th Melakarta)',
      arohanam: ['S', 'G2', 'M1', 'D1', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D1', 'M1', 'G2', 'S'],
      structureType: 'Audava-Audava (5-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Soothing, hypnotic, tranquil',
      explanationEn: 'A serene 5-note raga omitting both Ri and Pa. Its open leaps between Sa–Ga₂ and Ma₁–Dha₁ create a floating, peaceful quality.',
      explanationTa: 'நடபைரவி (20) ஜன்ய ராகம். ரி, ப இல்லாத ஐந்து ஸ்வர ராகம். அமைதியும் இனிமையும் நிறைந்த மனதை மயக்கும் ராகம்.',
      signatureHint: 'No Ri and no Pa: S G₂ M₁ D₁ N₂ Ṡ.',
      gamakaNote: 'Round, gentle glides across M₁ and D₁ give Hindolam its velvet warmth.',
      compositions: [
        { title: 'Samajavaragamana', composer: 'Tyagaraja' },
        { title: 'Padmanabha Pahi', composer: 'Swathi Thirunal' }
      ],
      worldIntro: 1
    },
    {
      id: 'madhyamavati',
      rank: 12,
      name: 'Madhyamavati',
      fullName: 'Madhyamavati',
      type: 'Janya',
      difficulty: 'Easy',
      melakartaNo: null,
      parentMelakarta: 'Kharaharapriya (22nd Melakarta)',
      arohanam: ['S', 'R2', 'M1', 'P', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'P', 'M1', 'R2', 'S'],
      structureType: 'Audava-Audava (5-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Peaceful, auspicious, concluding',
      explanationEn: 'A bright, refreshing 5-note raga omitting Ga and Da. Traditionally sung at the close of concerts for calm completeness.',
      explanationTa: 'கரஹரப்ரியா (22) ஜன்ய ராகம். க, த இல்லாத ஐந்து ஸ்வர ராகம். கச்சேரிகளின் முடிவில் மங்களமாகப் பாடப்படும் ராகம்.',
      signatureHint: 'No Ga and no Da: S R₂ M₁ P N₂ Ṡ.',
      gamakaNote: 'Sweet upward push from R₂ to M₁ and resting softly on P and N₂.',
      compositions: [
        { title: 'Rama Katha Sudharasa', composer: 'Tyagaraja' },
        { title: 'Adathu Asangathu Vaa', composer: 'Oothukkadu Venkata Kavi' }
      ],
      worldIntro: 1
    },
    {
      id: 'shanmukhapriya',
      rank: 13,
      name: 'Shanmukhapriya',
      fullName: 'Shanmukhapriya',
      type: 'Melakarta',
      difficulty: 'Medium',
      melakartaNo: 56,
      parentMelakarta: '56th Melakarta (Self)',
      arohanam: ['S', 'R2', 'G2', 'M2', 'P', 'D1', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D1', 'P', 'M2', 'G2', 'R2', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Dramatic, intense, regal',
      explanationEn: 'The 56th Melakarta featuring the vivid pairing of G₂ (Sadharana Ga) with sharp M₂ (Prati Ma), creating rich emotional tension.',
      explanationTa: '56-வது மேளகர்த்தா ராகம். க₂ மற்றும் ப்ரதி மத்யமம் (ம₂) இணைந்து ஆழமான, நாடகத்தன்மை கொண்ட கம்பீரமான உணர்வைத் தரும் ராகம்.',
      signatureHint: 'Features G₂ + M₂ + D₁ + N₂.',
      gamakaNote: 'Strong emphasis on G₂–M₂–P and N₂–D₁–P shapes Shanmukhapriya’s unforgettable signature.',
      compositions: [
        { title: 'Mari Mari Ninne', composer: 'Tyagaraja' },
        { title: 'Siddhi Vinayakam', composer: 'Muthuswami Dikshitar' }
      ],
      worldIntro: 4
    },
    {
      id: 'charukesi',
      rank: 14,
      name: 'Charukesi',
      fullName: 'Charukesi',
      type: 'Melakarta',
      difficulty: 'Medium',
      melakartaNo: 26,
      parentMelakarta: '26th Melakarta (Self)',
      arohanam: ['S', 'R2', 'G3', 'M1', 'P', 'D1', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D1', 'P', 'M1', 'G3', 'R2', 'S'],
      structureType: 'Sampurna (7-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Bittersweet, lyrical, tender',
      explanationEn: 'The 26th Melakarta blends a bright lower half (like Shankarabharanam: R₂ G₃ M₁) with a poignant upper half (D₁ N₂).',
      explanationTa: '26-வது மேளகர்த்தா ராகம். கீழ்ப்பகுதியில் (ரி₂ க₃ ம₁) ஒளியும், மேற்பகுதியில் (த₁ நி₂) உருக்கமும் இணைந்த அழகான ராகம்.',
      signatureHint: 'Bright lower half (G₃) meets plaintive upper half (D₁ N₂).',
      gamakaNote: 'Notice the sudden emotional shift when crossing Pa into D₁ and N₂.',
      compositions: [
        { title: 'Adamodi Galade', composer: 'Tyagaraja' },
        { title: 'Kripaya Palaya', composer: 'Swathi Thirunal' }
      ],
      worldIntro: 4
    },
    {
      id: 'anandabhairavi',
      rank: 15,
      name: 'Anandabhairavi',
      fullName: 'Anandabhairavi',
      type: 'Janya',
      difficulty: 'Medium',
      melakartaNo: null,
      parentMelakarta: 'Natabhairavi (20th Melakarta)',
      arohanam: ['S', 'G2', 'R2', 'G2', 'M1', 'P', 'D2', 'P', 'S2'],
      avarohanam: ['S2', 'N2', 'D2', 'P', 'M1', 'G2', 'R2', 'S'],
      structureType: 'Vakra Bhashanga',
      bhashanga: true,
      vakra: true,
      mood: 'Warm, folk-like, blissful',
      explanationEn: 'A treasured vakra (zigzag) rakti raga celebrated by Syama Sastri. Its gentle S–G₂–R₂–G₂ curve feels comforting and joyous.',
      explanationTa: 'நடபைரவி (20) ஜன்ய வக்ர பாஷாங்க ராகம். ஸ–க₂–ரி₂–க₂ என்ற அழகிய வளைவுப் போக்கும், இதமான பக்தி உணர்வும் கொண்ட ராகம்.',
      signatureHint: 'Zigzag ascent: S G₂ R₂ G₂ M₁ P D₂ P Ṡ.',
      gamakaNote: 'Rests lovingly on G₂ and P with subtle occasional D₁ touches in traditional phrases.',
      compositions: [
        { title: 'Marivere Gati', composer: 'Syama Sastri' },
        { title: 'O Jagadamba', composer: 'Syama Sastri' }
      ],
      worldIntro: 4
    },
    {
      id: 'kapi',
      rank: 16,
      name: 'Kapi',
      fullName: 'Kapi',
      type: 'Janya',
      difficulty: 'Medium',
      melakartaNo: null,
      parentMelakarta: 'Kharaharapriya (22nd Melakarta)',
      arohanam: ['S', 'R2', 'M1', 'P', 'N3', 'S2'],
      avarohanam: ['S2', 'N2', 'D2', 'N2', 'P', 'M1', 'G2', 'R2', 'S'],
      structureType: 'Audava-Vakra Sampurna Bhashanga',
      bhashanga: true,
      vakra: true,
      mood: 'Devotional, playful, expressive',
      explanationEn: 'A lush bhashanga raga that ascends with N₃ and winds downward through N₂ D₂ N₂ P. Famous for Krishna devotionals and thillanas.',
      explanationTa: 'கரஹரப்ரியா (22) ஜன்ய வக்ர பாஷாங்க ராகம். ஆரோகணத்தில் நி₃-வும் அவரோகணத்தில் நி₂ த₂ நி₂ ப என்ற அழகிய வக்ரப் போக்கும் உள்ளது.',
      signatureHint: 'Uses N₃ ascending and N₂ D₂ N₂ P descending.',
      gamakaNote: 'Rich chromatic charm comes from controlled bhashanga touches taught directly by a guru.',
      compositions: [
        { title: 'Jagadodharana', composer: 'Purandara Dasa' },
        { title: 'Inta Sowkhyamani', composer: 'Tyagaraja' }
      ],
      worldIntro: 4
    },
    {
      id: 'abheri',
      rank: 17,
      name: 'Abheri',
      fullName: 'Abheri',
      type: 'Janya',
      difficulty: 'Medium',
      melakartaNo: null,
      parentMelakarta: 'Kharaharapriya (22nd Melakarta)',
      arohanam: ['S', 'G2', 'M1', 'P', 'N2', 'S2'],
      avarohanam: ['S2', 'N2', 'D2', 'P', 'M1', 'G2', 'R2', 'S'],
      structureType: 'Audava-Sampurna',
      bhashanga: false,
      vakra: false,
      mood: 'Sweet, heart-melting, luminous',
      explanationEn: 'An Audava–Sampurna janya raga: skips Ri and Da going up (S G₂ M₁ P N₂ Ṡ) and plays all 7 notes with D₂ coming down.',
      explanationTa: 'கரஹரப்ரியா (22) ஜன்ய ராகம். ஆரோகணத்தில் ரி, த இல்லாமல் 5 ஸ்வரங்களும், அவரோகணத்தில் 7 ஸ்வரங்களும் வரும் நெஞ்சை உருக்கும் ராகம்.',
      signatureHint: 'Ascends 5 notes (no R, D); descends all 7 with D₂.',
      gamakaNote: 'Note: modern concert Abheri uses D₂ (Kharaharapriya). Listen for G₂–M₁–P–N₂–Ṡ.',
      compositions: [
        { title: 'Nagumomu', composer: 'Tyagaraja' },
        { title: 'Bhajare Re Manasa', composer: 'Mysore Vasudevachar' }
      ],
      worldIntro: 4
    },
    {
      id: 'suddha-saveri',
      rank: 18,
      name: 'Suddha Saveri',
      fullName: 'Suddha Saveri',
      type: 'Janya',
      difficulty: 'Easy',
      melakartaNo: null,
      parentMelakarta: 'Dheera Shankarabharanam (29th Melakarta)',
      arohanam: ['S', 'R2', 'M1', 'P', 'D2', 'S2'],
      avarohanam: ['S2', 'D2', 'P', 'M1', 'R2', 'S'],
      structureType: 'Audava-Audava (5-note)',
      bhashanga: false,
      vakra: false,
      mood: 'Bright, crisp, morning freshness',
      explanationEn: 'An energetic 5-note raga omitting Ga and Ni (S R₂ M₁ P D₂ Ṡ). Compare it with Mohanam (which omits Ma instead of Ga!).',
      explanationTa: 'சங்கராபரணத்தின் ஜன்ய ராகம். க, நி இல்லாத ஐந்து ஸ்வர ராகம். புத்துணர்ச்சியும் தெளிவும் நிறைந்த காலை நேர ராகம்.',
      signatureHint: 'No Ga and no Ni: S R₂ M₁ P D₂ Ṡ.',
      gamakaNote: 'Crisp R₂–M₁ and D₂–Ṡ leaps give Suddha Saveri a sparkling, temple-morning clarity.',
      compositions: [
        { title: 'Darini Telusukonti', composer: 'Tyagaraja' },
        { title: 'Sri Jalandharam', composer: 'Muthuswami Dikshitar' }
      ],
      worldIntro: 1
    },
    {
      id: 'saveri',
      rank: 19,
      name: 'Saveri',
      fullName: 'Saveri',
      type: 'Janya',
      difficulty: 'Hard',
      melakartaNo: null,
      parentMelakarta: 'Mayamalavagowla (15th Melakarta)',
      arohanam: ['S', 'R1', 'M1', 'P', 'D1', 'S2'],
      avarohanam: ['S2', 'N3', 'D1', 'P', 'M1', 'G3', 'R1', 'S'],
      structureType: 'Audava-Sampurna',
      bhashanga: false,
      vakra: false,
      mood: 'Pleading, deeply compassionate',
      explanationEn: 'An advanced rakti raga from Mayamalavagowla. It omits Ga and Ni ascending (S R₁ M₁ P D₁ Ṡ) and unveils all 7 swaras descending.',
      explanationTa: 'மாயாமாளவகௌள (15) ஜன்ய ராகம். ஆரோகணத்தில் க, நி இல்லாத 5 ஸ்வரங்களும், அவரோகணத்தில் 7 ஸ்வரங்களும் வரும் கருணை நிறைந்த ராகம்.',
      signatureHint: '5 notes up with R₁ & D₁; all 7 down with N₃ & G₃.',
      gamakaNote: 'Intense pathos emerges from delicate oscillation on R₁, D₁, and downward glides from G₃.',
      compositions: [
        { title: 'Shankari Samkuru', composer: 'Syama Sastri' },
        { title: 'Kanakasaila (Swarajati)', composer: 'Syama Sastri' }
      ],
      worldIntro: 4
    },
    {
      id: 'begada',
      rank: 20,
      name: 'Begada',
      fullName: 'Begada',
      type: 'Janya',
      difficulty: 'Hard',
      melakartaNo: null,
      parentMelakarta: 'Dheera Shankarabharanam (29th Melakarta)',
      arohanam: ['S', 'G3', 'R2', 'G3', 'M1', 'P', 'D2', 'N2', 'D2', 'P', 'S2'],
      avarohanam: ['S2', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
      structureType: 'Vakra Bhashanga',
      bhashanga: true,
      vakra: true,
      mood: 'Grand, dramatic, ornate',
      explanationEn: 'One of Carnatic music’s most intricate ragas, prized for its zigzag ascent, contrasting N₂/N₃ usage, and expressive kampita gamakas.',
      explanationTa: 'சங்கராபரணத்தின் வக்ர பாஷாங்க ஜன்ய ராகம். ஆரோகணத்தில் நி₂ மற்றும் அவரோகணத்தில் நி₃ இணைந்து, கம்பீத கமகங்களுடன் கம்பீரமாக ஒலிக்கிறது.',
      signatureHint: 'Complex zigzag ascent with N₂ up and N₃ down.',
      gamakaNote: 'Authentic Begada relies heavily on shaking gamakas around G₃, M₁, and D₂—best absorbed with verified vocal recordings.',
      compositions: [
        { title: 'Nadopasana', composer: 'Tyagaraja' },
        { title: 'Vallabha Nayakasya', composer: 'Muthuswami Dikshitar' }
      ],
      worldIntro: 4
    }
  ]);

  const RAGA_BY_ID = Object.freeze(
    APPROVED_RAGAS.reduce((acc, r) => {
      acc[r.id] = r;
      return acc;
    }, {})
  );

  function formatSwaras(arr) {
    return (arr || []).map((code) => (SWARA_META[code] ? SWARA_META[code].label : code)).join(' ');
  }

  function getUniqueSwaras(raga) {
    const set = new Set([...raga.arohanam, ...raga.avarohanam]);
    // Normalize S2 to S for set comparison
    if (set.has('S2')) {
      set.delete('S2');
      set.add('S');
    }
    const order = ['S', 'R1', 'R2', 'G2', 'G3', 'M1', 'M2', 'P', 'D1', 'D2', 'N2', 'N3'];
    return order.filter((k) => set.has(k));
  }

  function assertApprovedRaga(ragaIdOrName) {
    const key = String(ragaIdOrName || '').trim().toLowerCase();
    const match = APPROVED_RAGAS.find(
      (r) => r.id === key || r.name.toLowerCase() === key || r.fullName.toLowerCase() === key
    );
    return match || null;
  }

  SL.SWARA_META = SWARA_META;
  SL.SAPTA_SWARAS = SAPTA_SWARAS;
  SL.AUDIO_REGISTRY = AUDIO_REGISTRY;
  SL.APPROVED_RAGAS = APPROVED_RAGAS;
  SL.RAGA_BY_ID = RAGA_BY_ID;
  SL.formatSwaras = formatSwaras;
  SL.getUniqueSwaras = getUniqueSwaras;
  SL.assertApprovedRaga = assertApprovedRaga;
})(window.SwaraLokam);
