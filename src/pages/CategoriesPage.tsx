import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type CategoryContinueSnapshot,
  saveCategoryContinue,
} from '../lib/continueLearning';
import { useScrollToTop } from '../lib/scrollAppToTop';
import { useBackLayer, useBackNavigation } from '../context/BackNavigationContext';
import {
  CATEGORY_GROUP,
  CATEGORY_GROUP_LABEL,
  CATEGORY_ORDER,
  CATEGORY_SHORT,
  categoryIdsOrdered,
  type StudyCategoryId,
} from '../constants/categories';
import { subcategoriesFor, subcategoryLabel } from '../constants/categorySubcategories';
import {
  FRAMEWORK_LABELS,
  FRAMEWORK_SHORT,
  FRAMEWORK_SUBCATEGORY_ORDER,
  type FrameworkId,
} from '../constants/frameworkSubcategories';
import { PageHeader } from '../components/PageHeader';
import { Screen } from '../components/Screen';
import { useQuestions } from '../hooks/useQuestionsCatalog';
import { QuestionList } from '../components/QuestionList';
import { sortQuestionsByLearningPath } from '../utils/questionOrder';
import {
  filterQuestions,
  isQuestionFilterActive,
  type DifficultyFilter,
} from '../utils/filterQuestions';
import { QuestionFilters } from '../components/QuestionFilters';
import { TopicPracticeCta } from '../components/TopicPracticeCta';
import type { StudyDeckScope } from '../types/studyLaunch';
import { filterQuestionsByScope } from '../utils/studyDeck';
import { buildScopeFromCategory, formatTopicPracticeTitle, topicPracticeSubtitle } from '../utils/studyTopic';
import { CATEGORY_LABELS, type CategoryId, type Question } from '../types';
import { ruCount, ruQuestions } from '../utils/ruPlural';

type CategoriesPageProps = {
  known: Set<string>;
  favorites?: Set<string>;
  onToggleKnown: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  initialPath?: CategoryContinueSnapshot | null;
  onInitialPathConsumed?: () => void;
  onPracticeTopic: (scope: StudyDeckScope, title: string) => void;
};

const GROUPS = ['start', 'core', 'advanced'] as const;

type SubCard = {
  id: string;
  step: number;
  short: string;
  label: string;
  done: number;
  total: number;
  p: number;
};

function buildSubCards(
  category: StudyCategoryId,
  defs: { id: string; label: string; short: string }[],
  known: Set<string>,
  questions: Question[],
): SubCard[] {
  return defs.map((def, index) => {
    const items = questions.filter((q) => q.category === category && q.subcategory === def.id);
    const done = items.filter((q) => known.has(q.id)).length;
    const p = items.length ? Math.round((done / items.length) * 100) : 0;
    return {
      id: def.id,
      step: index + 1,
      label: def.label,
      short: def.short,
      total: items.length,
      done,
      p,
    };
  });
}

