// Looping background ambience (seagulls + waves). Plain HTML Audio elements; must be
// started from a user gesture (intro dismiss) due to browser autoplay policies.
export class Ambience {
  constructor() {
    this.waves = makeLoop('assets/audio/waves.mp3', 0.35);
    this.gulls = makeLoop('assets/audio/seagulls.mp3', 0.18);
    this._started = false;
    this.enabled = false;
  }

  start() {
    this._started = true;
    play(this.waves);
    play(this.gulls);
  }

  pause() {
    this.waves.pause();
    this.gulls.pause();
  }

  resume() {
    if (!this._started) return;
    play(this.waves);
    play(this.gulls);
  }
}

function makeLoop(src, volume) {
  const a = new Audio(src);
  a.loop = true;
  a.volume = volume;
  a.preload = 'none';
  return a;
}

function play(audio) {
  const p = audio.play();
  if (p && typeof p.catch === 'function') p.catch(() => {});
}
