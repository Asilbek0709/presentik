/**
 * Тихая музыка, которая синтезируется прямо в браузере: без файлов и чужих мелодий.
 * Мягкие медленные аккорды и редкие «звёздные» колокольчики.
 */

const CHORDS = [
  [130.81, 196.0, 329.63, 493.88], // Cmaj7
  [110.0, 164.81, 261.63, 392.0], // Am7
  [87.31, 174.61, 261.63, 329.63], // Fmaj7
  [98.0, 146.83, 246.94, 440.0], // G add9
];
const BELLS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const CHORD_SECONDS = 9;
const VOLUME = 0.55;

export interface Ambient {
  play: () => void;
  pause: () => void;
  dispose: () => void;
}

export function createAmbient(): Ambient {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Лёгкое эхо создаёт ощущение пространства
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.46;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.35;
  echo.connect(feedback).connect(echo);
  echo.connect(master);

  const tone = (frequency: number, start: number, attack: number, length: number, level: number) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain);
    gain.connect(master);
    gain.connect(echo);
    oscillator.start(start);
    oscillator.stop(start + length);
    oscillator.onended = () => gain.disconnect();
  };

  let step = 0;
  let next = 0;
  let timer = 0;
  let sleep = 0;

  // Ноты планируются с небольшим запасом вперёд
  const schedule = () => {
    while (next < ctx.currentTime + 1.5) {
      for (const frequency of CHORDS[step % CHORDS.length]) {
        tone(frequency, next, 3, CHORD_SECONDS + 3, 0.05);
        tone(frequency * 1.003, next, 4, CHORD_SECONDS + 3, 0.025);
      }
      for (let i = 0; i < 3; i++) {
        const bell = BELLS[Math.floor(Math.random() * BELLS.length)];
        tone(bell, next + 1 + i * 2.6 + Math.random(), 0.02, 2.8, 0.045);
      }
      next += CHORD_SECONDS;
      step += 1;
    }
  };

  const fade = (to: number, seconds: number) => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(to, now + seconds);
  };

  return {
    play() {
      window.clearTimeout(sleep);
      window.clearInterval(timer);
      void ctx.resume();
      next = Math.max(next, ctx.currentTime + 0.05);
      schedule();
      timer = window.setInterval(schedule, 500);
      fade(VOLUME, 1.5);
    },
    pause() {
      window.clearTimeout(sleep);
      window.clearInterval(timer);
      fade(0, 0.5);
      sleep = window.setTimeout(() => void ctx.suspend(), 600);
    },
    dispose() {
      window.clearTimeout(sleep);
      window.clearInterval(timer);
      void ctx.close();
    },
  };
}
