import { useState } from 'react';
import {
  computeBestStreak,
  computeMilestones,
  formatDayNumber,
  formatLongFrenchDate,
  formatShortWeekday,
  getLastNDates,
  isDayActive,
  MOOD_OPTIONS,
  STAGE_DEFINITIONS,
} from '../data/presets';
import type { DailyLog, Habit, StageId, UserProfile } from '../types';

interface JourneyViewProps {
  todayKey: string;
  profile: UserProfile;
  habits: Habit[];
  logs: Record<string, DailyLog>;
  onAdvanceStage: (nextStage: StageId) => void;
}

export function JourneyView({
  todayKey,
  profile,
  habits,
  logs,
  onAdvanceStage,
}: JourneyViewProps) {
  const last7Dates = getLastNDates(7);
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const activeLast7 = last7Dates.filter((d) => isDayActive(logs[d])).length;
  const bestStreak = computeBestStreak(logs);
  const totalGestures = Object.values(logs).reduce(
    (sum, log) => sum + log.completedHabitIds.length,
    0
  );
  const milestones = computeMilestones(logs, profile.waterGoal);

  const selectedLog = logs[selectedDate];
  const habitTitleMap = new Map(habits.map((h) => [h.id, h.title]));
  const selectedMoodLabel =
    MOOD_OPTIONS.find((m) => m.id === selectedLog?.mood)?.label ?? 'Non renseigné';

  const activeHabitCount = habits.filter((h) => h.active).length || 1;
  const nextStage: StageId | null =
    profile.stage === 1 ? 2 : profile.stage === 2 ? 3 : null;
  const showStageSuggestion = nextStage !== null && activeLast7 >= 4;

  return (
    <div className="view-stack">
      <section className="greeting-block">
        <p className="greeting-date">
          {STAGE_DEFINITIONS[profile.stage].label} — {STAGE_DEFINITIONS[profile.stage].title}
        </p>
        <h1 className="greeting-title">Mon parcours</h1>
        <p className="greeting-sub">
          Chaque journée active compte. Regardez le chemin déjà parcouru, sans jamais vous
          juger sur un jour plus calme.
        </p>
      </section>

      <section className="stats-grid" aria-label="Chiffres encourageants">
        <div className="stat-card">
          <div className="stat-value">{activeLast7}/7</div>
          <div className="stat-label">Jours actifs (7 j.)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {bestStreak} {bestStreak > 1 ? 'j.' : 'j.'}
          </div>
          <div className="stat-label">Meilleure série</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalGestures}</div>
          <div className="stat-label">Gestes accomplis</div>
        </div>
      </section>

      {showStageSuggestion && nextStage ? (
        <section className="card card-sage" aria-label="Suggestion d’évolution">
          <div className="card-header">
            <h2 className="card-title">Prête pour l’étape suivante ?</h2>
          </div>
          <p className="progress-caption" style={{ marginTop: 0, marginBottom: 14 }}>
            Vous avez déjà été active <strong>{activeLast7} jours</strong> cette semaine. Si
            vous vous sentez en confiance, vous pouvez passer en douceur à{' '}
            <strong>
              {STAGE_DEFINITIONS[nextStage].label} : {STAGE_DEFINITIONS[nextStage].title}
            </strong>
            . Rien ne presse : vous choisissez le bon moment.
          </p>
          <button
            type="button"
            id="advance-stage-btn"
            className="btn btn-primary btn-compact"
            onClick={() => onAdvanceStage(nextStage)}
          >
            Passer à l’{STAGE_DEFINITIONS[nextStage].label.toLowerCase()}
          </button>
        </section>
      ) : null}

      <section className="card" aria-label="Les 7 derniers jours">
        <div className="card-header">
          <h2 className="card-title">Les 7 derniers jours</h2>
          <span className="card-kicker">Touchez un jour pour le détail</span>
        </div>

        <div className="week-strip" role="group" aria-label="Sélectionner un jour">
          {last7Dates.map((dateKey) => {
            const log = logs[dateKey];
            const count = log?.completedHabitIds.length ?? 0;
            const dotClass =
              count >= activeHabitCount && (log?.waterGlasses ?? 0) >= profile.waterGoal
                ? 'full'
                : isDayActive(log)
                  ? 'partial'
                  : '';
            const isSelected = selectedDate === dateKey;
            return (
              <button
                key={dateKey}
                type="button"
                id={`day-pill-${dateKey}`}
                className={`day-pill${isSelected ? ' selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedDate(dateKey)}
              >
                <span className="day-pill-name">{formatShortWeekday(dateKey)}</span>
                <span className="day-pill-num">{formatDayNumber(dateKey)}</span>
                <span className={`day-pill-dot${dotClass ? ` ${dotClass}` : ''}`} />
              </button>
            );
          })}
        </div>

        <div className="day-detail">
          <div className="day-detail-title">
            {selectedDate === todayKey ? 'Aujourd’hui — ' : ''}
            {formatLongFrenchDate(selectedDate)}
          </div>
          {selectedLog &&
          (selectedLog.completedHabitIds.length > 0 ||
            selectedLog.waterGlasses > 0 ||
            selectedLog.mood ||
            selectedLog.note) ? (
            <>
              <div className="day-detail-meta">
                <span>
                  <strong>Gestes :</strong> {selectedLog.completedHabitIds.length}
                </span>
                <span>
                  <strong>Eau :</strong> {selectedLog.waterGlasses} verres
                </span>
                <span>
                  <strong>Ressenti :</strong> {selectedMoodLabel}
                </span>
              </div>
              {selectedLog.completedHabitIds.length > 0 ? (
                <p className="progress-caption" style={{ marginTop: 8 }}>
                  {selectedLog.completedHabitIds
                    .map((id) => habitTitleMap.get(id))
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              ) : null}
              {selectedLog.note ? (
                <p className="day-detail-note">« {selectedLog.note} »</p>
              ) : null}
            </>
          ) : (
            <p className="progress-caption" style={{ marginTop: 0 }}>
              Aucun enregistrement pour cette journée. Une journée calme fait aussi partie du
              chemin.
            </p>
          )}
        </div>
      </section>

      <section className="card" aria-label="Mes jalons de motivation">
        <div className="card-header">
          <h2 className="card-title">Mes petits jalons</h2>
          <span className="card-kicker">
            {milestones.filter((m) => m.unlocked).length} / {milestones.length} atteints
          </span>
        </div>

        <div className="milestone-list">
          {milestones.map((m) => (
            <div key={m.id} className={`milestone-item${m.unlocked ? ' unlocked' : ''}`}>
              <div className="milestone-badge" aria-hidden="true">
                {m.unlocked ? '✓' : `${m.current}`}
              </div>
              <div className="milestone-body">
                <div className="milestone-title">{m.title}</div>
                <div className="milestone-desc">{m.description}</div>
                <div className="milestone-progress">
                  {m.unlocked ? 'Jalon atteint !' : `${m.current} / ${m.target}`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
