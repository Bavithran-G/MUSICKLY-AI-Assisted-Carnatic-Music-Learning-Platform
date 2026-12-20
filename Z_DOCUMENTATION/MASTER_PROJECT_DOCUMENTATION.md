# MUSICKLY
## Product Requirements, Functional Specification & Technical Architecture

**Tagline:** Learn. Sing. Play. Perfect.

**Product category:** Interactive Carnatic Music Learning & Practice Platform  
**Project type:** Web-based music education application with audio intelligence and hardware integration  
**Development team:** 2 developers  
**Primary focus:** Making Carnatic music education interactive, practical, engaging and accessible.

**Document status:** Product vision and development blueprint  
**Version:** 1.0

---

# 1. PROJECT OVERVIEW

## 1.1 What is MUSICKLY?

MUSICKLY is an interactive Carnatic music learning and practice platform designed to help beginners learn, understand, practice and experience Indian classical music through technology.

Unlike conventional music-learning platforms that primarily deliver lessons and theoretical content, MUSICKLY focuses on practical learning.

Students should be able to:
- Learn Carnatic music concepts in a structured order.
- Practice vocal exercises every day.
- Identify their comfortable singing pitch.
- Receive real-time pitch feedback.
- Play swaras using a virtual or physical piano.
- Detect incorrect notes while practicing.
- Participate in musical quizzes and challenges.
- Track their learning progress.
- Develop confidence through consistent practice.

MUSICKLY combines music education, interactive audio processing, gamification and hardware integration into one platform.

## 1.2 Problem Statement

Traditional Indian classical music education lacks accessible and engaging digital learning platforms.

Most existing music applications primarily focus on Western music, leaving a gap in structured Carnatic music education.

Beginners often struggle with:
- Pitch recognition.
- Maintaining accurate swaras.
- Understanding ragas.
- Learning the correct order of musical exercises.
- Practicing without continuous teacher supervision.
- Identifying their own mistakes.
- Maintaining interest and consistency.

Limited access to music teachers and less engaging traditional learning methods also affect the interest of younger generations in Tamil Isai and Indian classical music.

MUSICKLY aims to address these challenges by providing a structured, interactive and technology-assisted Carnatic music learning experience.

## 1.3 Vision

To make Carnatic music learning accessible, enjoyable and practical for everyone while preserving and promoting traditional Indian classical music.

## 1.4 Mission

To transform conventional music learning into an interactive experience where students learn concepts, listen to examples, perform exercises, receive feedback and improve continuously.

## 1.5 Core Product Philosophy

**MUSICKLY is not just an online music course. It is a Carnatic music practice companion.**

Every concept introduced to a student should be followed by a practical activity.

The fundamental learning cycle is:

LEARN → LISTEN → PERFORM → RECEIVE FEEDBACK → PLAY → IMPROVE

The application should encourage students to spend time actively practicing music rather than passively watching lessons.

---

# 2. TARGET USERS

## Primary Users: Beginners

Students who:
- Have little or no prior knowledge of Carnatic music.
- Want to learn basic swaras.
- Need help identifying pitch.
- Want to practice independently.
- Need structured guidance.

## Secondary Users: Intermediate Learners

Students who:
- Already know basic varisais.
- Want to improve pitch accuracy.
- Want to understand ragas and talas.
- Need consistent practice.
- Want to explore interactive musical exercises.

## Future Users

- Music teachers.
- Carnatic music academies.
- Parents monitoring student progress.
- Advanced learners interested in musical analysis.

---

# 3. COMPLETE PRODUCT MODULES

MUSICKLY is organized into six primary modules.

1. Shruti Check – Vocal warm-up and pitch calibration.
2. Daily Sadhana – Daily Carnatic practice.
3. Music Academy – Structured learning curriculum.
4. Swara Playground – Interactive virtual piano.
5. MUSICKLY Games – Gamified music learning.
6. Hardware Integration – Real-time piano-based swara detection.

Additional modules include student analytics, audio comparison and an intelligent music assistant.

---

# 4. MODULE 1: SHRUTI CHECK

## 4.1 Objective

Shruti Check is the student's first activity before beginning daily vocal practice.

It helps students identify a comfortable tonic (Sa), understand their current pitch and perform basic vocal warm-up exercises.

The purpose is to prepare the student musically before beginning the day's practice.

## 4.2 Student Information

During initial setup, collect:

- Age or age group.
- Preferred vocal range.
- Previous music-learning experience.
- Preferred tonic, if known.
- Optional gender information for personalization and analytics.

Important: The application must not automatically determine a person's correct Sa based only on gender or age. Every individual has a different comfortable vocal range.

