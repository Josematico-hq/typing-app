import { SamplePackProfile } from "./SamplePackProfile.js";
import { SynthClickProfile } from "./SynthClickProfile.js";

const PROFILE_CREAM = "cream";
const PROFILE_ALPACA = "alpaca";
const PROFILE_MX_BROWN = "mxBrown";
const PROFILE_BLUE_ALPS = "blueAlps";
const PROFILE_HOLY_PANDA = "holyPanda";
const PROFILE_MX_BLUE = "mxBlue";
const PROFILE_TOPRE = "topre";
const PROFILE_CLICKY = "clicky";
const PROFILE_SOFT = "soft";
const PROFILE_TYPEWRITER = "typewriter";

const SAMPLE_COUNT_PER_PACK = 5;
const SAMPLE_BASE_PATH = "/audio/switches";

const SAMPLE_PROFILE_GAIN = {
  [PROFILE_CREAM]: 0.85,
  [PROFILE_ALPACA]: 0.85,
  [PROFILE_MX_BROWN]: 0.95,
  [PROFILE_BLUE_ALPS]: 0.95,
  [PROFILE_HOLY_PANDA]: 0.95,
  [PROFILE_MX_BLUE]: 0.85,
  [PROFILE_TOPRE]: 1.05,
};

const CLICKY_PARAMS = {
  noiseFrequencyHz: 2400,
  noiseQ: 4,
  noiseGain: 0.55,
  noiseAttackSeconds: 0.001,
  noiseDecaySeconds: 0.028,
  bodyFrequencyHz: 0,
  bodyGain: 0,
  bodyAttackSeconds: 0,
  bodyDecaySeconds: 0,
};

const SOFT_PARAMS = {
  noiseFrequencyHz: 700,
  noiseQ: 2.5,
  noiseGain: 0.22,
  noiseAttackSeconds: 0.001,
  noiseDecaySeconds: 0.05,
  bodyFrequencyHz: 0,
  bodyGain: 0,
  bodyAttackSeconds: 0,
  bodyDecaySeconds: 0,
};

const TYPEWRITER_PARAMS = {
  noiseFrequencyHz: 1500,
  noiseQ: 3,
  noiseGain: 0.42,
  noiseAttackSeconds: 0.001,
  noiseDecaySeconds: 0.06,
  bodyFrequencyHz: 260,
  bodyGain: 0.12,
  bodyAttackSeconds: 0.002,
  bodyDecaySeconds: 0.1,
};

export const SOUND_PROFILE_DEFINITIONS = [
  { id: PROFILE_CREAM, labelKey: "settings.sound.profile.cream" },
  { id: PROFILE_ALPACA, labelKey: "settings.sound.profile.alpaca" },
  { id: PROFILE_MX_BROWN, labelKey: "settings.sound.profile.mxBrown" },
  { id: PROFILE_BLUE_ALPS, labelKey: "settings.sound.profile.blueAlps" },
  { id: PROFILE_HOLY_PANDA, labelKey: "settings.sound.profile.holyPanda" },
  { id: PROFILE_MX_BLUE, labelKey: "settings.sound.profile.mxBlue" },
  { id: PROFILE_TOPRE, labelKey: "settings.sound.profile.topre" },
  { id: PROFILE_CLICKY, labelKey: "settings.sound.profile.clicky" },
  { id: PROFILE_SOFT, labelKey: "settings.sound.profile.soft" },
  { id: PROFILE_TYPEWRITER, labelKey: "settings.sound.profile.typewriter" },
];

export const DEFAULT_SOUND_PROFILE_ID = PROFILE_CREAM;

const isKnownProfileId = (id) =>
  SOUND_PROFILE_DEFINITIONS.some((definition) => definition.id === id);

export const normalizeSoundProfileId = (id) =>
  isKnownProfileId(id) ? id : DEFAULT_SOUND_PROFILE_ID;

const buildSampleProfile = (profileId) =>
  new SamplePackProfile({
    basePath: `${SAMPLE_BASE_PATH}/${profileId}`,
    sampleCount: SAMPLE_COUNT_PER_PACK,
    gain: SAMPLE_PROFILE_GAIN[profileId] ?? 1,
  });

export const createSoundProfile = (id) => {
  const normalizedId = normalizeSoundProfileId(id);
  switch (normalizedId) {
    case PROFILE_CLICKY:
      return new SynthClickProfile(CLICKY_PARAMS);
    case PROFILE_SOFT:
      return new SynthClickProfile(SOFT_PARAMS);
    case PROFILE_TYPEWRITER:
      return new SynthClickProfile(TYPEWRITER_PARAMS);
    default:
      return buildSampleProfile(normalizedId);
  }
};
