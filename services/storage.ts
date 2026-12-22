import { DamageReport, User } from '../types';

const USER = 'autospector_user';
const HISTORY = 'autospector_history'; // before per-profile history, every profile shared this key
const historyKey = (user: User) => `${HISTORY}:${user.email.toLowerCase()}`;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

export function loadUser(): User | null {
  const user = read(USER) as Partial<User> | null;
  return typeof user?.email === 'string' && typeof user.name === 'string' ? { email: user.email, name: user.name } : null;
}

export function saveUser(user: User | null) {
  try {
    if (user) localStorage.setItem(USER, JSON.stringify(user));
    else localStorage.removeItem(USER);
  } catch { /* storage blocked: the profile lasts until the tab closes */ }
}

function readReports(key: string): DamageReport[] {
  const list = read(key);
  if (!Array.isArray(list)) return [];
  return list
    .filter((r) => r && Array.isArray(r.damages) && Array.isArray(r.vehicle_parts_visible))
    .map((r, i) => ({ ...r, date: r.date ?? '', id: r.id ?? `${r.date ?? 'saved'}-${i}` })); // older reports had no id
}

/** Save the newest reports that fit. Returns what was stored. */
export function saveHistory(user: User, reports: DamageReport[]): DamageReport[] {
  for (let keep = reports.length; keep > 0; keep--) {
    try {
      const kept = reports.slice(0, keep);
      localStorage.setItem(historyKey(user), JSON.stringify(kept));
      return kept;
    } catch { /* full: drop the oldest and try again */ }
  }
  return [];
}

export function loadHistory(user: User): DamageReport[] {
  const own = readReports(historyKey(user));
  const shared = readReports(HISTORY);
  if (!shared.length) return own;
  // Give the old shared history to the first profile that opens it, and only then remove the old copy.
  const merged = [...own, ...shared];
  if (saveHistory(user, merged).length === merged.length) localStorage.removeItem(HISTORY);
  return merged;
}