## 4.3 Functional Flow

### Step 1: Student Setup

The student enters their basic profile information.

### Step 2: Find Your Sa

1. The application plays a reference Sa.
2. A Tanpura or reference drone can accompany the note.
3. The student attempts to sing along.
4. The microphone captures their voice.
5. The application estimates the fundamental frequency.
6. The student can adjust the tonic to a comfortable pitch.

### Step 3: Live Shruti Meter

Display a tuner-like interface.

The interface should contain:

- Detected frequency in Hz.
- Current swara.
- Expected reference pitch.
- Pitch deviation.
- Flat / In Tune / Sharp indication.
- Pitch stability.
- Duration for which the student holds the note.

### Step 4: Sa Stability Challenge

Ask the student to hold Sa steadily for approximately 5–10 seconds.

Evaluate:
- Pitch stability.
- Deviation from the selected reference.
- Duration of sustained singing.

### Step 5: Completion Report

Example:

"Your Sa is stable. You're ready for today's practice!"

The report may include:
- Selected tonic.
- Average detected pitch.
- Time spent in tune.
- Stability score.
- Warm-up completion status.

## 4.4 Additional Features

- Tanpura accompaniment.
- Sa holding challenge.
- Pitch stability visualization.
- Daily warm-up history.
- Personalized reference pitch.
- Voice practice progress.

## 4.5 Technical Requirements

- Microphone access.
- Audio input processing.
- Fundamental frequency estimation.
- Pitch comparison.
- Real-time visualization.

Suggested algorithms: YIN or pYIN.

Note: Shruti Check is a musical warm-up tool, not a medical throat-cleaning or voice-health diagnostic system.

---

# 5. MODULE 2: DAILY SADHANA

## 5.1 Objective

Daily Sadhana is the regular practice section of MUSICKLY.

It encourages students to practice fundamental Carnatic exercises consistently instead of learning concepts only through theory.

## 5.2 Practice Curriculum

The exercises should be introduced progressively.

### Level 1: Sarali Varisai

Basic ascending and descending swara exercises.

### Level 2: Janta Varisai

Exercises involving repeated swaras.

### Level 3: Mel Sthayi Varisai

Exercises that introduce higher octave swaras.

### Level 4: Mandra Sthayi Varisai

Exercises that introduce lower octave swaras.

### Level 5: Dhattu Varisai

Exercises involving different swara sequences and jumps.

### Level 6: Alankaram

Exercises based on different tala structures.

### Level 7: Geetham

Introduction to basic Carnatic compositions.

The exact exercise sequence, notation and reference recordings should be curated and reviewed by a knowledgeable Carnatic music teacher.

## 5.3 Daily Practice Flow

1. Student opens Daily Sadhana.
2. Application displays the day's recommended exercise.
3. Student views swara notation.
4. Application plays a reference demonstration.
5. Student listens.
6. Student sings or plays the exercise.
7. System detects the performed notes.
8. Correct notes are highlighted.
9. Incorrect notes are identified.
10. Student receives a performance report.

## 5.4 Swara-by-Swara Tracking

Example exercise:

S R G M | P D N S

Expected result:

| Swara | Result |
|---|---|
| Sa | Correct |
| Ri | Correct |
| Ga | Sour note |
| Ma | Correct |
| Pa | Correct |
| Dha | Correct |
| Ni | Correct |
| Sa | Correct |

The application must identify the exact swara where the student makes a mistake.

A simple overall accuracy score is not sufficient.

## 5.5 Performance Feedback

Display:

- Total swaras attempted.
- Correct swaras.
- Incorrect swaras.
- Pitch accuracy.
- Exercise completion.
- Time taken.
- Areas requiring improvement.

## 5.6 Daily Practice Recommendations

The application should eventually recommend exercises based on previous mistakes.

Example:

If a student repeatedly struggles with Ga, the application can recommend additional Ga-focused exercises.

This makes Daily Sadhana personalized rather than identical for every student.

---

# 6. MODULE 3: STRUCTURED MUSIC ACADEMY

## 6.1 Objective

Music Academy is the educational backbone of MUSICKLY.

It provides a structured curriculum that guides students from basic musical concepts to more advanced Carnatic music knowledge.

The learning order must be clear.

Students should not randomly jump between lessons without understanding the prerequisites.

## 6.2 Proposed Learning Roadmap

### LEVEL 1 – Musical Foundations

Topics:
- Introduction to Carnatic music.
- What is Shruti?
- What is Swara?
- Sapta Swaras.
- Introduction to Tala.
- Understanding the importance of Sa.

