import { randomInRange } from "../randomInRange.js";

const PLAYBACK_RATE_VARIATION = 0.05;
const GAIN_VARIATION = 0.18;
const TINY_GAIN = 0.0001;
const RELEASE_TAIL_SECONDS = 0.04;

export class SamplePackProfile {
  #sampleUrls;
  #profileGain;
  #buffers = [];
  #loadingPromise = null;

  constructor({ basePath, sampleCount, gain = 1 }) {
    this.#sampleUrls = Array.from(
      { length: sampleCount },
      (_, index) => `${basePath}/press-${index}.mp3`,
    );
    this.#profileGain = gain;
  }

  prepare(audioContext) {
    if (this.#loadingPromise) return;
    this.#loadingPromise = this.#loadAll(audioContext);
  }

  play({ audioContext, destination }) {
    if (this.#buffers.length === 0) return;
    const buffer = this.#pickBuffer();
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = randomInRange(
      1 - PLAYBACK_RATE_VARIATION,
      1 + PLAYBACK_RATE_VARIATION,
    );

    const gainNode = audioContext.createGain();
    const peakGain = this.#profileGain * randomInRange(1 - GAIN_VARIATION, 1 + GAIN_VARIATION);
    const startTime = audioContext.currentTime;
    const playbackDuration = buffer.duration / source.playbackRate.value;
    const tailEnd = startTime + playbackDuration + RELEASE_TAIL_SECONDS;

    gainNode.gain.setValueAtTime(peakGain, startTime);
    gainNode.gain.exponentialRampToValueAtTime(TINY_GAIN, tailEnd);

    source.connect(gainNode).connect(destination);
    source.start(startTime);
    source.stop(tailEnd);
  }

  #pickBuffer() {
    const index = Math.floor(Math.random() * this.#buffers.length);
    return this.#buffers[index];
  }

  async #loadAll(audioContext) {
    const decoded = await Promise.all(
      this.#sampleUrls.map((url) => this.#fetchAndDecode(audioContext, url)),
    );
    this.#buffers = decoded.filter((buffer) => buffer !== null);
  }

  async #fetchAndDecode(audioContext, url) {
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const arrayBuffer = await response.arrayBuffer();
      return await audioContext.decodeAudioData(arrayBuffer);
    } catch {
      return null;
    }
  }
}
