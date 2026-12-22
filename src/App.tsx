import { useEffect, useRef, useState } from 'react';
import { GuideView } from './components/GuideView';
import { JourneyView } from './components/JourneyView';
import { ProgramView } from './components/ProgramView';
import { TodayView } from './components/TodayView';
import { applyStagePreset, getLocalDateKey, STAGE_DEFINITIONS } from './data/presets';
import {
  exportBackupJson,
  importBackupJson,
  loadAppData,
  saveAppData,
} from './storage/storage';
import type {
  AppData,
  CategoryId,
  DailyLog,
  Habit,
  MoodId,
  PeriodId,
  StageId,
  TabId,
  TextSize,
  UserProfile,
} from './types';

function emptyLog(dateKey: string): DailyLog {
  return {
    date: dateKey,
    completedHabitIds: [],
    waterGlasses: 0,
    mood: '',
    note: '',
    updatedAt: new Date().toISOString(),
  };
}

const NAV_ITEMS: { id: TabId; label: string; icon: JSX.Element }[] = [
  {
    id: 'today',
    label: "Aujourd'hui",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'journey',
    label: 'Parcours',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 18l5-5 4 4 7-9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 8h5v5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'guide',
    label: 'Repères',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'program',
    label: 'Programme',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

const HEADER_TEXT_SIZES: { id: TextSize; short: string; label: string }[] = [
  { id: 'normal', short: 'A', label: 'Texte normal' },
  { id: 'large', short: 'A+', label: 'Texte grand' },
  { id: 'xlarge', short: 'A++', label: 'Texte très grand' },
];

export function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const todayKey = getLocalDateKey();
  const todayLog = data.logs[todayKey] ?? emptyLog(todayKey);
  const activeHabits = data.habits.filter((h) => h.active);

  useEffect(() => {
    document.documentElement.dataset.textSize = data.profile.textSize;
  }, [data.profile.textSize]);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const mutateTodayLog = (updater: (prev: DailyLog) => DailyLog) => {
    setData((prev) => {
      const current = prev.logs[todayKey] ?? emptyLog(todayKey);
      const next = { ...updater(current), date: todayKey, updatedAt: new Date().toISOString() };
      return { ...prev, logs: { ...prev.logs, [todayKey]: next } };
    });
  };

  const handleToggleHabit = (habitId: string) => {
    const alreadyDone = todayLog.completedHabitIds.includes(habitId);
    mutateTodayLog((curr) => ({
      ...curr,
      completedHabitIds: alreadyDone
        ? curr.completedHabitIds.filter((id) => id !== habitId)
        : [...curr.completedHabitIds, habitId],
    }));

    if (!alreadyDone) {
      const completedAfter = todayLog.completedHabitIds.length + 1;
      if (completedAfter >= activeHabits.length && activeHabits.length > 0) {
        showToast('Bravo, tous vos gestes du jour sont faits !');
      } else {
        showToast('Bien joué, un petit pas de plus.');
      }
    }
  };

  const handleChangeWater = (delta: number) => {
    const nextValue = Math.max(0, Math.min(20, todayLog.waterGlasses + delta));
    if (nextValue === todayLog.waterGlasses) return;
    mutateTodayLog((curr) => ({ ...curr, waterGlasses: nextValue }));
    if (delta > 0 && nextValue === data.profile.waterGoal) {
      showToast('Objectif d’eau atteint aujourd’hui !');
    }
  };

  const handleSetMood = (mood: MoodId) => {
    mutateTodayLog((curr) => ({ ...curr, mood }));
  };

  const handleSaveNote = (note: string) => {
    mutateTodayLog((curr) => ({ ...curr, note }));
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const handleSelectStage = (stage: StageId) => {
    const stageDef = STAGE_DEFINITIONS[stage];
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        stage,
        waterGoal: stageDef.waterGoal,
      },
      habits: applyStagePreset(prev.habits, stage),
    }));
    showToast(`${stageDef.label} activée : ${stageDef.title}`);
  };

  const handleToggleHabitActive = (habitId: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === habitId ? { ...h, active: !h.active } : h)),
    }));
  };

  const handleUpdateHabit = (
    habitId: string,
    patch: Partial<Pick<Habit, 'title' | 'subtitle' | 'period' | 'category'>>
  ) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)),
    }));
    showToast('Geste mis à jour.');
  };

  const handleDeleteHabit = (habitId: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
    showToast('Geste retiré.');
  };

  const handleAddHabit = (input: {
    title: string;
    subtitle: string;
    period: PeriodId;
    category: CategoryId;
  }) => {
    const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nextSortOrder =
      data.habits.reduce((max, h) => Math.max(max, h.sortOrder), 60) + 10;
    const newHabit: Habit = {
      id,
      title: input.title,
      subtitle: input.subtitle,
      period: input.period,
      category: input.category,
      active: true,
      sortOrder: nextSortOrder,
      isCustom: true,
    };
    setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    showToast('Nouveau geste ajouté à votre routine.');
  };

  const handleExportBackup = () => {
    const content = exportBackupJson(data);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pas-a-pas-sauvegarde-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File) => {
    const text = await file.text();
    const restored = importBackupJson(text);
    setData(restored);
    showToast('Sauvegarde restaurée.');
  };

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveTab('today')}
            aria-label="Revenir à l’onglet Aujourd’hui"
          >
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 192 192">
                <path
                  d="M54 126c0-40 31-70 76-74 2 45-26 78-68 78"
                  fill="#E9F3EE"
                />
                <path
                  d="M54 128c22-21 44-41 72-69"
                  stroke="#2D6A4F"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>
            <span>
              <span className="brand-name">Pas à Pas</span>
              <span className="brand-tagline">Ma routine bien-être au quotidien</span>
            </span>
          </button>

          <div className="text-size-switch" role="group" aria-label="Taille du texte">
            {HEADER_TEXT_SIZES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`text-size-btn${data.profile.textSize === opt.id ? ' active' : ''}`}
                aria-label={opt.label}
                aria-pressed={data.profile.textSize === opt.id}
                onClick={() => handleUpdateProfile({ textSize: opt.id })}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="app-shell">
        <nav className="desktop-nav" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              id={`nav-desktop-${item.id}`}
              className={`nav-tab${activeTab === item.id ? ' active' : ''}`}
              aria-current={activeTab === item.id ? 'page' : undefined}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {activeTab === 'today' ? (
          <TodayView
            todayKey={todayKey}
            profile={data.profile}
            activeHabits={activeHabits}
            todayLog={todayLog}
            onToggleHabit={handleToggleHabit}
            onChangeWater={handleChangeWater}
            onSetMood={handleSetMood}
            onSaveNote={handleSaveNote}
          />
        ) : null}

        {activeTab === 'journey' ? (
          <JourneyView
            todayKey={todayKey}
            profile={data.profile}
            habits={data.habits}
            logs={data.logs}
            onAdvanceStage={handleSelectStage}
          />
        ) : null}

        {activeTab === 'guide' ? <GuideView /> : null}

        {activeTab === 'program' ? (
          <ProgramView
            profile={data.profile}
            habits={data.habits}
            onUpdateProfile={handleUpdateProfile}
            onSelectStage={handleSelectStage}
            onToggleHabitActive={handleToggleHabitActive}
            onUpdateHabit={handleUpdateHabit}
            onDeleteHabit={handleDeleteHabit}
            onAddHabit={handleAddHabit}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        ) : null}
      </main>

      <nav className="mobile-nav" aria-label="Navigation principale mobile">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            id={`nav-mobile-${item.id}`}
            className={`nav-tab${activeTab === item.id ? ' active' : ''}`}
            aria-current={activeTab === item.id ? 'page' : undefined}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </>
  );
}