Practical activities:
- Listen to seven basic swaras.
- Identify swaras.
- Match swaras with piano keys.
- Basic ear-training exercises.

### LEVEL 2 – Basic Swara Exercises

Topics:
- Sarali Varisai.
- Janta Varisai.
- Mel Sthayi Varisai.
- Mandra Sthayi Varisai.
- Dhattu Varisai.

Practical activities:
- Sing exercises.
- Play exercises on the virtual piano.
- Detect incorrect swaras.
- Complete sequence challenges.

### LEVEL 3 – Tala and Alankaram

Topics:
- Introduction to Sapta Talas.
- Tala structure.
- Angas of Tala.
- Alankaram.
- Rhythm counting.

Practical activities:
- Clap tala patterns.
- Follow rhythm cycles.
- Complete rhythm challenges.
- Match swara sequences to tala patterns.

### LEVEL 4 – First Compositions

Topics:
- Geetham.
- Swarajati.
- Introduction to Varnam.

Practical activities:
- Listen to compositions.
- Learn small musical phrases.
- Practice with reference audio.
- Compare student and reference performances.

### LEVEL 5 – Raga Exploration

Topics:
- Introduction to Raga.
- Arohanam.
- Avarohanam.
- Raga characteristics.
- Swara combinations.
- Introduction to Gamakas.

Practical activities:
- Identify ragas.
- Recognize ascending and descending patterns.
- Listen to raga examples.
- Find swaras belonging to a selected raga.

### LEVEL 6 – Musical Appreciation

Topics:
- Great Carnatic composers.
- Famous compositions.
- Meaning of songs.
- Musical expressions.
- Navarasa.
- Cultural importance of Carnatic music.

Practical activities:
- Listen to compositions.
- Identify musical expressions.
- Match compositions with emotional themes.
- Explore composers and their contributions.

## 6.3 Standard Lesson Structure

Every lesson must follow the same learning cycle.

**1. Learn**

Explain one small concept through simple text, images or animations.

**2. Listen**

Play an audio demonstration.

**3. Perform**

Ask the student to sing or play the concept.

**4. Receive Feedback**

Analyze their performance and highlight mistakes.

**5. Play**

Provide a quiz or musical mini-game based on the lesson.

**6. Unlock**

Award completion status and unlock the next eligible lesson.

## 6.4 Lesson Management

Each lesson should contain:

- Lesson title.
- Level.
- Topic description.
- Prerequisites.
- Learning objectives.
- Reference audio.
- Swara notation.
- Practice activity.
- Quiz.
- Completion criteria.

Lessons should be modular so new topics can be added without modifying the core application.

---

# 7. MODULE 4: SWARA PLAYGROUND

## 7.1 Objective

Swara Playground is an interactive musical space where students can experiment with swaras and understand their relationship with actual musical sounds.

It should encourage exploration rather than structured learning alone.

## 7.2 Virtual Piano

Provide an interactive piano keyboard inside the application.

Features:
- Play piano keys.
- Display swara labels.
- Display corresponding Western note names where useful.
- Change tonic settings.
- Play ascending and descending swaras.
- Display detected frequency.
- Play Tanpura accompaniment.
- Use a metronome.

## 7.3 Swara Explorer

When a student selects a swara, display:

- Swara name.
- Corresponding keyboard key.
- Frequency based on the selected tonic and octave.
- Audio playback.
- Position within a selected raga, where applicable.

## 7.4 Practice Mode

Students should be able to:
- Play Sarali Varisai.
- Play Janta Varisai.
- Practice Alankaram.
- Experiment with different swara sequences.
- Listen to individual swaras.
- Practice at different tempos.

## 7.5 Important Technical Consideration

Carnatic swaras are relative to the tonic.

The application should not assume that one fixed piano key represents Sa for every student.

The mapping between keyboard notes and swaras must be calculated using the selected tonic and the chosen raga's swara structure.

---

# 8. MODULE 5: MUSICKLY GAMES

## 8.1 Objective

Gamification makes learning enjoyable and encourages students to spend more time actively interacting with Carnatic music.

Games must be connected to concepts that students have already learned.

## 8.2 Game 1 – Find the Sour Note

**Objective:** Identify an incorrect swara in a musical sequence.

Flow:
1. Display or play a sequence.
2. Introduce one intentionally incorrect swara.
3. Ask the student to identify the incorrect note.
4. Student selects the answer.
5. Display the correct answer and explanation.

Difficulty:
- Beginner: One incorrect note in a short sequence.
- Intermediate: Multiple notes and longer sequences.
- Advanced: More complex melodic phrases.

## 8.3 Game 2 – What's Next?

Display a swara sequence.

Example:

