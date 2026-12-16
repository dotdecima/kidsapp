// Multi-sensory Audio Engine:
// 1. Real pre-recorded British neural voice clips (/audio/*.mp3) for warm, human-like CBeebies-style narration
// 2. Parent-recorded custom audio clips for family words
// 3. Web Audio musical toybox synthesizer for joyful chimes & sound effects
// 4. Smart Web Speech API fallback (only for unrecorded custom words)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private speechRate = 0.96; // Playback rate for neural MP3 clips (0.85 slow, 0.96 clear, 1.08 normal)
  private muted = false;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private audioCache = new Map<string, HTMLAudioElement>();
  private sequenceToken = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (!voices.length) return;
        // Prefer Natural / Neural / Enhanced British voices if ever falling back
        this.preferredVoice =
          voices.find((v) => v.lang === 'en-GB' && /natural|neural|online|google uk english female|enhanced|libby|sonia/i.test(v.name)) ||
          voices.find((v) => v.lang === 'en-GB' && /female|serena|martha|kate/i.test(v.name)) ||
          voices.find((v) => v.lang === 'en-GB') ||
          voices.find((v) => v.lang.startsWith('en')) ||
          voices[0];
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSpeechRate(rate: number) {
    this.speechRate = rate;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.stopSpeech();
  }

  public isMuted() {
    return this.muted;
  }

  public stopSpeech() {
    this.sequenceToken += 1;
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // Play a real neural voice clip from /audio/<clipKey>.mp3 (or a custom data URL)
  public playVoiceClip(clipKey: string, fallbackText?: string, customAudioUrl?: string): Promise<void> {
    if (this.muted || typeof window === 'undefined') {
      return Promise.resolve();
    }

    this.stopSpeech();
    const myToken = this.sequenceToken;
    const src = customAudioUrl || `/audio/${clipKey}.mp3`;

    return new Promise((resolve) => {
      let audio = customAudioUrl ? new Audio(src) : this.audioCache.get(src);
      if (!audio) {
        audio = new Audio(src);
        audio.preload = 'auto';
        this.audioCache.set(src, audio);
      }

      audio.currentTime = 0;
      audio.playbackRate = Math.max(0.75, Math.min(1.2, this.speechRate));
      this.activeAudio = audio;

      const finish = () => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
        }
        resolve();
      };

      audio.onended = finish;
      audio.onerror = () => {
        if (this.sequenceToken !== myToken) {
          resolve();
          return;
        }
        // Only fall back to browser TTS if clip doesn't exist
        if (fallbackText) {
          this.speakFallback(fallbackText).then(resolve);
        } else {
          finish();
        }
      };

      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => {
          // Autoplay blocked before first gesture or missing file
          finish();
        });
      }
    });
  }

  // Play two neural clips back-to-back smoothly (e.g., praise + word!)
  public async playClipSequence(clips: Array<{ key: string; fallback?: string; customUrl?: string }>) {
    if (this.muted) return;
    this.stopSpeech();
    const myToken = this.sequenceToken;

    for (const item of clips) {
      if (this.sequenceToken !== myToken || this.muted) return;
      await this.playSingleClipWithoutReset(item.key, item.fallback, item.customUrl, myToken);
    }
  }

  private playSingleClipWithoutReset(
    clipKey: string,
    fallbackText: string | undefined,
    customAudioUrl: string | undefined,
    token: number
  ): Promise<void> {
    if (this.muted || typeof window === 'undefined' || this.sequenceToken !== token) {
      return Promise.resolve();
    }
    const src = customAudioUrl || `/audio/${clipKey}.mp3`;
    return new Promise((resolve) => {
      let audio = customAudioUrl ? new Audio(src) : this.audioCache.get(src);
      if (!audio) {
        audio = new Audio(src);
        this.audioCache.set(src, audio);
      }
      audio.currentTime = 0;
      audio.playbackRate = Math.max(0.75, Math.min(1.2, this.speechRate));
      this.activeAudio = audio;

      audio.onended = () => resolve();
      audio.onerror = () => {
        if (fallbackText && this.sequenceToken === token) {
          this.speakFallback(fallbackText).then(resolve);
        } else {
          resolve();
        }
      };
      const p = audio.play();
      if (p) p.catch(() => resolve());
    });
  }

  // Fallback browser speech (used only for unrecorded custom family words)
  public speak(text: string, opts?: { rate?: number; pitch?: number }): Promise<void> {
    this.stopSpeech();
    return this.speakFallback(text, opts);
  }

  private speakFallback(text: string, opts?: { rate?: number; pitch?: number }): Promise<void> {
    return new Promise((resolve) => {
      if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      if (this.preferredVoice) {
        utter.voice = this.preferredVoice;
      }
      utter.lang = this.preferredVoice?.lang || 'en-GB';
      utter.rate = opts?.rate ?? Math.min(1.0, this.speechRate * 0.92);
      utter.pitch = opts?.pitch ?? 1.08;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  // Play a warm marimba/xylophone note (pentatonic notes sound joyful together)
  public playNote(freq: number, duration = 0.25, delay = 0, type: OscillatorType = 'triangle', gainPeak = 0.22) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Cheerful bubble pop
  public playPop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Soft wooden marimba "bloop" for gentle errorless redirect (never harsh!)
  public playGentleNudge() {
    this.playNote(261.63, 0.14, 0, 'sine', 0.12);
    this.playNote(293.66, 0.16, 0.09, 'sine', 0.1);
  }

  // Happy rising sparkle chime on correct tap
  public playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playNote(n, 0.24, i * 0.075, 'triangle', 0.2));
  }

  // Big party fanfare when completing a 4-word mini-show!
  public playPartyFanfare() {
    const melody = [
      { f: 523.25, d: 0.16, t: 0 },
      { f: 659.25, d: 0.16, t: 0.12 },
      { f: 783.99, d: 0.16, t: 0.24 },
      { f: 1046.5, d: 0.3, t: 0.36 },
      { f: 783.99, d: 0.14, t: 0.56 },
      { f: 1046.5, d: 0.5, t: 0.68 },
    ];
    melody.forEach((m) => this.playNote(m.f, m.d, m.t, 'triangle', 0.22));
  }

  // Train whistle "Choo-Choo!"
  public playTrainWhistle() {
    const ctx = this.getContext();
    if (!ctx) return;
    [0, 0.26].forEach((offset, idx) => {
      const dur = idx === 0 ? 0.18 : 0.38;
      [587.33, 739.99].forEach((freq) => {
        const now = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      });
    });
  }

  // Playful sound cue per word card
  public playCue(cue: string) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (cue) {
      case 'meow': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.38);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.42);
        break;
      }
      case 'woof': {
        [0, 0.18].forEach((off) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(280, now + off);
          osc.frequency.exponentialRampToValueAtTime(140, now + off + 0.12);
          gain.gain.setValueAtTime(0.13, now + off);
          gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.13);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + off);
          osc.stop(now + off + 0.14);
        });
        break;
      }
      case 'honk': {
        [0, 0.18].forEach((off) => {
          this.playNote(440, 0.13, off, 'sawtooth', 0.11);
          this.playNote(554.37, 0.13, off, 'sawtooth', 0.11);
        });
        break;
      }
      case 'boing': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.32);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
        break;
      }
      case 'pop':
        this.playPop();
        break;
      case 'sparkle':
      default:
        this.playSuccess();
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
