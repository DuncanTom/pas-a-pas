import { useState } from 'react';
import { GUIDE_DATA, type MealIdea } from '../data/presets';

export function GuideView() {
  const [activeMealId, setActiveMealId] = useState<MealIdea['id']>('dejeuner');
  const activeMeal =
    GUIDE_DATA.meals.find((m) => m.id === activeMealId) ?? GUIDE_DATA.meals[0];

  return (
    <div className="view-stack">
      <section className="greeting-block">
        <p className="greeting-date">Simplicité & équilibre</p>
        <h1 className="greeting-title">Mes repères</h1>
        <p className="greeting-sub">
          Des lignes directrices claires pour soulager le foie au quotidien, sans régime strict
          ni calculs compliqués.
        </p>
      </section>

      <section className="card card-sage" aria-label="La règle d’or">
        <div className="card-header">
          <h2 className="card-title">La règle d’or de l’assiette</h2>
        </div>
        <p style={{ fontSize: '1.02rem', color: 'var(--ink)' }}>{GUIDE_DATA.goldenRule}</p>
      </section>

      <section className="card" aria-label="À privilégier au quotidien">
        <div className="card-header">
          <h2 className="card-title">À privilégier au quotidien</h2>
        </div>
        <div className="guide-list">
          {GUIDE_DATA.favor.map((item) => (
            <div key={item.title} className="guide-item">
              <div className="guide-item-title favor">{item.title}</div>
              <p className="guide-item-text">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card card-honey" aria-label="À limiter en douceur">
        <div className="card-header">
          <h2 className="card-title">À limiter en douceur</h2>
        </div>
        <div className="guide-list">
          {GUIDE_DATA.limit.map((item) => (
            <div key={item.title} className="guide-item">
              <div className="guide-item-title limit">{item.title}</div>
              <p className="guide-item-text">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card" aria-label="Idées simples de repas">
        <div className="card-header">
          <h2 className="card-title">Idées simples de repas</h2>
        </div>

        <div className="meal-tabs" role="tablist" aria-label="Moments de repas">
          {GUIDE_DATA.meals.map((meal) => (
            <button
              key={meal.id}
              type="button"
              role="tab"
              id={`meal-tab-${meal.id}`}
              aria-selected={activeMealId === meal.id}
              className={`meal-tab${activeMealId === meal.id ? ' active' : ''}`}
              onClick={() => setActiveMealId(meal.id)}
            >
              {meal.label}
            </button>
          ))}
        </div>

        <p className="progress-caption" style={{ marginTop: 0 }}>
          {activeMeal.intro}
        </p>
        <ul className="meal-list">
          {activeMeal.ideas.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
      </section>

      <section className="card" aria-label="Mouvement et repos">
        <div className="card-header">
          <h2 className="card-title">Mouvement & repos</h2>
        </div>
        <div className="guide-list">
          {GUIDE_DATA.movementAndRest.map((item) => (
            <div key={item.title} className="guide-item">
              <div className="guide-item-title">{item.title}</div>
              <p className="guide-item-text">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="disclaimer">{GUIDE_DATA.disclaimer}</p>
    </div>
  );
}