S R G M ?

Ask the student to identify the next swara.

The exercise can include ascending, descending and more complex sequences.

## 8.4 Game 3 – Swara Detective

Play an audio note and ask the student to identify the swara.

This improves musical listening and pitch recognition.

## 8.5 Game 4 – Raga Hunter

Play a musical phrase and ask the student to identify the raga from available options.

The game should use ragas that the student has already studied.

## 8.6 Game 5 – Tala Master

Play a rhythm and ask students to:
- Identify the tala.
- Count beats.
- Tap the correct rhythm.
- Recognize the cycle.

## 8.7 Game 6 – Navarasa Explorer

Introduce the nine traditional emotional expressions:

- Shringara.
- Hasya.
- Karuna.
- Raudra.
- Veera.
- Bhayanaka.
- Bibhatsa.
- Adbhuta.
- Shanta.

Ask students to associate musical examples or compositions with an intended emotional expression.

The game should acknowledge that emotional interpretation can be subjective.

## 8.8 Gamification System

Proposed features:
- XP points.
- Daily challenges.
- Learning streaks.
- Achievement badges.
- Level progression.
- Game difficulty.
- Personal best scores.
- Unlockable challenges.

Gamification must reward learning and practice, not just time spent in the application.

---

# 9. MODULE 6: HARDWARE INTEGRATION – REAL-TIME SWARA COACH

## 9.1 Objective

This is one of MUSICKLY's signature technical features.

The application connects to an external piano through a computer and analyzes the notes played by the student.

The objective is to make physical piano practice interactive.

Students should see the expected swara, play it on their real piano and immediately receive feedback.

## 9.2 Hardware Setup

Required:
- Digital piano or MIDI-compatible keyboard.
- USB MIDI connection or suitable MIDI interface.
- Computer.
- MUSICKLY application.

Preferred implementation: USB MIDI keyboard.

## 9.3 Practice Flow

1. Student opens Hardware Practice Studio.
2. Application detects the connected MIDI device.
3. Student selects an exercise.
4. Expected swara sequence is displayed.
5. Current expected swara is highlighted.
6. Student plays the physical piano.
7. MIDI input is captured.
8. System identifies the played note.
9. System compares it with the expected swara.
10. Correct or incorrect feedback is displayed.
11. A feedback sound is played.
12. Application moves to the next swara.
13. At the end, the student receives an accuracy report.

## 9.4 Example

Expected sequence:

S R G M | P D N S

If the expected swara is Ga but the student plays Ri:

- Highlight the incorrect note.
- Display "Wrong Swara – Expected Ga".
- Play a gentle incorrect-note sound.
- Allow the student to retry.
- Move forward when the note is correctly played.

## 9.5 Real-Time Interface

The interface should contain:

- Connection status.
- Current exercise.
- Expected swara.
- Played swara.
- Keyboard visualization.
- Correct/wrong indication.
- Exercise progress.
- Accuracy report.

## 9.6 Technical Architecture

Physical Piano → USB MIDI → MIDI Input Handler → Note Identification → Swara Mapping → Expected vs Actual Comparison → Feedback Engine → Frontend Display.

## 9.7 MIDI-Based Detection

MIDI provides note information directly.

The system can receive:
- MIDI note number.
- Note velocity.
- Note-on event.
- Note-off event.
- Timestamp.

The system converts the MIDI note number into its corresponding frequency and compares it with the expected note.

The selected tonic and exercise configuration determine the expected swara.

## 9.8 Important Distinction

MIDI detection and microphone-based pitch detection are two separate processing systems.

**Piano mode:**
Uses MIDI events to identify the pressed key.

**Vocal mode:**
Uses microphone input and audio-processing algorithms to estimate the sung fundamental frequency.

MIDI tells the application which key was pressed. It does not measure the student's vocal pitch.

## 9.9 Future Hardware Enhancements

- Physical piano connection diagnostics.
- Multiple instrument support.
- Recording practice sessions.
- Keyboard performance history.
- Advanced note timing analysis.
- Combined vocal and instrumental exercises.

---

# 10. ADDITIONAL PRODUCT FEATURES

These are proposed enhancements beyond the initial six modules.

## 10.1 Personal Music Progress Report

Display:
- Total practice time.
- Daily practice streak.
- Lessons completed.
- Swara accuracy.
- Frequently missed swaras.
- Exercise performance.
- Weekly improvement.

Example:

"Your Ri accuracy improved from 72% to 91% this week."

## 10.2 Listen & Compare

Students record their singing.

The application presents:
1. Teacher/reference recording.
2. Student recording.

Display their pitch contours together.

