import os
import json
import tempfile
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data", "content.json")
PROGRESS_FILE = os.path.join(BASE_DIR, "data", "progress.json")

# Safe import for Dharsini's audio engine (won't crash while she is still coding it)
try:
    import audio_engine
    HAS_AUDIO_ENGINE = hasattr(audio_engine, "analyze_audio")
except Exception:
    HAS_AUDIO_ENGINE = False


def load_content():
    if os.path.exists(DATA_FILE) and os.path.getsize(DATA_FILE) > 0:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    # Fallback mock data so frontend isn't blocked
    return {
        "lessons": [
            {"id": 1, "title": "Sarali Varisai 1", "swaras": ["Sa", "Ri", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa"]},
            {"id": 2, "title": "Sarali Varisai 2", "swaras": ["Sa", "Ri", "Sa", "Ri", "Sa", "Ri", "Ga", "Ma"]},
        ],
        "quiz": [
            {"id": 1, "raga": "Hamsadhwani", "emotion": "Joy & Auspiciousness", "options": ["Joy & Auspiciousness", "Sadness", "Anger", "Devotion"]},
            {"id": 2, "raga": "Subhapantuvarali", "emotion": "Sadness & Longing", "options": ["Victory", "Sadness & Longing", "Playfulness", "Peace"]},
        ],
    }


def load_progress():
    if os.path.exists(PROGRESS_FILE) and os.path.getsize(PROGRESS_FILE) > 0:
        with open(PROGRESS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"xp": 0, "streak": 1, "completed_lessons": []}


def save_progress(data):
    os.makedirs(os.path.dirname(PROGRESS_FILE), exist_ok=True)
    with open(PROGRESS_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


# ---------- HTML PAGE ROUTES ----------
@app.route("/")
def home():
    return render_template("index.html")


@app.route("/practice")
def practice():
    return render_template("practise.html")  # match filename in templates/


@app.route("/game")
def game():
    return render_template("game.html")


# ---------- API ROUTES ----------
@app.route("/api/lessons", methods=["GET"])
def get_lessons():
    content = load_content()
    return jsonify({"status": "ok", "lessons": content.get("lessons", [])})


@app.route("/api/quiz", methods=["GET"])
def get_quiz():
    content = load_content()
    return jsonify({"status": "ok", "quiz": content.get("quiz", [])})


@app.route("/api/progress", methods=["GET", "POST"])
def progress():
    current = load_progress()
    if request.method == "POST":
        body = request.get_json(silent=True) or {}
        current["xp"] = current.get("xp", 0) + int(body.get("xp_earned", 0))
        lesson_id = body.get("lesson_id")
        if lesson_id and lesson_id not in current["completed_lessons"]:
            current["completed_lessons"].append(lesson_id)
        save_progress(current)
    return jsonify({"status": "ok", "progress": current})


@app.route("/api/analyze_audio", methods=["POST"])
def analyze_audio():
    target_swara = request.form.get("target_swara", "Sa")

    if "audio" not in request.files:
        return jsonify({"status": "error", "message": "No audio file uploaded (field name must be 'audio')."}), 400

    audio_file = request.files["audio"]
    if audio_file.filename == "":
        return jsonify({"status": "error", "message": "Empty filename."}), 400

    temp_path = None
    try:
        suffix = os.path.splitext(audio_file.filename)[1] or ".wav"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            temp_path = tmp.name
            audio_file.save(temp_path)

        # Call Dharsini's real engine if ready
        if HAS_AUDIO_ENGINE:
            result = audio_engine.analyze_audio(temp_path, target_swara=target_swara)
            return jsonify({"status": "ok", "engine": "real", "result": result})

        # Mock response until Dharsini pushes audio_engine.py
        return jsonify({
            "status": "ok",
            "engine": "mock",
            "result": {
                "target_swara": target_swara,
                "detected_swara": "Sa",
                "frequency_hz": 261.63,
                "accuracy": 92,
                "feedback": "Perfect Swara!",
                "pitch_curve": [258, 260, 261.6, 262, 261.5],
            },
        })
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
