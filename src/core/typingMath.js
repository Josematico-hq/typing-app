const MILLISECONDS_PER_SECOND = 1000;
const MILLISECONDS_PER_MINUTE = 60000;
const SECONDS_PER_MINUTE = 60;
const STANDARD_WORD_LENGTH = 5;
const PERCENT_BASE = 100;
const FULL_ACCURACY = 100;

const padSeconds = (seconds) => seconds.toString().padStart(2, "0");

export const formatElapsedTime = (elapsedMilliseconds) => {
  const totalSeconds = Math.floor(elapsedMilliseconds / MILLISECONDS_PER_SECOND);
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${minutes}:${padSeconds(seconds)}`;
};

export const formatRemainingTime = (remainingSeconds) => {
  const minutes = Math.floor(remainingSeconds / SECONDS_PER_MINUTE);
  const seconds = remainingSeconds % SECONDS_PER_MINUTE;
  return `${minutes}:${padSeconds(seconds)}`;
};

export const computeWordsPerMinute = (correctCount, elapsedMilliseconds) => {
  const minutes = elapsedMilliseconds / MILLISECONDS_PER_MINUTE;
  if (minutes <= 0) return 0;
  return Math.round(correctCount / STANDARD_WORD_LENGTH / minutes);
};

export const computeAccuracyPercent = (correctCount, totalKeystrokes) => {
  if (totalKeystrokes === 0) return FULL_ACCURACY;
  return Math.round((correctCount / totalKeystrokes) * PERCENT_BASE);
};