Students can visually compare:
- Pitch differences.
- Timing differences.
- Stability.
- Melodic deviations.

## 10.3 AI Music Buddy

An intelligent assistant that answers questions based on MUSICKLY's learning content.

Example questions:
- What is the difference between Sarali and Janta Varisai?
- Explain Mayamalavagowla.
- Why is Sa important?
- Give me another practice exercise.
- Test my knowledge of the seven swaras.

Future implementation should use a curated Carnatic music knowledge base to reduce inaccurate explanations.

---

# 11. COMPLETE USER JOURNEY

MUSICKLY should provide a continuous learning experience rather than making the modules feel like separate applications.

## 11.1 Initial Onboarding

1. Student opens MUSICKLY.
2. Creates an account.
3. Enters basic profile information.
4. Selects learning experience level.
5. Completes initial tonic setup.
6. Gets access to the learning dashboard.

## 11.2 Daily Learning Journey

The recommended daily journey is:

**Step 1 – Shruti Check**

The student establishes their tonic and performs a short vocal warm-up.

**Step 2 – Daily Sadhana**

The student practices the day's recommended Carnatic exercises.

**Step 3 – Music Academy**

The student continues their structured lesson.

**Step 4 – Practical Activity**

The student performs the concept through singing or piano.

**Step 5 – Swara Playground**

The student explores musical notes and practices independently.

**Step 6 – MUSICKLY Games**

The student completes a short quiz or challenge based on the lesson.

**Step 7 – Progress Report**

The application records the performance and updates the student's progress.

## 11.3 Recommended Home Dashboard

The home dashboard should contain:

- Welcome message.
- Today's learning path.
- Shruti Check.
- Daily Sadhana.
- Continue Learning.
- Music Academy.
- Swara Playground.
- Hardware Practice Studio.
- Games and Challenges.
- Practice streak.
- XP points.
- Progress summary.

The most important actions should be immediately accessible.

---

# 12. TECHNICAL ARCHITECTURE

## 12.1 Proposed Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| UI styling | Tailwind CSS |
| Backend | Python + FastAPI |
| Database | Supabase / PostgreSQL |
| Authentication | Supabase Auth |
| Audio processing | Librosa |
| Vocal pitch detection | YIN / pYIN |
| MIDI processing | Web MIDI API or Python Mido |
| Audio playback | Web Audio API |
| Charts | Recharts |
| Deployment | Vercel + suitable Python backend hosting |

This is the proposed stack, not an already finalized implementation.

## 12.2 High-Level Architecture

The application is divided into five major layers.

### Layer 1 – Presentation Layer

React frontend.

Responsibilities:
- User interface.
- Dashboard.
- Lesson display.
- Virtual piano.
- Shruti meter.
- Practice interface.
- Game interface.
- Progress visualization.

### Layer 2 – Application Layer

FastAPI backend.

Responsibilities:
- User management.
- Lesson management.
- Exercise management.
- Progress tracking.
- Score calculations.
- Game management.
- Learning recommendations.

### Layer 3 – Audio and MIDI Processing Layer

Responsibilities:
- Microphone audio processing.
- Fundamental frequency estimation.
- MIDI input handling.
- Note identification.
- Swara mapping.
- Expected vs actual comparison.

### Layer 4 – Data Layer

PostgreSQL database.

Responsibilities:
- User profiles.
- Lessons.
- Exercises.
- Swara sequences.
- Practice history.
- Performance results.
- Game scores.
- User progress.

### Layer 5 – Content Layer

Responsibilities:
- Carnatic music curriculum.
- Swara notation.
- Reference recordings.
- Raga information.
- Tala information.
- Game question bank.

## 12.3 Architecture Diagram

User Interface  
↓  
React Frontend  
↓  
Application API (FastAPI)  
↓  
Business Logic and Learning Engine  
↓  
Audio / MIDI Processing Services  
↓  
PostgreSQL Database

Audio and MIDI processing can also communicate directly with the frontend when real-time interaction requires low latency.

The architecture should avoid sending every individual MIDI event to the backend. Local processing is preferable for immediate feedback.

---

# 13. CORE AUDIO PROCESSING LOGIC

## 13.1 Vocal Pitch Detection

Input: Student's microphone audio.

Processing:

1. Capture audio.
2. Divide audio into short frames.
3. Apply necessary filtering.
4. Estimate fundamental frequency.
5. Compare detected pitch against selected tonic.
6. Convert the relative pitch into a swara.
7. Calculate deviation.
8. Display feedback.

Suggested algorithm: YIN or pYIN.

## 13.2 Frequency Calculation

For an equal-tempered reference system:

f = fSa × 2^(n/12)

