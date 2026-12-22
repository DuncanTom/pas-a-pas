import type {
  CategoryId,
  DailyLog,
  Habit,
  Milestone,
  MoodId,
  PeriodId,
  StageDefinition,
  StageId,
} from '../types';

export const PERIOD_LABELS: Record<PeriodId, string> = {
  matin: 'Matin',
  midi: 'Midi',
  soir: 'Après-midi & Soir',
  journee: 'Dans la journée',
};

export const PERIOD_ORDER: PeriodId[] = ['matin', 'midi', 'journee', 'soir'];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  hydratation: 'Hydratation',
  alimentation: 'Alimentation',
  mouvement: 'Mouvement',
  repos: 'Repos',
};

export const MOOD_OPTIONS: { id: Exclude<MoodId, ''>; label: string }[] = [
  { id: 'bien', label: 'En forme' },
  { id: 'moyen', label: 'Moyen' },
  { id: 'fatiguee', label: 'Fatiguée' },
];

export const STAGE_DEFINITIONS: Record<StageId, StageDefinition> = {
  1: {
    id: 1,
    label: 'Étape 1',
    title: 'Démarrer en douceur',
    description:
      'Quatre gestes simples et faciles à tenir chaque jour pour donner un premier répit à votre foie, sans pression.',
    waterGoal: 6,
    habitCountLabel: '4 gestes essentiels',
    walkLabel: '15 min de marche',
  },
  2: {
    id: 2,
    label: 'Étape 2',
    title: 'Installer la routine',
    description:
      'Les bases sont déjà là. On allonge un peu la marche et on réduit en douceur les sucres rapides entre les repas.',
    waterGoal: 7,
    habitCountLabel: '5 gestes réguliers',
    walkLabel: '20 min de marche',
  },
  3: {
    id: 3,
    label: 'Étape 3',
    title: 'Prendre son rythme',
    description:
      'Un équilibre durable et apaisé : hydratation complète, marche régulière et fin de soirée réparatrice.',
    waterGoal: 8,
    habitCountLabel: '6 gestes complets',
    walkLabel: '30 min de marche',
  },
};

interface PresetHabitTemplate {
  presetKey: string;
  minStage: StageId;
  period: PeriodId;
  category: CategoryId;
  sortOrder: number;
  byStage: Partial<Record<StageId, { title: string; subtitle: string }>>;
}

const PRESET_TEMPLATES: PresetHabitTemplate[] = [
  {
    presetKey: 'water_morning',
    minStage: 1,
    period: 'matin',
    category: 'hydratation',
    sortOrder: 10,
    byStage: {
      1: {
        title: "Boire un grand verre d'eau au réveil",
        subtitle: 'Eau tiède ou tempérée, tranquillement avant le petit-déjeuner.',
      },
    },
  },
  {
    presetKey: 'green_veg',
    minStage: 1,
    period: 'midi',
    category: 'alimentation',
    sortOrder: 20,
    byStage: {
      1: {
        title: 'Ajouter une portion de légumes verts',
        subtitle: 'Courgette, brocoli, haricots verts, épinards ou salade croquante.',
      },
    },
  },
  {
    presetKey: 'daily_walk',
    minStage: 1,
    period: 'journee',
    category: 'mouvement',
    sortOrder: 30,
    byStage: {
      1: {
        title: 'Marcher 15 minutes à mon rythme',
        subtitle: 'Dehors ou dans la maison, l’important est de bouger un peu.',
      },
      2: {
        title: 'Marcher 20 minutes à mon rythme',
        subtitle: 'Après le déjeuner ou en fin d’après-midi pour aider la digestion.',
      },
      3: {
        title: 'Marcher 30 minutes (en 1 ou 2 fois)',
        subtitle: 'Par exemple deux petites balades de 15 minutes dans la journée.',
      },
    },
  },
  {
    presetKey: 'avoid_sugar',
    minStage: 2,
    period: 'journee',
    category: 'alimentation',
    sortOrder: 35,
    byStage: {
      2: {
        title: 'Éviter les sucres rapides et grignotages',
        subtitle: 'En cas de petit creux : quelques amandes, un fruit entier ou une tisane.',
      },
    },
  },
  {
    presetKey: 'light_dinner',
    minStage: 1,
    period: 'soir',
    category: 'alimentation',
    sortOrder: 40,
    byStage: {
      1: {
        title: 'Dîner léger et sans alcool',
        subtitle: 'Une soupe, des légumes cuits et une petite protéine facile à digérer.',
      },
    },
  },
  {
    presetKey: 'calm_bedtime',
    minStage: 3,
    period: 'soir',
    category: 'repos',
    sortOrder: 50,
    byStage: {
      3: {
        title: 'Tisane douce et coucher apaisé avant 23h',
        subtitle: 'Le foie récupère et se nettoie surtout pendant un sommeil calme.',
      },
    },
  },
];

