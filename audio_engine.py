import librosa
import numpy as np

# Reference frequencies for C4 Shruti (Middle Sa = 261.63 Hz)
SWARA_FREQS = {
    "Sa": 261.63,
    "Ri1": 277.18,
    "Ri2": 293.66,
    "Ga1": 311.13,
    "Ga2": 329.63,
    "Ma1": 349.23,
    "Ma2": 369.99,
    "Pa": 392.00,
    "Dha1": 415.30,
    "Dha2": 440.00,
    "Ni1": 466.16,
    "Ni2": 493.88,
    "Sa'": 523.25
}


def hz_to_swara(freq_hz):
    """Map a frequency (Hz) to the nearest Carnatic Swara and calculate accuracy."""
    if freq_hz is None or freq_hz <= 0 or np.isnan(freq_hz):
        return None, 0.0, "No pitch detected"

    # Bring octave into the C4-C5 range (261.63 - 523.25 Hz)
    while freq_hz < 255.0:
        freq_hz *= 2
    while freq_hz > 535.0:
        freq_hz /= 2

    # Find the closest Swara
    closest_swara = min(
        SWARA_FREQS, key=lambda s: abs(SWARA_FREQS[s] - freq_hz))
    target_freq = SWARA_FREQS[closest_swara]

    # Calculate cents difference (100 cents = 1 semitone)
    cents_diff = 1200 * np.log2(freq_hz / target_freq)
    accuracy = float(max(0.0, round(100.0 - abs(cents_diff), 1)))

    if abs(cents_diff) <= 20:
        feedback = "Perfect Swara!"
    elif cents_diff > 20:
        feedback = "Slightly High (Lower your pitch)"
    else:
        feedback = "Slightly Low (Raise your pitch)"

    return closest_swara, accuracy, feedback


def analyze_audio(file_path):
    """
    Main function called by Dinesh's Flask backend (app.py).
    Returns pitch curve, detected swara, accuracy %, and feedback.
    """
    try:
        y, sr = librosa.load(file_path, sr=22050, mono=True)
        # Extract fundamental frequency (f0) using YIN
        f0 = librosa.yin(y, fmin=100, fmax=600, sr=sr)

        # Keep valid non-zero pitch values
        valid_f0 = f0[(f0 > 100) & (f0 < 600)]
        if len(valid_f0) == 0:
            return {
                "status": "error",
                "message": "Could not detect a clear vocal pitch. Try singing louder or closer to the mic."
            }

        # Average pitch (median is more stable against voice wobble)
        median_hz = float(np.median(valid_f0))
        swara, accuracy, feedback = hz_to_swara(median_hz)

        # Sample up to 40 points for Varshini T's live Chart.js pitch curve
        # Filter out brief noise spikes far from the median pitch
        clean_f0 = valid_f0[np.abs(valid_f0 - median_hz) < 100]
        if len(clean_f0) == 0:
            clean_f0 = valid_f0

        # Sample up to 40 clean points for Varshini T's live Chart.js pitch curve
        step = max(1, len(clean_f0) // 40)
        pitch_curve = [round(float(p), 2) for p in clean_f0[::step][:40]]

        return {
            "status": "success",
            "detected_hz": round(median_hz, 2),
            "swara": swara,
            "accuracy": accuracy,
            "feedback": feedback,
            "pitch_curve": pitch_curve
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}


# Quick standalone test (runs only when you execute this file directly)
if __name__ == "__main__":
    print("Testing hz_to_swara() with sample frequencies...")
    for test_hz in [261.63, 395.0, 325.0]:
        print(f"{test_hz} Hz ->", hz_to_swara(test_hz))