Where:
- f = expected frequency.
- fSa = selected tonic frequency.
- n = semitone distance from Sa.

This provides a starting point for mapping keyboard notes and pitch references.

Carnatic music uses relative swara positions and gamakas, so the application should support raga-specific note mappings and must not treat all melodic behavior as fixed equal-tempered piano notes.

## 13.3 Pitch Deviation

Calculate deviation in cents:

Cents = 1200 × log2(fDetected / fExpected)

The application can use configurable tolerances.

Example initial configuration:

- Within ±20 cents: In Tune.
- Beyond ±20 cents: Needs Correction.

These are initial engineering thresholds, not universal Carnatic performance standards. They should be configurable and tested with actual users.

## 13.4 MIDI Note Detection

Input: MIDI event from the physical keyboard.

Processing:

1. Receive MIDI event.
2. Identify note number.
3. Convert note number to frequency.
4. Read expected swara.
5. Convert expected swara to MIDI note number using tonic and octave.
6. Compare expected and played notes.
7. Generate feedback.
8. Update exercise progress.

Important: Handle octave differences, note-on/note-off events, repeated notes and note durations correctly.

## 13.5 Accuracy Calculation

A basic exercise accuracy formula:

Accuracy = (Correct Notes / Total Evaluated Notes) × 100

Advanced scoring can consider:
- Pitch deviation.
- Timing accuracy.
- Note duration.
- Sequence correctness.
- Stability.

Avoid presenting a single score as a complete assessment of musical skill.

---

# 14. PROPOSED DATABASE DESIGN

The following is an initial relational database structure.

## 14.1 Users

| Field | Description |
|---|---|
| user_id | Unique identifier |
| name | Student name |
| email | Account email |
| age_group | Age group |
| experience_level | Beginner / Intermediate |
| preferred_tonic | Selected Sa |
| created_at | Registration date |

## 14.2 Lessons

| Field | Description |
|---|---|
| lesson_id | Unique identifier |
| title | Lesson name |
| level_id | Learning level |
| description | Lesson details |
| content | Lesson content |
| reference_audio | Audio location |
| prerequisites | Required previous lessons |
| order_number | Lesson sequence |

## 14.3 Exercises

| Field | Description |
|---|---|
| exercise_id | Unique identifier |
| lesson_id | Related lesson |
| exercise_name | Exercise title |
| swara_sequence | Expected swara sequence |
| tempo | Practice tempo |
| reference_audio | Demonstration |
| difficulty | Difficulty level |

## 14.4 Practice Sessions

| Field | Description |
|---|---|
| session_id | Unique identifier |
| user_id | Student |
| exercise_id | Practiced exercise |
| session_type | Vocal / Piano |
| start_time | Session start |
| end_time | Session end |
| accuracy | Performance score |

## 14.5 Practice Results

| Field | Description |
|---|---|
| result_id | Unique identifier |
| session_id | Related session |
| expected_swara | Expected note |
| detected_swara | Performed note |
| detected_frequency | Frequency in Hz, when available |
| deviation | Pitch difference |
| is_correct | Correctness |

## 14.6 Games

| Field | Description |
|---|---|
| game_id | Unique identifier |
| game_name | Game title |
| game_type | Game category |
| difficulty | Difficulty |
| related_lesson | Related lesson |

## 14.7 Game Results

| Field | Description |
|---|---|
| result_id | Unique identifier |
| user_id | Student |
| game_id | Game |
| score | Obtained score |
| completed_at | Completion date |

## 14.8 Student Progress

| Field | Description |
|---|---|
| progress_id | Unique identifier |
| user_id | Student |
| lesson_id | Lesson |
| completion_status | Locked / In Progress / Completed |
| best_score | Highest score |
| last_accessed | Last activity |

---

# 15. PROPOSED BACKEND API STRUCTURE

These are suggested API endpoints for implementation.

## Authentication

- POST /auth/register
- POST /auth/login
- GET /auth/profile

## Lessons

- GET /lessons
- GET /lessons/{lesson_id}
- GET /lessons/{lesson_id}/exercises
- POST /lessons/{lesson_id}/complete

## Practice

- POST /practice/start
- POST /practice/result
- GET /practice/history
- GET /practice/recommendations

## Shruti Check

- POST /shruti/session
- POST /shruti/result
- GET /shruti/history

## Games

- GET /games
- GET /games/{game_id}
- POST /games/{game_id}/submit
- GET /games/results

## Progress

- GET /progress/dashboard
- GET /progress/streak
- GET /progress/accuracy

## Important Implementation Note

Real-time audio and MIDI processing should primarily happen locally or through a dedicated real-time processing service.