function getTemplateCopyForStage(
  tpl: PresetHabitTemplate,
  stage: StageId
): { title: string; subtitle: string } {
  if (stage === 3 && tpl.byStage[3]) return tpl.byStage[3];
  if (stage >= 2 && tpl.byStage[2]) return tpl.byStage[2];
  return tpl.byStage[1] ?? tpl.byStage[2] ?? tpl.byStage[3]!;
}

export function createPresetHabits(stage: StageId): Habit[] {
  return PRESET_TEMPLATES.map((tpl) => {
    const copy = getTemplateCopyForStage(tpl, stage);
    return {
      id: `preset_${tpl.presetKey}`,
      presetKey: tpl.presetKey,
      title: copy.title,
      subtitle: copy.subtitle,
      period: tpl.period,
      category: tpl.category,
      active: stage >= tpl.minStage,
      sortOrder: tpl.sortOrder,
      isCustom: false,
    };
  });
}

export function applyStagePreset(currentHabits: Habit[], targetStage: StageId): Habit[] {
  const customHabits = currentHabits.filter((h) => h.isCustom);
  const existingByKey = new Map<string, Habit>();
  for (const habit of currentHabits) {
    if (!habit.isCustom && habit.presetKey) {
      existingByKey.set(habit.presetKey, habit);
    }
  }

  const updatedPresets = PRESET_TEMPLATES.map((tpl) => {
    const copy = getTemplateCopyForStage(tpl, targetStage);
    const existing = existingByKey.get(tpl.presetKey);
    return {
      id: existing ? existing.id : `preset_${tpl.presetKey}`,
      presetKey: tpl.presetKey,
      title: copy.title,
      subtitle: copy.subtitle,
      period: tpl.period,
      category: tpl.category,
      active: targetStage >= tpl.minStage,
      sortOrder: tpl.sortOrder,
      isCustom: false,
    };
  });

  return [...updatedPresets, ...customHabits].sort((a, b) => a.sortOrder - b.sortOrder);
}

export const ENCOURAGEMENTS: string[] = [
  'Chaque petit geste compte aujourd’hui, même le plus simple.',
  'Votre foie aime la régularité, pas la perfection.',
  'Avancez tranquillement, un verre d’eau et un pas après l’autre.',
  'Hier est passé, aujourd’hui est une belle page neuve.',
  'Vous prenez soin de vous, et c’est déjà une grande victoire.',
  'Un repas simple et coloré suffit pour alléger la journée.',
  'Pas besoin d’en faire trop : la douceur va plus loin.',
  'Quelques minutes de marche valent bien mieux que rien.',
  'Écoutez votre fatigue et accordez-vous le droit de ralentir.',
  'La constance se construit en silence, jour après jour.',
  'Chaque verre d’eau est un petit coup de pouce immédiat.',
  'Soyez fière de ce que vous faites déjà pour votre santé.',
  'Un dîner léger ce soir offre une nuit plus reposante.',
  'Respirez calmement : vous êtes sur le bon chemin.',
];

