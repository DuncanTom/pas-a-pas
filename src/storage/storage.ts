import { createPresetHabits } from '../data/presets';
import type { AppData, DailyLog, Habit, StageId, TextSize } from '../types';

const STORAGE_KEY = 'pas_a_pas_data_v1';

/**
 * Couche de stockage locale autonome (localStorage).
 * Pour activer plus tard une synchronisation multi-appareils sur Cloudflare,
 * il suffira de brancher ces fonctions sur un Worker + base Cloudflare D1 ou KV.
 */

export function createInitialData(): AppData {
  return {
    version: 1,
    profile: {
      displayName: '',
      stage: 1,
      waterGoal: 6,
      textSize: 'normal',
    },
    habits: createPresetHabits(1),
    logs: {},
  };
}

function isValidStage(val: unknown): val is StageId {
  return val === 1 || val === 2 || val === 3;
}

function isValidTextSize(val: unknown): val is TextSize {
  return val === 'normal' || val === 'large' || val === 'xlarge';
}

function sanitizeHabit(raw: unknown, index: number): Habit | null {
  if (!raw || typeof raw !== 'object') return null;
  const h = raw as Record<string, unknown>;
  if (typeof h.id !== 'string' || typeof h.title !== 'string' || !h.title.trim()) {
    return null;
  }
  const period =
    h.period === 'matin' || h.period === 'midi' || h.period === 'soir' || h.period === 'journee'
      ? h.period
      : 'journee';
  const category =
    h.category === 'hydratation' ||
    h.category === 'alimentation' ||
    h.category === 'mouvement' ||
    h.category === 'repos'
      ? h.category
      : 'alimentation';

  return {
    id: h.id,
    title: h.title.trim().slice(0, 120),
    subtitle: typeof h.subtitle === 'string' ? h.subtitle.trim().slice(0, 200) : '',
    period,
    category,
    active: typeof h.active === 'boolean' ? h.active : true,
    sortOrder: typeof h.sortOrder === 'number' && Number.isFinite(h.sortOrder) ? h.sortOrder : 100 + index,
    isCustom: typeof h.isCustom === 'boolean' ? h.isCustom : true,
    presetKey: typeof h.presetKey === 'string' ? h.presetKey : undefined,
  };
}

function sanitizeLog(dateKey: string, raw: unknown): DailyLog | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !raw || typeof raw !== 'object') return null;
  const l = raw as Record<string, unknown>;
  const mood =
    l.mood === 'bien' || l.mood === 'moyen' || l.mood === 'fatiguee' ? l.mood : '';
  const completedHabitIds = Array.isArray(l.completedHabitIds)
    ? l.completedHabitIds.filter((id): id is string => typeof id === 'string').slice(0, 40)
    : [];
  const waterGlasses =
    typeof l.waterGlasses === 'number' && Number.isFinite(l.waterGlasses)
      ? Math.max(0, Math.min(20, Math.round(l.waterGlasses)))
      : 0;

  return {
    date: dateKey,
    completedHabitIds,
    waterGlasses,
    mood,
    note: typeof l.note === 'string' ? l.note.slice(0, 600) : '',
    updatedAt: typeof l.updatedAt === 'string' ? l.updatedAt : new Date().toISOString(),
  };
}

function normalizeData(parsed: unknown): AppData {
  const fallback = createInitialData();
  if (!parsed || typeof parsed !== 'object') return fallback;
  const p = parsed as Record<string, unknown>;
  const rawProfile =
    p.profile && typeof p.profile === 'object' ? (p.profile as Record<string, unknown>) : {};

  const stage: StageId = isValidStage(rawProfile.stage) ? rawProfile.stage : 1;
  const waterGoal =
    typeof rawProfile.waterGoal === 'number' && Number.isFinite(rawProfile.waterGoal)
      ? Math.max(4, Math.min(12, Math.round(rawProfile.waterGoal)))
      : 6;
  const textSize: TextSize = isValidTextSize(rawProfile.textSize)
    ? rawProfile.textSize
    : 'normal';
  const displayName =
    typeof rawProfile.displayName === 'string' ? rawProfile.displayName.trim().slice(0, 50) : '';

  const rawHabits = Array.isArray(p.habits) ? p.habits : [];
  const habits = rawHabits
    .map((item, idx) => sanitizeHabit(item, idx))
    .filter((item): item is Habit => item !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const logs: Record<string, DailyLog> = {};
  if (p.logs && typeof p.logs === 'object' && !Array.isArray(p.logs)) {
    for (const [key, val] of Object.entries(p.logs as Record<string, unknown>)) {
      const cleaned = sanitizeLog(key, val);
      if (cleaned) logs[key] = cleaned;
    }
  }

  return {
    version: 1,
    profile: { displayName, stage, waterGoal, textSize },
    habits: habits.length > 0 ? habits : createPresetHabits(stage),
    logs,
  };
}

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    return normalizeData(JSON.parse(raw));
  } catch {
    return createInitialData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Stockage local indisponible ou plein : on n'interrompt pas la navigation.
  }
}

export function exportBackupJson(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function importBackupJson(rawText: string): AppData {
  const parsed: unknown = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object' || !('profile' in parsed) || !('logs' in parsed)) {
    throw new Error('Ce fichier ne semble pas être une sauvegarde Pas à Pas valide.');
  }
  return normalizeData(parsed);
}