Do not make the student wait for a normal database request after every note.

The backend should store summarized results and practice history.

---

# 16. DATASET COLLECTION AND RESEARCH

MUSICKLY can use existing Carnatic music datasets for research, algorithm testing and educational content development.

## Recommended Datasets

### 1. Saraga Carnatic Dataset

Useful for:
- Carnatic audio analysis.
- Tonic identification.
- Pitch analysis.
- Swara-related research.
- Melodic phrase exploration.

### 2. Carnatic Varnam Dataset

Useful for:
- Swara sequence analysis.
- Reference notation.
- Learning material.
- Comparing melodic phrases.

### 3. Saraga Carnatic Melody Dataset

Useful for:
- Melody tracking.
- Pitch extraction.
- Reference pitch annotations.

### 4. Indian Music Tonic Dataset

Useful for:
- Tonic identification.
- Understanding reference Sa.
- Pitch calibration research.

### 5. CompMusic Carnatic Corpus

Useful for:
- General Carnatic audio research.
- Raga information.
- Composition analysis.
- Future music classification experiments.

## Important Dataset Strategy

Existing Carnatic vocal datasets cannot directly replace our piano testing data.

We should create our own supplementary piano dataset containing:

- Correct swara recordings.
- Intentionally incorrect swara recordings.
- Different octaves.
- Different tonic settings.
- MIDI note numbers.
- Expected swara labels.
- Detected frequency values, where applicable.

For the first MIDI prototype, a rule-based note comparison algorithm may be sufficient. Machine learning is not compulsory.

All external datasets must be checked for licensing and permitted usage before inclusion in the product.

---

# 17. DEVELOPMENT PRIORITIES

Since the project is being developed by two people, we should prioritize a small number of reliable features.

## PHASE 1 – FUNCTIONAL MVP

Objective: Deliver a working Carnatic music learning application.

Required features:

1. Student profile.
2. Shruti Check.
3. Tonic selection.
4. Sarali Varisai lessons.
5. Janta Varisai lessons.
6. Interactive swara notation.
7. Basic vocal pitch detection.
8. Piano MIDI connection.
9. Correct/wrong note detection.
10. Basic practice reports.
11. Simple dashboard.

Expected outcome:

A student can enter the application, establish their Sa, learn a basic exercise and practice it using their voice or a connected piano with immediate feedback.

## PHASE 2 – INTERACTIVE EXPERIENCE

Features:

1. Virtual piano.
2. More varisai exercises.
3. Swara Detective.
4. Find the Sour Note.
5. What's Next?
6. Daily practice recommendations.
7. XP and streaks.
8. Practice history.
9. Improved accuracy reports.

Expected outcome:

MUSICKLY becomes an engaging daily practice companion.

## PHASE 3 – ADVANCED MUSIC ACADEMY

Features:

1. Raga Hunter.
2. Tala Master.
3. Navarasa Explorer.
4. Listen & Compare.
5. AI Music Buddy.
6. Personalized practice recommendations.
7. Advanced musical analysis.
8. Expanded Carnatic curriculum.

Expected outcome:

MUSICKLY evolves into a comprehensive Carnatic music education platform.

---

# 18. TWO-DEVELOPER TEAM RESPONSIBILITIES

The development should be divided according to expertise.

## Developer 1 – Frontend and Product Experience

Responsibilities:

- React application setup.
- Dashboard.
- Student onboarding.
- Shruti Check interface.
- Lesson interface.
- Daily Sadhana interface.
- Virtual piano.
- Games and challenges.
- Progress dashboard.
- API integration.

## Developer 2 – Backend and Music Intelligence

Responsibilities:

- FastAPI backend.
- Database design.
- User and lesson management.
- Microphone audio processing.
- Vocal pitch detection.
- MIDI connection.
- Swara mapping.
- Sour-note detection.
- Accuracy calculation.
- Practice history.

## Shared Responsibilities

Both developers should work together on:

- API contracts.
- Data models.
- Product design decisions.
- Testing.
- Integration.
- Deployment.
- Documentation.

Both developers must agree on the data formats before implementing individual modules.

---

# 19. IMPORTANT TECHNICAL AND PRODUCT DECISIONS

The following principles must be maintained throughout development.

### 1. Relative Shruti

Sa is not a universally fixed frequency. Each student should be able to select a comfortable tonic.

### 2. Separate Vocal and Piano Detection

Microphone-based vocal analysis and MIDI-based piano analysis must be separate processing pipelines.

### 3. Correct Swara Mapping

Swara mapping must consider the selected tonic, octave and raga configuration.

### 4. Practical Learning First

