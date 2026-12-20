# MUSICKLY – MVP DEVELOPMENT ROADMAP

**Version:** 1.0  
**Team:** 2 Developers  
**Platform:** Web  
**Frontend:** React + Vite + Tailwind CSS  
**Backend:** Python + FastAPI  
**Database:** Supabase PostgreSQL  
**Hardware:** USB MIDI Keyboard  
**Detection:** Vocal + Piano

---

## MILESTONE 1 – PROJECT FOUNDATION

### Objective
Create the complete application skeleton and establish communication between frontend, backend and database.

### Developer 1 – Frontend

- Initialize React using Vite.
- Install Tailwind CSS.
- Configure React Router.
- Create global styling and design system.
- Create responsive application layout.
- Build navigation and sidebar.
- Create dashboard placeholder.
- Create reusable buttons, cards and modals.

### Developer 2 – Backend

- Initialize Python virtual environment.
- Install FastAPI and dependencies.
- Configure backend application.
- Create health-check endpoint.
- Configure Supabase connection.
- Create database schema.
- Configure environment variables.
- Establish frontend/backend communication.

### Deliverables

- Frontend starts successfully.
- Backend starts successfully.
- Database connection works.
- Frontend can call backend.
- Application navigation works.

### Acceptance Criteria

A developer can clone the repository, install dependencies and run both applications locally.

---

## MILESTONE 2 – MUSIC INTELLIGENCE FOUNDATION

### Objective
Build the reusable music logic before developing individual features.

### Developer 1

- Build student tonic selection screen.
- Build swara display component.
- Build exercise notation component.
- Build reference audio player.

### Developer 2

Implement the following reusable modules:

1. Tonic Manager.
2. Swara Mapping Engine.
3. Raga Configuration.
4. Exercise Sequence Manager.
5. Note Comparison Engine.
6. Accuracy Calculator.

### Core data structures

**Tonic configuration**

- tonic_frequency
- tonic_name
- preferred_octave
- reference_note

**Swara configuration**

- swara_name
- swara_variant
- semitone_offset
- octave
- raga_id

**Exercise configuration**

- exercise_id
- exercise_name
- expected_swaras
- tempo
- difficulty
- reference_audio

### Important

Carnatic swara mapping must support different swara variants and raga-specific configurations.

Do not hardcode a universal mapping for every raga.

The selected tonic establishes the reference frequency. The selected exercise determines the expected swara sequence.

### Acceptance Criteria

- Student can select a tonic.
- Application can calculate reference frequencies.
- Application can display expected swaras.
- Exercise sequences can be loaded from the database.
- Expected and actual notes can be compared.

---

## MILESTONE 3 – PHYSICAL PIANO INTEGRATION

### Objective
Connect a USB MIDI keyboard and detect the notes played by the student.

### Developer 1

Build Hardware Practice Studio:

- Connect Piano button.
- Connection status.
- Device selection.
- Current expected swara.
- Current played swara.
- Keyboard visualization.
- Correct/wrong indication.
- Exercise progress.
- Completion report.

### Developer 2

Build MIDI Input Handler:

- Request MIDI permission.
- Discover available input devices.
- Connect to selected device.
- Listen for MIDI messages.
- Identify note-on events.
- Identify note-off events.
- Extract MIDI note number.
- Extract velocity.
- Handle device disconnection.

### MIDI event format

Store or process:

- note_number
- velocity
- event_type
- timestamp
- device_id

### Note comparison

1. Read the expected swara.
2. Convert expected swara to the configured keyboard note.
3. Receive the played MIDI note.
4. Compare expected and actual note numbers.
5. Return correct or incorrect.
6. Generate visual and audio feedback.

### Important edge cases

- Repeated notes.
- Simultaneous notes.
- Notes held for too long.
- Notes released.
- Octave mismatch.
- Device disconnection.
- Incorrect note followed by correct retry.

### Acceptance Criteria

A student can connect the physical keyboard, play an exercise and receive immediate feedback.

---

## MILESTONE 4 – VOCAL PITCH DETECTION

### Objective
Detect sung notes using the computer microphone.

### Developer 1

Build Vocal Practice Studio:

- Microphone permission.
- Start/stop recording.
- Live frequency display.
- Current swara display.
- Pitch meter.
- Expected note display.
- Accuracy feedback.
- Recording status.

### Developer 2

Implement vocal analysis:

1. Capture microphone audio.
2. Process audio frames.
3. Apply noise handling.
4. Estimate fundamental frequency.
5. Reject unreliable or silent frames.
6. Smooth pitch estimates.
7. Detect note transitions.
8. Compare detected pitch against the expected swara.
9. Calculate pitch deviation.
10. Generate performance feedback.