export function getDailyEncouragement(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  const year = parts[0] || 2026;
  const month = (parts[1] || 1) - 1;
  const day = parts[2] || 1;
  const date = new Date(year, month, day);
  const start = new Date(year, 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86_400_000);
  return ENCOURAGEMENTS[Math.abs(dayOfYear) % ENCOURAGEMENTS.length];
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLastNDates(n: number, endDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    keys.push(getLocalDateKey(d));
  }
  return keys;
}

export function formatLongFrenchDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatShortWeekday(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'short' })
    .format(date)
    .replace('.', '');
}

export function formatDayNumber(dateKey: string): string {
  const [, , d] = dateKey.split('-');
  return String(Number(d));
}

export function isDayActive(log: DailyLog | undefined): boolean {
  if (!log) return false;
  return log.completedHabitIds.length > 0 || log.waterGlasses >= 3;
}

export function computeBestStreak(logs: Record<string, DailyLog>): number {
  const activeDates = Object.keys(logs)
    .filter((key) => isDayActive(logs[key]))
    .sort();
  if (activeDates.length === 0) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < activeDates.length; i += 1) {
    const [y1, m1, d1] = activeDates[i - 1].split('-').map(Number);
    const [y2, m2, d2] = activeDates[i].split('-').map(Number);
    const prev = new Date(y1, m1 - 1, d1);
    const curr = new Date(y2, m2 - 1, d2);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      current += 1;
      if (current > best) best = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return best;
}

export function computeMilestones(
  logs: Record<string, DailyLog>,
  waterGoal: number
): Milestone[] {
  const allLogs = Object.values(logs);
  const activeDays = allLogs.filter((l) => isDayActive(l)).length;
  const waterGoalDays = allLogs.filter((l) => l.waterGlasses >= waterGoal).length;
  const totalGestures = allLogs.reduce((sum, l) => sum + l.completedHabitIds.length, 0);

  return [
    {
      id: 'first_step',
      title: 'Premier pas',
      description: 'Compléter votre première journée avec au moins un geste.',
      current: Math.min(activeDays, 1),
      target: 1,
      unlocked: activeDays >= 1,
    },
    {
      id: 'three_days',
      title: 'Élan de 3 jours',
      description: 'Être active 3 jours au fil de votre parcours.',
      current: Math.min(activeDays, 3),
      target: 3,
      unlocked: activeDays >= 3,
    },
    {
      id: 'clear_water',
      title: 'Source claire',
      description: `Atteindre votre objectif d’eau (${waterGoal} verres) 3 fois.`,
      current: Math.min(waterGoalDays, 3),
      target: 3,
      unlocked: waterGoalDays >= 3,
    },
    {
      id: 'week_cap',
      title: 'Cap de la semaine',
      description: 'Cumuler 7 journées de routine douce.',
      current: Math.min(activeDays, 7),
      target: 7,
      unlocked: activeDays >= 7,
    },
    {
      id: 'calm_regularity',
      title: 'Régularité apaisée',
      description: 'Accomplir 20 petits gestes pour votre bien-être.',
      current: Math.min(totalGestures, 20),
      target: 20,
      unlocked: totalGestures >= 20,
    },
  ];
}

export interface GuideItem {
  title: string;
  text: string;
}

export interface MealIdea {
  id: 'petit-dej' | 'dejeuner' | 'collation' | 'diner';
  label: string;
  intro: string;
  ideas: string[];
}