Every major theoretical lesson should include a corresponding practical activity.

### 5. Real-Time Feedback

Feedback should appear immediately during practice.

### 6. Structured Learning

Students should progress through an educationally meaningful sequence.

### 7. Modular Architecture

Each feature should be independently maintainable and expandable.

### 8. Content Accuracy

Carnatic notation, ragas, talas and exercises should be validated by knowledgeable musicians.

### 9. No Unnecessary Complexity

The initial application should not depend on a large AI model or complex machine-learning infrastructure.

### 10. Measurable Progress

The application should show meaningful improvement rather than simply awarding points.

---

# 20. PRODUCT SUCCESS CRITERIA

MUSICKLY should be evaluated using practical outcomes.

## Functional Success

- Student can complete onboarding.
- Student can establish a tonic.
- Student can access structured lessons.
- Student can practice an exercise.
- System can detect basic pitch deviations.
- Piano can connect successfully.
- Correct and incorrect MIDI notes are identified.
- Practice results are stored.
- Student can view progress.

## Educational Success

- Learning sequence is clear.
- Exercises match the lessons.
- Feedback identifies mistakes.
- Students can repeat exercises.
- Progress is understandable.

## Engagement Success

- Students return for daily practice.
- Students complete challenges.
- Students explore the virtual piano.
- Students continue through the curriculum.

---

# 21. FUTURE EXPANSION IDEAS

After the initial product becomes stable, MUSICKLY can expand into:

- More Carnatic compositions.
- Advanced raga recognition.
- Gamaka analysis.
- Advanced vocal pitch evaluation.
- Tala timing evaluation.
- Teacher dashboards.
- Student-teacher interaction.
- Personalized lesson generation.
- Community challenges.
- Musical competitions.
- Additional Indian classical music traditions.

These features are future possibilities and should not distract from completing the initial MVP.

---

# 22. FINAL PRODUCT DEFINITION

MUSICKLY brings together traditional Carnatic music education and modern interactive technology.

It offers a structured curriculum, guided daily practice, vocal pitch assistance, interactive musical games, a virtual piano and physical piano integration.

Its core objective is to help students move from understanding a musical concept to performing it correctly.

The combination of structured learning, practical exercises and immediate feedback creates an engaging environment for beginners and developing musicians.

**MUSICKLY is designed to make every student an active participant in their musical journey.**

## The Five Signature Features

1. **Shruti Intelligence** – Establish and practice the student's personal Sa.
2. **Live Swara Tracking** – Identify correct and incorrect swaras during practice.
3. **Hardware-Powered Practice** – Connect a physical piano and receive real-time feedback.
4. **Carnatic Mini-Games** – Make musical concepts enjoyable through interactive challenges.
5. **Intelligent Learning Journey** – Guide students through a structured curriculum and personalized practice.

---

# 23. DEVELOPER HANDOVER – WHERE TO START

A new developer joining the MUSICKLY team should understand the following before writing code.

## Product understanding

MUSICKLY is a practical Carnatic music learning platform, not simply a collection of video lessons.

## Core technical understanding

There are two independent note-detection systems:

- Vocal detection: Microphone → Audio processing → Fundamental frequency → Swara mapping.
- Piano detection: MIDI input → MIDI note number → Swara mapping → Expected/actual comparison.

Both should eventually use a common swara-mapping and exercise-evaluation layer.

## Recommended initial implementation order

1. Finalize the frontend and backend project structure.
2. Create the database schema.
3. Implement student onboarding and tonic configuration.
4. Build the basic lesson and exercise system.
5. Implement MIDI keyboard detection.
6. Implement expected versus actual swara comparison.
7. Build the hardware practice interface.
8. Implement microphone pitch detection.
9. Build Shruti Check.
10. Integrate daily practice and progress reports.
11. Add games.
12. Test the complete learning journey.

## Definition of a successful first release

A new student should be able to:

1. Open MUSICKLY.
2. Register and configure their musical profile.
3. Find a comfortable Sa.
4. Open a beginner Carnatic lesson.
5. Learn Sarali Varisai.
6. Listen to a reference performance.
7. Sing the exercise.
8. Receive pitch feedback.
9. Connect a piano.
10. Play the same exercise on the physical piano.
11. See correct and incorrect notes.
12. Receive a final practice report.

If this entire journey works reliably, MUSICKLY has achieved its first major milestone.

---

# END OF DOCUMENT

**MUSICKLY – Learn. Sing. Play. Perfect.**

*Preserving Carnatic music through interactive learning, practical experience and technology.*

**Development principle: Build fewer features, make them work exceptionally well, and expand only after the foundation is reliable.**