### Suggested algorithms

- YIN for initial fundamental frequency estimation.
- pYIN for more robust offline or advanced analysis.
- Librosa for audio analysis and evaluation.

### Important considerations

- Background noise.
- Harmonics.
- Octave errors.
- Voice breaks.
- Unvoiced sounds.
- Gamakas.
- Continuous pitch movement.

### Acceptance Criteria

The student can sing a basic exercise and the application can display detected pitch and basic note-level feedback.

---

## MILESTONE 5 – SHRUTI CHECK

### Objective
Build the complete musical warm-up experience.

### Developer 1

- Student setup.
- Comfortable pitch selection.
- Reference Sa display.
- Tanpura interface.
- Live Shruti Meter.
- Stability indicator.
- Warm-up completion report.

### Developer 2

- Fundamental frequency analysis.
- Tonic calibration.
- Pitch deviation calculation.
- Pitch stability calculation.
- Session recording.
- Warm-up result storage.

### Acceptance Criteria

Student can establish a comfortable Sa, sing along with the reference and receive a meaningful pitch stability report.

---

## MILESTONE 6 – MUSIC ACADEMY AND DAILY SADHANA

### Objective
Build the structured educational experience.

### Developer 1

- Academy dashboard.
- Learning levels.
- Lesson cards.
- Lesson detail screen.
- Exercise display.
- Reference audio controls.
- Practice interface.
- Lesson completion screen.

### Developer 2

- Lesson API.
- Exercise API.
- Progress management.
- Prerequisite checking.
- Practice session storage.
- Result calculation.
- Completion tracking.

### Initial content

1. Musical foundations.
2. Sapta Swaras.
3. Sarali Varisai.
4. Janta Varisai.
5. Mel Sthayi Varisai.
6. Mandra Sthayi Varisai.
7. Dhattu Varisai.
8. Alankaram.

### Acceptance Criteria

Student can select a lesson, understand its content, perform the exercise and save the result.

---

## MILESTONE 7 – GAMES AND GAMIFICATION

### Objective
Turn learned concepts into enjoyable musical activities.

### Developer 1

Build game interfaces:

- Find the Sour Note.
- What's Next?
- Swara Detective.
- Raga Hunter.
- Tala Master.
- Navarasa Explorer.

### Developer 2

- Question bank.
- Game evaluation.
- Score calculation.
- Difficulty levels.
- XP management.
- Achievement storage.
- Game result history.

### MVP priority

Implement only the first three games initially:

1. Find the Sour Note.
2. What's Next?
3. Swara Detective.

The remaining games can be added after the core product is stable.

### Acceptance Criteria

A student can play a challenge, receive feedback and see their score.

---

## MILESTONE 8 – INTEGRATION AND RELEASE

### Objective
Connect every module into one continuous learning journey.

### Tasks

- Connect onboarding with tonic selection.
- Connect Shruti Check with student profile.
- Connect Academy with Daily Sadhana.
- Connect exercises with vocal detection.
- Connect exercises with piano detection.
- Connect results with progress dashboard.
- Connect lessons with relevant games.
- Test all navigation.
- Test database persistence.
- Test MIDI compatibility.
- Test microphone permissions.
- Test responsive layouts.
- Test error handling.
- Prepare deployment.

### Final acceptance criteria

A new student can complete the complete basic learning journey without developer assistance.

---

# DEVELOPMENT PRIORITY

## Must Have

- Student profile.
- Tonic selection.
- Shruti Check.
- Sarali Varisai.
- Janta Varisai.
- Vocal pitch detection.
- USB MIDI connection.
- Correct/wrong swara detection.
- Practice results.
- Basic dashboard.

## Should Have

- Virtual piano.
- Additional exercises.
- Three mini-games.
- XP and practice streaks.
- Student progress analytics.

## Could Have

- Raga Hunter.
- Tala Master.
- Navarasa Explorer.
- AI Music Buddy.
- Advanced gamification.
- Listen & Compare.

---

# DEFINITION OF MVP COMPLETION

MUSICKLY MVP is considered complete when:

1. A student can register and configure their profile.
2. A student can select their comfortable tonic.
3. Shruti Check works using the microphone.
4. Basic lessons are available.
5. Students can practice Sarali Varisai.
6. Vocal pitch detection produces feedback.
7. USB MIDI keyboard connects successfully.
8. Piano note detection works.
9. Expected and played notes are compared correctly.
10. Wrong-note feedback is generated.
11. Practice results are saved.
12. Students can view their progress.

**Release principle:** Stability and musical correctness are more important than feature quantity.