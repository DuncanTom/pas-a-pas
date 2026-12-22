import { useRef, useState } from 'react';
import {
  CATEGORY_LABELS,
  PERIOD_LABELS,
  PERIOD_ORDER,
  STAGE_DEFINITIONS,
} from '../data/presets';
import type {
  CategoryId,
  Habit,
  PeriodId,
  StageId,
  TextSize,
  UserProfile,
} from '../types';

interface ProgramViewProps {
  profile: UserProfile;
  habits: Habit[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSelectStage: (stage: StageId) => void;
  onToggleHabitActive: (habitId: string) => void;
  onUpdateHabit: (habitId: string, patch: Partial<Pick<Habit, 'title' | 'subtitle' | 'period' | 'category'>>) => void;
  onDeleteHabit: (habitId: string) => void;
  onAddHabit: (input: {
    title: string;
    subtitle: string;
    period: PeriodId;
    category: CategoryId;
  }) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<void>;
}

const TEXT_SIZE_OPTIONS: { id: TextSize; label: string }[] = [
  { id: 'normal', label: 'Normal (A)' },
  { id: 'large', label: 'Grand (A+)' },
  { id: 'xlarge', label: 'Très grand (A++)' },
];

export function ProgramView({
  profile,
  habits,
  onUpdateProfile,
  onSelectStage,
  onToggleHabitActive,
  onUpdateHabit,
  onDeleteHabit,
  onAddHabit,
  onExportBackup,
  onImportBackup,
}: ProgramViewProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newPeriod, setNewPeriod] = useState<PeriodId>('matin');
  const [newCategory, setNewCategory] = useState<CategoryId>('alimentation');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddHabit({
      title: newTitle.trim(),
      subtitle: newSubtitle.trim(),
      period: newPeriod,
      category: newCategory,
    });
    setNewTitle('');
    setNewSubtitle('');
  };

  const startEdit = (habit: Habit) => {
    setEditingId(habit.id);
    setEditTitle(habit.title);
    setEditSubtitle(habit.subtitle);
    setConfirmDeleteId(null);
  };

  const saveEdit = (habitId: string) => {
    if (!editTitle.trim()) return;
    onUpdateHabit(habitId, {
      title: editTitle.trim(),
      subtitle: editSubtitle.trim(),
    });
    setEditingId(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImportBackup(file);
      setBackupMessage({ kind: 'ok', text: 'Sauvegarde restaurée avec succès.' });
    } catch (err) {
      setBackupMessage({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Impossible de lire ce fichier.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="view-stack">
      <section className="greeting-block">
        <p className="greeting-date">À votre rythme</p>
        <h1 className="greeting-title">Mon programme</h1>
        <p className="greeting-sub">
          Adaptez la taille du texte, votre objectif d’eau et vos gestes quotidiens selon vos
          envies du moment.
        </p>
      </section>

      <section className="card" aria-label="Préférences personnelles">
        <div className="card-header">
          <h2 className="card-title">Mes préférences</h2>
        </div>

        <div className="form-grid">
          <div>
            <label className="field-label" htmlFor="profile-name-input">
              Prénom affiché dans le message d’accueil (facultatif)
            </label>
            <input
              id="profile-name-input"
              type="text"
              className="input"
              maxLength={50}
              placeholder="Ex. : Marie"
              value={profile.displayName}
              onChange={(e) => onUpdateProfile({ displayName: e.target.value })}
            />
          </div>

          <div>
            <span className="field-label">Objectif d’eau quotidien</span>
            <div className="stepper-row">
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                aria-label="Diminuer l’objectif d’eau"
                disabled={profile.waterGoal <= 4}
                onClick={() =>
                  onUpdateProfile({ waterGoal: Math.max(4, profile.waterGoal - 1) })
                }
              >
                −
              </button>
              <span className="stepper-value">{profile.waterGoal} verres</span>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                aria-label="Augmenter l’objectif d’eau"
                disabled={profile.waterGoal >= 12}
                onClick={() =>
                  onUpdateProfile({ waterGoal: Math.min(12, profile.waterGoal + 1) })
                }
              >
                +
              </button>
            </div>
          </div>

          <div>
            <span className="field-label">Taille du texte</span>
            <div className="mood-grid" style={{ marginBottom: 0 }}>
              {TEXT_SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`mood-btn${profile.textSize === opt.id ? ' selected' : ''}`}
                  aria-pressed={profile.textSize === opt.id}
                  onClick={() => onUpdateProfile({ textSize: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="card" aria-label="Les 3 étapes progressives">
        <div className="card-header">
          <h2 className="card-title">Choisir mon étape</h2>
        </div>
        <p className="progress-caption" style={{ marginTop: 0, marginBottom: 14 }}>
          Passer d’une étape à l’autre ajuste vos gestes de base et votre objectif d’eau, tout
          en conservant vos gestes personnalisés.
        </p>

        <div className="stage-list">
          {([1, 2, 3] as StageId[]).map((stageId) => {
            const st = STAGE_DEFINITIONS[stageId];
            const isActive = profile.stage === stageId;
            return (
              <button
                key={stageId}
                type="button"
                id={`stage-select-${stageId}`}
                className={`stage-card${isActive ? ' active' : ''}`}
                aria-pressed={isActive}
                onClick={() => onSelectStage(stageId)}
              >
                <div className="stage-card-top">
                  <span className="stage-card-title">
                    {st.label} — {st.title}
                  </span>
                  {isActive ? <span className="stage-status">Active</span> : null}
                </div>
                <p className="stage-card-desc">{st.description}</p>
                <p className="stage-card-facts">
                  {st.habitCountLabel} · {st.waterGoal} verres d’eau · {st.walkLabel}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card" aria-label="Gérer mes gestes quotidiens">
        <div className="card-header">
          <h2 className="card-title">Mes gestes quotidiens</h2>
          <span className="card-kicker">
            {habits.filter((h) => h.active).length} actifs
          </span>
        </div>

        <div className="habit-manage-list">
          {habits.map((habit) => {
            const isEditing = editingId === habit.id;
            const isConfirmingDelete = confirmDeleteId === habit.id;
            return (
              <div
                key={habit.id}
                className={`habit-manage-item${habit.active ? '' : ' paused'}`}
              >
                {isEditing ? (
                  <div className="form-grid" style={{ gap: 10 }}>
                    <input
                      type="text"
                      className="input"
                      maxLength={120}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="Titre du geste"
                    />
                    <input
                      type="text"
                      className="input"
                      maxLength={200}
                      value={editSubtitle}
                      placeholder="Petit conseil (facultatif)"
                      onChange={(e) => setEditSubtitle(e.target.value)}
                      aria-label="Description du geste"
                    />
                    <div className="habit-manage-actions" style={{ marginTop: 2 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-compact"
                        onClick={() => saveEdit(habit.id)}
                      >
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={() => setEditingId(null)}
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="habit-manage-top">
                      <div>
                        <div className="habit-manage-title">{habit.title}</div>
                        <div className="habit-manage-meta">
                          {PERIOD_LABELS[habit.period]} · {CATEGORY_LABELS[habit.category]} ·{' '}
                          {habit.active ? 'Affiché chaque jour' : 'En pause'}
                        </div>
                      </div>
                    </div>
                    <div className="habit-manage-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={() => onToggleHabitActive(habit.id)}
                      >
                        {habit.active ? 'Mettre en pause' : 'Réactiver'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={() => startEdit(habit)}
                      >
                        Modifier
                      </button>
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-compact"
                            onClick={() => {
                              onDeleteHabit(habit.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-compact"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Garder
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-compact"
                          onClick={() => setConfirmDeleteId(habit.id)}
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <form className="add-form" onSubmit={handleAddSubmit}>
          <h3 className="card-title" style={{ fontSize: '1.08rem' }}>
            Ajouter un geste personnel
          </h3>
          <div>
            <label className="field-label" htmlFor="new-habit-title">
              Quel petit geste voulez-vous ajouter ?
            </label>
            <input
              id="new-habit-title"
              type="text"
              className="input"
              maxLength={120}
              placeholder="Ex. : Boire une tisane de romarin après le déjeuner"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="new-habit-subtitle">
              Petit rappel utile (facultatif)
            </label>
            <input
              id="new-habit-subtitle"
              type="text"
              className="input"
              maxLength={200}
              placeholder="Ex. : Sans sucre, bien chaude"
              value={newSubtitle}
              onChange={(e) => setNewSubtitle(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="field-label" htmlFor="new-habit-period">
                Moment
              </label>
              <select
                id="new-habit-period"
                className="select"
                value={newPeriod}
                onChange={(e) => setNewPeriod(e.target.value as PeriodId)}
              >
                {PERIOD_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {PERIOD_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="new-habit-category">
                Thème
              </label>
              <select
                id="new-habit-category"
                className="select"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CategoryId)}
              >
                {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            id="add-habit-btn"
            className="btn btn-primary"
            disabled={!newTitle.trim()}
          >
            + Ajouter ce geste
          </button>
        </form>
      </section>

      <section className="card" aria-label="Sauvegarde et transfert">
        <div className="card-header">
          <h2 className="card-title">Sauvegarde & transfert</h2>
        </div>
        <p className="progress-caption" style={{ marginTop: 0 }}>
          Vos données restent enregistrées sur cet appareil. Vous pouvez télécharger une copie
          pour les garder précieusement ou les transférer sur un téléphone ou une tablette.
        </p>
        <div className="backup-actions">
          <button
            type="button"
            id="export-backup-btn"
            className="btn btn-secondary btn-compact"
            onClick={() => {
              onExportBackup();
              setBackupMessage({ kind: 'ok', text: 'Fichier de sauvegarde téléchargé.' });
            }}
          >
            Télécharger une sauvegarde
          </button>
          <button
            type="button"
            id="import-backup-btn"
            className="btn btn-secondary btn-compact"
            onClick={() => fileInputRef.current?.click()}
          >
            Restaurer une sauvegarde
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden-file-input"
            onChange={handleFileChange}
          />
        </div>
        {backupMessage ? (
          <p
            className="inline-feedback"
            role={backupMessage.kind === 'error' ? 'alert' : 'status'}
            style={{
              marginTop: 10,
              color: backupMessage.kind === 'error' ? 'var(--danger)' : 'var(--sage)',
            }}
          >
            {backupMessage.text}
          </p>
        ) : null}
      </section>
    </div>
  );
}
