import { randomInRange } from "../randomInRange.js";

const TINY_GAIN = 0.0001;
const NOISE_BUFFER_DURATION_SECONDS = 0.18;
const SYNTH_GAIN_VARIATION = 0.18;
const SYNTH_FREQUENCY_VARIATION = 0.04;

export class SynthClickProfile {
  #params;
  #noiseBuffer = null;

  constructor(params) {
    this.#params = params;
  }

  prepare(audioContext) {
    this.#noiseBuffer = this.#buildNoiseBuffer(audioContext);
  }

  play({ audioContext, destination }) {
    const startTime = audioContext.currentTime;
    this.#playNoiseClick(audioContext, destination, startTime);
    if (this.#params.bodyGain > 0) this.#playSineBody(audioContext, destination, startTime);
  }

  #buildNoiseBuffer(audioContext) {
    const sampleRate = audioContext.sampleRate;
    const length = Math.floor(sampleRate * NOISE_BUFFER_DURATION_SECONDS);
    const buffer = audioContext.createBuffer(1, length, sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      channel[index] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  #playNoiseClick(audioContext, destination, startTime) {
    const source = audioContext.createBufferSource();
    source.buffer = this.#noiseBuffer;
    const filter = audioContext.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = this.#randomizedFrequency(this.#params.noiseFrequencyHz);
    filter.Q.value = this.#params.noiseQ;
    const gainNode = audioContext.createGain();
    const peakGain = this.#randomizedGain(this.#params.noiseGain);
    const endTime = this.#scheduleEnvelope(
      gainNode,
      startTime,
      peakGain,
      this.#params.noiseAttackSeconds,
      this.#params.noiseDecaySeconds,
    );
    source.connect(filter).connect(gainNode).connect(destination);
    source.start(startTime);
    source.stop(endTime);
  }

  #playSineBody(audioContext, destination, startTime) {
    const oscillator = audioContext.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = this.#randomizedFrequency(this.#params.bodyFrequencyHz);
    const gainNode = audioContext.createGain();
    const peakGain = this.#randomizedGain(this.#params.bodyGain);
    const endTime = this.#scheduleEnvelope(
      gainNode,
      startTime,
      peakGain,
      this.#params.bodyAttackSeconds,
      this.#params.bodyDecaySeconds,
    );
    oscillator.connect(gainNode).connect(destination);
    oscillator.start(startTime);
    oscillator.stop(endTime);
  }

  #scheduleEnvelope(gainNode, startTime, peakGain, attackSeconds, decaySeconds) {
    const peakTime = startTime + attackSeconds;
    const endTime = peakTime + decaySeconds;
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, peakTime);
    gainNode.gain.exponentialRampToValueAtTime(TINY_GAIN, endTime);
    return endTime;
  }

  #randomizedGain(baseGain) {
    return baseGain * randomInRange(1 - SYNTH_GAIN_VARIATION, 1 + SYNTH_GAIN_VARIATION);
  }

  #randomizedFrequency(baseFrequency) {
    return (
      baseFrequency *
      randomInRange(1 - SYNTH_FREQUENCY_VARIATION, 1 + SYNTH_FREQUENCY_VARIATION)
    );
  }
}
