# 🎵 MUSICKLY – Feel the Music. Master Every Swara.

**MUSICKLY** is an AI-assisted Carnatic music learning platform that makes traditional music education interactive, practical, and engaging.

It combines vocal pitch detection, swara recognition, structured lessons, virtual instruments, gamified activities, and electronic keyboard integration to help learners understand and practice Carnatic music.

---

## 🧩 Problem Statement

Traditional Indian classical music education lacks accessible and engaging digital learning platforms. Beginners often struggle with pitch accuracy, swara recognition, raga identification, and consistent practice. Most existing music applications focus on Western music, leaving a gap in structured Carnatic music education.

MUSICKLY addresses these challenges through interactive learning, real-time feedback, and practical music activities.

---

## ✨ Key Features

### 1. 🔐 Authentication & Personalized Dashboard
- Secure user registration and login.
- Individual profiles with isolated learning progress.
- User-specific XP, levels, stars, streaks, and achievements.
- Practice history, accuracy, and daily quests.

### 2. 🎤 Shruti Checker
- Automatic and manual shruti calibration.
- Five-second sustained Sa detection using the YIN algorithm.
- Real-time pitch visualization.
- Reference frequency adjustment and shruti chart.

### 3. 🎹 Piano Studio
- Interactive 3D virtual piano powered by Three.js.
- Sitar-style sound synthesis using Web Audio API.
- Selectable Sa tonic (C–B).
- Carnatic swara mapping for keyboard notes.
- Mouse, touch, drag, and computer-keyboard interaction.

### 4. 🎼 MUSICKLY Academy
- Structured Carnatic music learning pathway.
- 6 episodes and 109 learning levels.
- Prerequisite-based level unlocking.
- Lessons, practice activities, and stage challenges.
- Progression based on individual completion.

### 5. 🎵 Vocal Studio
- Practice library: Sarali Varisai, Janta Varisai, Alankarams, Geethams, and Swarajathis.
- Interactive swara notation and Tanpura accompaniment.
- Voice recording and automatic pitch analysis.
- Performance report with accuracy, waveform, cent deviation, and coaching suggestions.
- YIN pitch extraction and Needleman–Wunsch sequence alignment.

### 6. 🎭 Raga Lab & Tala Lab
- Sapta Swara exploration and Raga Library.
- Raga comparison and Arohanam/Avarohanam.
- Six foundational talas.
- Konakkol patterns and interactive TalaDrum practice.

### 7. 🎮 Games Corner
- **Sour Note Detection** – Identify incorrect musical notes.
- **Raga Detective** – Identify ragas from musical phrases.
- **Swara Sprint** – Timed pitch-recognition challenges.
- **Tala Quiz Arena** – Rhythm-based theory and practical challenges.
- **Swara Lokam** – 7-world, 49-level swara puzzle adventure.
- **Shruti Zip** – 4×4 Carnatic swara puzzle.

### 8. 🎹 Electronic Keyboard Integration
- MIDI-based keyboard input.
- Capture played notes and identify corresponding swaras.
- Display detected notes on the application.
- Compare played notes with expected sequences and provide feedback.

### 9. 🧭 Global Navigation
- macOS-inspired floating navigation dock.
- Animated welcome transitions.
- Floating Shruti Box accessible across the application.
- Apple-inspired Liquid Glass interface.

---

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router 7 |
| UI / Styling | Tailwind CSS, CSS3, Lucide React |
| 3D Graphics | Three.js 0.170.0 |
| Audio | Web Audio API, MediaRecorder API |
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| Database | SQLite |
| Audio Processing | Librosa |
| Pitch Detection | YIN Algorithm |
| Sequence Alignment | Needleman–Wunsch Algorithm |
| Music Analysis | Music Information Retrieval (MIR) |
| Hardware | Electronic Keyboard / MIDI |

---

## 🏗️ System Architecture

```text
                 USER
                  |
                  v
           REACT FRONTEND
                  |
          REST API COMMUNICATION
                  |
                  v
            FASTAPI BACKEND
                  |
       +----------+----------+
       |          |          |
       v          v          v
 Authentication Learning  Gamification
       |        Services    Services
       +----------+----------+
                  |
                  v
            SQLITE DATABASE

     MICROPHONE INPUT       MIDI INPUT
            |                   |
            v                   v
      Audio Analysis       Note Detection
            |                   |
            +---------+---------+
                      |
                      v
                USER FEEDBACK
```

---

## 📁 Project Structure

```text
MUSICKLY/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── app/
│       ├── api/routes/
│       ├── services/
│       └── database/
│           ├── gamification.db
│           └── carnatic_dataset/
│
├── frontend/
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── context/
│       ├── services/
│       ├── audio/
│       ├── components/
│       └── pages/
│
├── database/
│   ├── SQL migrations
│   └── seed scripts
│
├── docs/
└── README.md
```

---

## 🚀 How to Run

### Prerequisites
- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Bavithran-G/MUSICKLY-AI-Assisted-Carnatic-Music-Learning-Platform.git
cd MUSICKLY-AI-Assisted-Carnatic-Music-Learning-Platform
```

### 2. Run the Backend

```bash
cd backend
python -m venv venv
```

**Windows PowerShell:**
```powershell
.\venv\Scripts\Activate.ps1
```

**Linux / macOS:**
```bash
source venv/bin/activate
```

Install dependencies and start the server:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend: `http://127.0.0.1:8000`

### 3. Run the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

### 4. Production Build

```bash
npm run build
```

---

## 👥 Team Members

| Name | Roll Number | Role |
|---|---|---|
| BAVITHRAN G | 7376252IT124 | Team Lead, Integration & Testing |
| KRISHNAKUMAR S | 7376252AD221 | Modelling & UI |
| DINESH S | 7376252AL121 | Academy Journey & Course Contents |
| DHARSINI SHREE D | 7376252IT148 | Shruti Check & Audio Processing |
| VARSHINI T | 7376252IT374 | Game Development & BOM |
| VARSHINI M | 7376252IT373 | Game Development & Report |

---

## 🧰 Tools Used

- **Visual Studio Code** – Development environment
- **Git** – Version control
- **GitHub** – Source code management and collaboration

---

🎶 **MUSICKLY – Feel the Music. Master Every Swara.**

_Preserving Tradition. Empowering Music Through Technology._
