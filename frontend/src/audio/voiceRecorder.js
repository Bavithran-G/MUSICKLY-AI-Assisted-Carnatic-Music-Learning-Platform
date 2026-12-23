/**
 * Real-time microphone capture, Web Audio analysis, and MediaRecorder engine.
 *
 * - Never requests microphone permission on page load; call `start()` only from
 *   an explicit user gesture.
 * - Exposes live frequency & time-domain data from `AnalyserNode` (no fake data).
 * - Cleanly supports start, pause, resume, stop, playback blob URL, and delete.
 * - Stops all MediaStream tracks and closes AudioContext on stop/dispose.
 */
export class VoiceRecorderEngine {
  constructor({ onStateChange, onError, onRecordingReady } = {}) {
    this.onStateChange = onStateChange || null;
    this.onError = onError || null;
    this.onRecordingReady = onRecordingReady || null;

    this.state = 'idle'; // 'idle' | 'requesting' | 'recording' | 'paused' | 'stopped'
    this.permission = 'prompt'; // 'prompt' | 'granted' | 'denied' | 'unavailable'

    this.stream = null;
    this.audioContext = null;
    this.sourceNode = null;
    this.analyser = null;
    this.mediaRecorder = null;
    this.chunks = [];
    this.recordingUrl = null;
    this.recordingBlob = null;
    this.mimeType = '';

    this.freqData = null;
    this.timeData = null;

    this.elapsedMs = 0;
    this.segmentStartedAt = 0;
  }

  _setState(nextState) {
    this.state = nextState;
    if (this.onStateChange) {
      this.onStateChange({
        state: this.state,
        permission: this.permission,
        elapsedMs: this.getElapsedMs(),
        canPause: Boolean(
          this.mediaRecorder && typeof this.mediaRecorder.pause === 'function'
        ),
        hasRecording: Boolean(this.recordingUrl),
      });
    }
  }

  _emitError(message) {
    if (this.onError) {
      this.onError(message);
    }
  }

  getElapsedMs() {
    if (this.state === 'recording' && this.segmentStartedAt > 0) {
      return this.elapsedMs + (performance.now() - this.segmentStartedAt);
    }
    return this.elapsedMs;
  }

  _pickMimeType() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
    ];
    for (const type of candidates) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  }

  /**
   * Starts recording after explicitly requesting microphone permission.
   */
  async start() {
    if (this.state === 'recording' || this.state === 'requesting') return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.permission = 'unavailable';
      this._setState('idle');
      this._emitError(
        'Microphone access is not supported in this browser or requires HTTPS / localhost.'
      );
      return;
    }

    // Clear previous take if starting fresh
    this.clearRecording();
    this._setState('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
      });

      this.stream = stream;
      this.permission = 'granted';

      // Set up Web Audio API AnalyserNode for genuine live waveform data
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx();
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.sourceNode = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.78;
      this.analyser.minDecibels = -85;
      this.analyser.maxDecibels = -18;
      this.sourceNode.connect(this.analyser);

      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.analyser.fftSize);

      // Set up MediaRecorder for take playback
      this.chunks = [];
      this.mimeType = this._pickMimeType();
      const options = this.mimeType ? { mimeType: this.mimeType } : undefined;
      this.mediaRecorder = new MediaRecorder(stream, options);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        if (this.chunks.length > 0) {
          const blob = new Blob(this.chunks, {
            type: this.mimeType || this.chunks[0].type || 'audio/webm',
          });
          this.recordingBlob = blob;
          this.recordingUrl = URL.createObjectURL(blob);
          if (this.onRecordingReady) {
            this.onRecordingReady({
              url: this.recordingUrl,
              blob,
              durationMs: this.elapsedMs,
            });
          }
        }
        this._teardownAudioGraph();
        this._setState(this.recordingUrl ? 'stopped' : 'idle');
      };

      this.elapsedMs = 0;
      this.segmentStartedAt = performance.now();
      this.mediaRecorder.start(120);
      this._setState('recording');
    } catch (err) {
      this._teardownAudioGraph();
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        this.permission = 'denied';
        this._emitError(
          'Microphone permission was denied. Please allow microphone access in your browser settings and try again.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        this.permission = 'unavailable';
        this._emitError(
          'No microphone device was detected. Connect a microphone and try again.'
        );
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        this._emitError(
          'Your microphone is currently in use by another application.'
        );
      } else {
        this._emitError('Unable to start microphone recording. Please try again.');
      }
      this._setState('idle');
    }
  }

  pause() {
    if (
      this.state !== 'recording' ||
      !this.mediaRecorder ||
      this.mediaRecorder.state !== 'recording'
    ) {
      return;
    }
    this.elapsedMs += performance.now() - this.segmentStartedAt;
    this.segmentStartedAt = 0;
    try {
      this.mediaRecorder.pause();
      this._setState('paused');
    } catch {
      // Browser may not support pause
    }
  }

  resume() {
    if (
      this.state !== 'paused' ||
      !this.mediaRecorder ||
      this.mediaRecorder.state !== 'paused'
    ) {
      return;
    }
    try {
      this.mediaRecorder.resume();
      this.segmentStartedAt = performance.now();
      this._setState('recording');
    } catch {
      // Ignore resume error
    }
  }

  stop() {
    if (this.state !== 'recording' && this.state !== 'paused') return;
    if (this.state === 'recording' && this.segmentStartedAt > 0) {
      this.elapsedMs += performance.now() - this.segmentStartedAt;
      this.segmentStartedAt = 0;
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    } else {
      this._teardownAudioGraph();
      this._setState('idle');
    }
  }

  clearRecording() {
    if (this.recordingUrl) {
      URL.revokeObjectURL(this.recordingUrl);
      this.recordingUrl = null;
    }
    this.recordingBlob = null;
    this.chunks = [];
    this.elapsedMs = 0;
    if (this.state === 'stopped') {
      this._setState('idle');
    }
  }

  /**
   * Reads real-time voice level (0..1) plus frequency & time arrays from AnalyserNode.
   * Returns zeroed energy when not actively recording.
   */
  readAnalysis() {
    if (this.state !== 'recording' || !this.analyser || !this.freqData || !this.timeData) {
      return { rms: 0, freqData: null, timeData: null };
    }

    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getByteTimeDomainData(this.timeData);

    // Compute normalized RMS amplitude from actual microphone time-domain waveform
    let sumSq = 0;
    for (let i = 0; i < this.timeData.length; i += 1) {
      const normalized = (this.timeData[i] - 128) / 128;
      sumSq += normalized * normalized;
    }
    const rms = Math.min(1, Math.sqrt(sumSq / this.timeData.length) * 2.8);

    return { rms, freqData: this.freqData, timeData: this.timeData };
  }

  _teardownAudioGraph() {
    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // Ignore
      }
      this.sourceNode = null;
    }
    if (this.analyser) {
      try {
        this.analyser.disconnect();
      } catch {
        // Ignore
      }
      this.analyser = null;
    }
    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch {
        // Ignore
      }
      this.audioContext = null;
    }
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    this.freqData = null;
    this.timeData = null;
    this.mediaRecorder = null;
  }

  dispose() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.onstop = null;
        this.mediaRecorder.stop();
      } catch {
        // Ignore
      }
    }
    this._teardownAudioGraph();
    if (this.recordingUrl) {
      URL.revokeObjectURL(this.recordingUrl);
      this.recordingUrl = null;
    }
  }
}