export const GUIDE_DATA: {
  goldenRule: string;
  favor: GuideItem[];
  limit: GuideItem[];
  meals: MealIdea[];
  movementAndRest: GuideItem[];
  disclaimer: string;
} = {
  goldenRule:
    'La moitié de l’assiette en légumes, un quart en protéines douces, un quart en féculents complets — et de l’eau tout au long de la journée.',
  favor: [
    {
      title: 'Légumes verts & amers',
      text: 'Artichaut, endive, brocoli, courgette, radis noir, épinards, fenouil et haricots verts soutiennent naturellement la digestion.',
    },
    {
      title: 'Bonnes graisses en petite quantité',
      text: 'Un filet d’huile d’olive vierge, une poignée de noix ou d’amandes, quelques sardines ou un peu de maquereau.',
    },
    {
      title: 'Protéines simples et digestes',
      text: 'Volaille sans peau, poisson blanc, œufs, lentilles ou pois chiches bien cuits, yaourt nature sans sucre ajouté.',
    },
    {
      title: 'Eau & tisanes sans sucre',
      text: 'Eau plate ou tiède citronnée si bien tolérée, infusions de romarin, pissenlit, camomille ou menthe douce.',
    },
  ],
  limit: [
    {
      title: 'Sucres rapides et boissons sucrées',
      text: 'Sodas, jus de fruits industriels, pâtisseries et confitures sollicitent fortement le foie : on les garde pour de rares occasions.',
    },
    {
      title: 'Alcool',
      text: 'Même en petite quantité, l’alcool fatigue le foie. Le mettre en pause offre souvent un regain d’énergie en quelques semaines.',
    },
    {
      title: 'Produits ultra-transformés',
      text: 'Plats préparés, charcuteries, biscuits salés et sauces industrielles cachent souvent beaucoup de sucre, de sel et de graisses.',
    },
    {
      title: 'Dîners copieux ou tardifs',
      text: 'Manger léger et un peu plus tôt aide le corps à se reposer pendant la nuit plutôt que de digérer.',
    },
  ],
  meals: [
    {
      id: 'petit-dej',
      label: 'Petit-déjeuner',
      intro: 'Un réveil sans pic de sucre, qui tient bien jusqu’à midi :',
      ideas: [
        '1 bol de fromage blanc ou yaourt nature + quelques noix + 1 fruit frais de saison.',
        '1 ou 2 tranches de pain complet avec un filet d’huile d’olive ou un œuf mollet + thé ou tisane sans sucre.',
        'Flocons d’avoine cuits à l’eau ou au lait demi-écrémé, cannelle et petits morceaux de pomme.',
      ],
    },
    {
      id: 'dejeuner',
      label: 'Déjeuner',
      intro: 'Le repas principal, rassasiant mais facile à digérer :',
      ideas: [
        'Filet de poisson blanc au citron, courgettes vapeur et une petite portion de riz complet.',
        'Blanc de poulet grillé aux herbes, grande poêlée de brocoli/carottes et lentilles vertes.',
        'Salade tiède d’endives, noix, haricots verts et œufs durs avec un filet d’huile d’olive.',
      ],
    },
    {
      id: 'collation',
      label: 'Collation',
      intro: 'Si une petite faim arrive dans l’après-midi :',
      ideas: [
        'Une pomme ou une poire entière (plutôt qu’un jus) avec un grand verre d’eau.',
        'Une petite poignée d’amandes nature non salées (environ 8 à 10 amandes).',
        'Une infusion chaude de romarin ou verveine avec 1 yaourt nature.',
      ],
    },
    {
      id: 'diner',
      label: 'Dîner léger',
      intro: 'Simple, chaud et apaisant pour une bonne nuit :',
      ideas: [
        'Velouté maison de légumes verts (courgette, poireau, épinards) + 1 tranche de pain complet.',
        'Omelette aux fines herbes et champignons avec une salade douce.',
        'Soupe de légumes et pois chiches ou cabillaud en papillote avec fenouil tendre.',
      ],
    },
  ],
  movementAndRest: [
    {
      title: 'La marche douce',
      text: 'Même 15 minutes après un repas aident le corps à mieux utiliser le sucre et allègent le foie. Pas besoin d’aller vite.',
    },
    {
      title: 'Un sommeil régulier',
      text: 'Le foie effectue une grande partie de son travail de régénération la nuit. Se coucher à heure stable change beaucoup la fatigue.',
    },
    {
      title: 'Avancer sans culpabiliser',
      text: 'Un écart lors d’un repas de famille n’efface rien : on reprend simplement le prochain repas tranquillement.',
    },
  ],
  disclaimer:
    'Ces repères accompagnent votre hygiène de vie au quotidien et ne remplacent pas le suivi de votre médecin.',
};
