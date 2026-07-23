const STORAGE_KEY = 'charades-scores-v1';

export function loadScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScore(entry) {
  const scores = loadScores();
  scores.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores.slice(0, 50)));
  return scores;
}

export function clearScores() {
  localStorage.removeItem(STORAGE_KEY);
}