export function CategoriesPage({
  known,
  favorites,
  onToggleKnown,
  onToggleFavorite,
  initialPath = null,
  onInitialPathConsumed,
  onPracticeTopic,
}: CategoriesPageProps) {
  const questions = useQuestions();
  const { dismissTop } = useBackNavigation();
  const [selected, setSelected] = useState<Exclude<CategoryId, 'all'> | null>(
    () => initialPath?.category ?? null,
  );
  const [selectedSub, setSelectedSub] = useState<string | null>(() => initialPath?.subcategory ?? null);
  const [frameworkSub, setFrameworkSub] = useState<FrameworkId | null>(() => initialPath?.framework ?? null);
  const [browseQuery, setBrowseQuery] = useState('');
  const [browseDifficulty, setBrowseDifficulty] = useState<DifficultyFilter>('all');
  const [browseOnlyUnlearned, setBrowseOnlyUnlearned] = useState(false);

  const browseParams = useMemo(
    () => ({
      query: browseQuery,
      difficulty: browseDifficulty,
      onlyUnlearned: browseOnlyUnlearned,
    }),
    [browseDifficulty, browseOnlyUnlearned, browseQuery],
  );
  const browseActive = isQuestionFilterActive(browseParams);

  const browseResults = useMemo(
    () => filterQuestions(questions, browseParams, { known, searchScope: 'title-tags' }),
    [browseParams, known, questions],
  );

  useEffect(() => {
    if (initialPath) onInitialPathConsumed?.();
  }, [initialPath, onInitialPathConsumed]);

  useEffect(() => {
    if (!selected) return;
    saveCategoryContinue({
      category: selected,
      subcategory: selectedSub,
      framework: frameworkSub,
    });
  }, [frameworkSub, selected, selectedSub]);

  const navDepth = frameworkSub ? 3 : selectedSub ? 2 : selected ? 1 : 0;

  useScrollToTop([
    selected,
    selectedSub,
    frameworkSub,
    browseQuery,
    browseDifficulty,
    browseOnlyUnlearned,
  ]);

  const clearBrowse = useCallback(() => {
    setBrowseQuery('');
    setBrowseDifficulty('all');
    setBrowseOnlyUnlearned(false);
  }, []);

  const stepBack = useCallback(() => {
    if (frameworkSub) {
      setFrameworkSub(null);
      return;
    }
    if (selectedSub) {
      setSelectedSub(null);
      setFrameworkSub(null);
      return;
    }
    if (selected) {
      setSelected(null);
      return;
    }
    if (browseActive) {
      clearBrowse();
    }
  }, [browseActive, clearBrowse, frameworkSub, selected, selectedSub]);

  useBackLayer(navDepth > 0 || browseActive, stepBack);

  const goBackUi = useCallback(() => {
    stepBack();
    dismissTop();
  }, [dismissTop, stepBack]);

  const cards = useMemo(() => {
    return categoryIdsOrdered().map((id, index) => {
      const items = questions.filter((q) => q.category === id);
      const done = items.filter((q) => known.has(q.id)).length;
      const p = items.length ? Math.round((done / items.length) * 100) : 0;
      return {
        id,
        step: index + 1,
        group: CATEGORY_GROUP[id],
        groupLabel: CATEGORY_GROUP_LABEL[CATEGORY_GROUP[id]],
        label: CATEGORY_LABELS[id],
        short: CATEGORY_SHORT[id],
        total: items.length,
        done,
        p,
      };
    });
  }, [known, questions]);

  const topicSubCards = useMemo(() => {
    if (!selected) return [];
    return buildSubCards(selected, [...subcategoriesFor(selected)], known, questions);
  }, [known, questions, selected]);

  const frameworkSubCards = useMemo(() => {
    if (selected !== 'frontend' || selectedSub !== 'frameworks') return [];
    return FRAMEWORK_SUBCATEGORY_ORDER.map((id, index) => {
      const items = questions.filter(
        (q) => q.category === 'frontend' && q.subcategory === 'frameworks' && q.framework === id,
      );
      const done = items.filter((q) => known.has(q.id)).length;
      const p = items.length ? Math.round((done / items.length) * 100) : 0;
      return {
        id,
        step: index + 1,
        label: FRAMEWORK_LABELS[id],
        short: FRAMEWORK_SHORT[id],
        total: items.length,
        done,
        p,
      };
    });
  }, [known, questions, selected, selectedSub]);

  const categoryQuestions = useMemo(() => {
    if (!selected || !selectedSub) return [];
    if (selected === 'frontend' && selectedSub === 'frameworks') {
      if (!frameworkSub) return [];
      return sortQuestionsByLearningPath(
        questions.filter(
          (q) =>
            q.category === 'frontend' &&
            q.subcategory === 'frameworks' &&
            q.framework === frameworkSub,
        ),
      );
    }
    return sortQuestionsByLearningPath(
      questions.filter((q) => q.category === selected && q.subcategory === selectedSub),
    );
  }, [frameworkSub, questions, selected, selectedSub]);

  const totalLearned = cards.reduce((n, c) => n + c.done, 0);

  const openCategory = (id: Exclude<CategoryId, 'all'>) => {
    setFrameworkSub(null);
    setSelectedSub(null);
    setSelected(id);
  };

  const openSub = (id: string) => {
    setFrameworkSub(null);
    setSelectedSub(id);
  };

  const topicCounts = useCallback(
    (scope: StudyDeckScope) => {
      const pool = filterQuestionsByScope(questions, scope);
      const unlearned = pool.filter((q) => !known.has(q.id)).length;
      return { total: pool.length, unlearned };
    },
    [known, questions],
  );

  const startTopicPractice = useCallback(
    (scope: StudyDeckScope) => {
      onPracticeTopic(scope, formatTopicPracticeTitle(scope));
    },
    [onPracticeTopic],
  );

  const renderSubGrid = (subCards: SubCard[], onPick: (id: string) => void) => (
    <ul className="cat-grid cat-grid--rich">
      {subCards.map((c) => (
        <li key={c.id}>
          <button type="button" className="cat-card cat-card--rich" onClick={() => onPick(c.id)}>
            <span className="cat-card__step" aria-hidden="true">
              {c.step}
            </span>
            <span className="cat-card__icon" aria-hidden="true">
              {c.short}
            </span>
            <span className="cat-card__body">
              <span className="cat-card__title">{c.label}</span>
              <span className="cat-card__count">
                {c.done}/{c.total} выучено · {c.p}%
              </span>
              <span className="progress-bar progress-bar--thin cat-card__bar">
                <span className="progress-bar__fill" style={{ width: `${c.p}%` }} />
              </span>
            </span>
            <span className="cat-card__chevron" aria-hidden="true">
              ›
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  if (selected && !selectedSub) {
    const meta = cards.find((c) => c.id === selected);
    const step = CATEGORY_ORDER.indexOf(selected) + 1;
    const subCount = subcategoriesFor(selected).length;
    const catScope = buildScopeFromCategory(selected);
    const catCounts = topicCounts(catScope);
    return (
      <Screen tone="subtle">
        <PageHeader
          eyebrow={`Шаг ${step} · ${CATEGORY_LABELS[selected]}`}
          title="Подкатегории"
          lede={
            meta
              ? `${meta.done} из ${meta.total} выучено · ${ruCount(subCount, 'подтема', 'подтемы', 'подтем')}`
              : ruCount(subCount, 'подтема', 'подтемы', 'подтем')
          }
          back={{ label: 'Категории', onClick: goBackUi }}
        />
        <TopicPracticeCta
          title={formatTopicPracticeTitle(catScope)}
          subtitle={topicPracticeSubtitle(catScope)}
          total={catCounts.total}
          unlearned={catCounts.unlearned}
          onStart={() => startTopicPractice(catScope)}
        />
        {renderSubGrid(topicSubCards, openSub)}
      </Screen>
    );
  }

  if (selected === 'frontend' && selectedSub === 'frameworks' && !frameworkSub) {
    const fwTotal = questions.filter((q) => q.subcategory === 'frameworks');
    const fwDone = fwTotal.filter((q) => known.has(q.id)).length;
    const fwScope = buildScopeFromCategory('frontend', 'frameworks');
    const fwCounts = topicCounts(fwScope);
    return (
      <Screen tone="subtle">
        <PageHeader
          eyebrow="Frontend · Фреймворки"
          title="Подкатегории"
          lede={`${fwDone} из ${fwTotal.length} выучено · ${FRAMEWORK_SUBCATEGORY_ORDER.length} стеков`}
          back={{ label: CATEGORY_LABELS.frontend, onClick: goBackUi }}
        />
        <TopicPracticeCta
          title={formatTopicPracticeTitle(fwScope)}
          subtitle={topicPracticeSubtitle(fwScope)}
          total={fwCounts.total}
          unlearned={fwCounts.unlearned}
          onStart={() => startTopicPractice(fwScope)}
        />
        {renderSubGrid(frameworkSubCards, (id) => setFrameworkSub(id as FrameworkId))}
      </Screen>
    );
  }

  if (selected && selectedSub) {
    const step = CATEGORY_ORDER.indexOf(selected) + 1;
    const subLabel =
      selected && selectedSub
        ? subcategoryLabel(selected, selectedSub) ?? selectedSub
        : null;
    const fwLabel = frameworkSub ? FRAMEWORK_LABELS[frameworkSub] : null;
    const parentLabel = CATEGORY_LABELS[selected];
    const topicScope = buildScopeFromCategory(selected, selectedSub, frameworkSub);
    const { total: topicTotal, unlearned: topicUnlearned } = topicCounts(topicScope);

    return (
      <Screen tone="subtle">
        <PageHeader
          eyebrow={
            fwLabel
              ? `Фреймворки · ${fwLabel}`
              : subLabel
                ? `${parentLabel} · ${subLabel}`
                : `Шаг ${step} · ${parentLabel}`
          }
          title="Вопросы темы"
          lede={
            categoryQuestions.length
              ? `${categoryQuestions.filter((q) => known.has(q.id)).length} из ${categoryQuestions.length} отмечено`
              : 'Вопросы появятся здесь — пока пусто'
          }
          back={
            selected === 'frontend' && selectedSub === 'frameworks' && frameworkSub
              ? { label: 'Фреймворки', onClick: goBackUi }
              : { label: parentLabel, onClick: goBackUi }
          }
        />
        <TopicPracticeCta
          title={formatTopicPracticeTitle(topicScope)}
          subtitle={topicPracticeSubtitle(topicScope)}
          total={topicTotal}
          unlearned={topicUnlearned}
          onStart={() => startTopicPractice(topicScope)}
        />
        <QuestionList
          key={`${selected}-${selectedSub}-${frameworkSub ?? ''}`}
          items={categoryQuestions}
          known={known}
          favorites={favorites}
          onToggleKnown={onToggleKnown}
          onToggleFavorite={onToggleFavorite}
          emptyMessage="В этой подкатегории пока нет вопросов."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader
        eyebrow="База знаний"
        title="Категории"
        lede={`${categoryIdsOrdered().length} направлений в пути от простого к сложному: основы → практика → system design.`}
      />

      <div className="stat-strip" role="status">
        <span className="stat-strip__item">
          <strong>{totalLearned}</strong> выучено в базе
        </span>
        <span className="stat-strip__dot" aria-hidden="true" />
        <span className="stat-strip__item">{ruQuestions(questions.length)} всего</span>
      </div>

      <QuestionFilters
        query={browseQuery}
        difficulty={browseDifficulty}
        onlyUnlearned={browseOnlyUnlearned}
        onQueryChange={setBrowseQuery}
        onDifficultyChange={(value) => {
          setBrowseDifficulty(value);
          if (value === 'all') {
            setBrowseOnlyUnlearned(false);
            setBrowseQuery('');
          }
        }}
        onOnlyUnlearnedChange={setBrowseOnlyUnlearned}
        matchCount={browseResults.length}
        totalCount={questions.length}
        searchPlaceholder="Поиск по всей базе: название и теги…"
      />

      {browseActive ? (
        <QuestionList
          showFilters={false}
          items={browseResults}
          known={known}
          favorites={favorites}
          onToggleKnown={onToggleKnown}
          onToggleFavorite={onToggleFavorite}
          emptyMessage={
            questions.length === 0
              ? 'Каталог пуст. Обновите его в профиле, когда API доступен.'
              : 'Ничего не найдено. Сбросьте фильтры или измените запрос.'
          }
        />
      ) : null}

      {!browseActive
        ? GROUPS.map((group) => {
        const groupCards = cards.filter((c) => c.group === group);
        if (groupCards.length === 0) return null;
        return (
          <section key={group} className="cat-section" aria-labelledby={`cat-group-${group}`}>
            <h2 id={`cat-group-${group}`} className="cat-section__title">
              {CATEGORY_GROUP_LABEL[group]}
            </h2>
            <ul className="cat-grid cat-grid--rich">
              {groupCards.map((c) => (
                <li key={c.id}>
                  <button type="button" className="cat-card cat-card--rich" onClick={() => openCategory(c.id)}>
                    <span className="cat-card__step" aria-hidden="true">
                      {c.step}
                    </span>
                    <span className="cat-card__icon" aria-hidden="true">
                      {c.short}
                    </span>
                    <span className="cat-card__body">
                      <span className="cat-card__title">{c.label}</span>
                      <span className="cat-card__count">
                        {c.done}/{c.total} выучено · {c.p}%
                      </span>
                      <span className="progress-bar progress-bar--thin cat-card__bar">
                        <span className="progress-bar__fill" style={{ width: `${c.p}%` }} />
                      </span>
                    </span>
                    <span className="cat-card__chevron" aria-hidden="true">
                      ›
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })
        : null}
    </Screen>
  );
}