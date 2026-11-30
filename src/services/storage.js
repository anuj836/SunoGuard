// localStorage persistence for family contact and check history

const FAMILY_KEY = 'sunoguard_family_contact';
const HISTORY_KEY = 'sunoguard_history';

const DEFAULT_FAMILY = {
  name: 'Rohan (Beta)',
  phone: '919876543210',
};

export function getFamilyContact() {
  try {
    const stored = localStorage.getItem(FAMILY_KEY);
    return stored ? JSON.parse(stored) : { ...DEFAULT_FAMILY };
  } catch {
    return { ...DEFAULT_FAMILY };
  }
}

export function saveFamilyContact(contact) {
  localStorage.setItem(FAMILY_KEY, JSON.stringify(contact));
}

export function getHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addToHistory(entry) {
  const history = getHistory();
  history.unshift({
    id: Date.now(),
    timestamp: new Date().toLocaleString('en-IN'),
    ...entry,
  });
  // Keep last 50 entries
  if (history.length > 50) history.length = 50;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  return history;
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}
