import { useState } from 'react';
import {
  formatLongFrenchDate,
  getDailyEncouragement,
  MOOD_OPTIONS,
  PERIOD_LABELS,
  PERIOD_ORDER,
} from '../data/presets';
import type { DailyLog, Habit, MoodId, UserProfile } from '../types';

interface TodayViewProps {
  todayKey: string;
  profile: UserProfile;
  activeHabits: Habit[];
  todayLog: DailyLog;
  onToggleHabit: (habitId: string) => void;
  onChangeWater: (delta: number) => void;
  onSetMood: (mood: MoodId) => void;
  onSaveNote: (note: string) => void;
}

function getGreetingPrefix(name: string): string {
  const hour = new Date().getHours();
  const base = hour >= 18 ? 'Bonsoir' : hour >= 13 ? 'Bon après-midi' : 'Bonjour';
  return name.trim() ? `${base}, ${name.trim()}` : base;
}

export function TodayView({
  todayKey,
  profile,
  activeHabits,
  todayLog,
  onToggleHabit,
  onChangeWater,
  onSetMood,
  onSaveNote,
}: TodayViewProps) {
  const [noteDraft, setNoteDraft] = useState(todayLog.note);
  const [noteSaved, setNoteSaved] = useState(false);

  const completedSet = new Set(todayLog.completedHabitIds);
  const completedCount = activeHabits.filter((h) => completedSet.has(h.id)).length;
  const totalHabits = activeHabits.length;
  const waterDone = todayLog.waterGlasses >= profile.waterGoal ? 1 : 0;
  const totalScore = totalHabits + 1;
  const currentScore = completedCount + waterDone;
  const progressPct = totalScore > 0 ? Math.round((currentScore / totalScore) * 100) : 0;

  const groupedHabits = PERIOD_ORDER.map((period) => ({
    period,
    label: PERIOD_LABELS[period],
    items: activeHabits.filter((h) => h.period === period),
  })).filter((g) => g.items.length > 0);

  const displayGlasses = Math.max(profile.waterGoal, todayLog.waterGlasses);

  const handleSaveNote = () => {
    onSaveNote(noteDraft.trim());
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 2600);
  };

  return (
    <div className="view-stack">
      <section className="greeting-block" aria-label="Accueil du jour">
        <p className="greeting-date">{formatLongFrenchDate(todayKey)}</p>
        <h1 className="greeting-title">{getGreetingPrefix(profile.displayName)}</h1>
        <p className="greeting-sub">{getDailyEncouragement(todayKey)}</p>
      </section>

      <section className="card card-sage" aria-label="Progression du jour">
        <div className="card-header">
          <h2 className="card-title">Votre journée</h2>
          <span className="card-kicker">
            {completedCount}/{totalHabits} gestes · {todayLog.waterGlasses}/{profile.waterGoal}{' '}
            verres
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Avancement de la routine du jour"
        >
          <div
            className={`progress-fill${progressPct === 100 ? ' complete' : ''}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="progress-caption">
          {progressPct === 100
            ? 'Bravo ! Tous vos repères du jour sont remplis avec douceur.'
            : progressPct >= 50
              ? 'Vous êtes déjà à mi-chemin, continuez à votre rythme.'
              : 'Commencez simplement par le geste qui vous semble le plus facile.'}
        </p>
      </section>

      <section className="card" aria-label="Suivi de l’hydratation">
        <div className="card-header">
          <h2 className="card-title">Mon hydratation</h2>
          <span className="card-kicker">
            {todayLog.waterGlasses} / {profile.waterGoal} verres
          </span>
        </div>
        <p className="progress-caption" style={{ marginTop: 0 }}>
          Un verre d’eau plate, tiède ou une tisane sans sucre compte tout autant.
        </p>

        <div className="water-visual" aria-hidden="true">
          {Array.from({ length: displayGlasses }, (_, idx) => {
            const isExtra = idx >= profile.waterGoal && idx < todayLog.waterGlasses;
            const isFilled = idx < todayLog.waterGlasses && idx < profile.waterGoal;
            return (
              <div
                key={idx}
                className={`water-glass-dot${isFilled ? ' filled' : ''}${isExtra ? ' extra' : ''}`}
              >
                <div className="water-fill" />
              </div>
            );
          })}
        </div>

        <div className="water-actions">
          <button
            type="button"
            id="water-add-btn"
            className="btn btn-water"
            onClick={() => onChangeWater(1)}
          >
            + Ajouter un verre
          </button>
          <button
            type="button"
            id="water-remove-btn"
            className="btn btn-secondary"
            onClick={() => onChangeWater(-1)}
            disabled={todayLog.waterGlasses <= 0}
            aria-label="Retirer un verre d’eau"
          >
            − Retirer
          </button>
        </div>
      </section>

      <section aria-label="Ma routine du jour" className="view-stack" style={{ gap: '16px' }}>
        {groupedHabits.length === 0 ? (
          <div className="card">
            <p className="progress-caption" style={{ marginTop: 0 }}>
              Aucun geste actif pour le moment. Vous pouvez en réactiver ou en ajouter dans{' '}
              <strong>Mon Programme</strong>.
            </p>
          </div>
        ) : (
          groupedHabits.map((group) => (
            <div key={group.period} className="period-group">
              <h2 className="period-heading">{group.label}</h2>
              {group.items.map((habit) => {
                const done = completedSet.has(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    id={`habit-toggle-${habit.id}`}
                    className={`habit-row${done ? ' done' : ''}`}
                    aria-pressed={done}
                    onClick={() => onToggleHabit(habit.id)}
                  >
                    <span className="habit-check" aria-hidden="true">
                      {done ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="habit-body">
                      <span className="habit-title">{habit.title}</span>
                      {habit.subtitle ? (
                        <span className="habit-subtitle">{habit.subtitle}</span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </section>

      <section className="card" aria-label="Mon ressenti du jour">
        <div className="card-header">
          <h2 className="card-title">Comment je me sens aujourd’hui ?</h2>
        </div>

        <div className="mood-grid" role="group" aria-label="Choisir mon ressenti">
          {MOOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              id={`mood-btn-${option.id}`}
              className={`mood-btn${todayLog.mood === option.id ? ' selected' : ''}`}
              aria-pressed={todayLog.mood === option.id}
              onClick={() => onSetMood(todayLog.mood === option.id ? '' : option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label className="field-label" htmlFor="daily-note-input">
          Une petite note pour moi (facultatif)
        </label>
        <textarea
          id="daily-note-input"
          className="textarea"
          maxLength={600}
          placeholder="Ex. : Bonne énergie après la marche, dîner léger préparé..."
          value={noteDraft}
          onChange={(e) => {
            setNoteDraft(e.target.value);
            if (noteSaved) setNoteSaved(false);
          }}
        />
        <div className="note-actions">
          <button
            type="button"
            id="save-note-btn"
            className="btn btn-primary btn-compact"
            onClick={handleSaveNote}
          >
            Enregistrer ma note
          </button>
          {noteSaved ? <span className="inline-feedback">Note enregistrée</span> : null}
        </div>
      </section>
    </div>
  );
}
