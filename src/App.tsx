import { useEffect, useState } from 'react';
import { EXERCISES, EXERCISE_BY_ID } from './exercises/registry';
import { COURSES } from './data/courses';
import { buildLearnSlides } from './lib/slides';
import { loadCleared, saveCleared } from './lib/progress';
import type { CourseId, View } from './types';
import { Header, BottomNav, Toast } from './components/Chrome';
import { LearnOverlay, type LearnState } from './components/LearnOverlay';
import { HomeView } from './views/HomeView';
import { DashView } from './views/DashView';
import { CourseListView } from './views/CourseListView';
import { SlidesView } from './views/SlidesView';
import { ExerciseView } from './views/ExerciseView';

interface ToastMsg { msg: string; key: number }

/** Builds the state for the slide deck of one topic. */
const deckFor = (tag: string, index: number): LearnState => {
  const danger = EXERCISES.find(e => e.tag === tag)?.course === 'sec';
  return { tag, danger, slides: buildLearnSlides(tag), index };
};

export default function App() {
  const [cleared, setCleared] = useState<Set<string>>(() => loadCleared());
  const [view, setView] = useState<View>('home');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState<CourseId | ''>('');
  const [tagFilter, setTagFilter] = useState('');
  const [diffFilter, setDiffFilter] = useState(0);
  const [learn, setLearn] = useState<LearnState | null>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);

  useEffect(() => { saveCleared(cleared); }, [cleared]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(t);
  }, [toast]);

  const flash = (msg: string) => setToast({ msg, key: Date.now() });

  const solve = (id: string) => {
    if (!cleared.has(id)) flash('ミッション達成');
    setCleared(prev => (prev.has(id) ? prev : new Set(prev).add(id)));
  };

  const navigate = (v: View) => {
    setView(v);
    window.scrollTo(0, 0);
  };

  const openExercise = (id: string) => {
    const ex = EXERCISE_BY_ID.get(id);
    if (!ex) return;
    setCurrentId(id);
    setView('app');
    setLearn(deckFor(ex.tag, 0));
    window.scrollTo(0, 0);
  };

  const resetProgress = () => {
    if (!window.confirm('進捗をすべてリセットしますか？')) return;
    setCleared(new Set());
    flash('進捗をリセットしました');
  };

  const current = currentId ? EXERCISE_BY_ID.get(currentId) : undefined;
  const currentIndex = current ? EXERCISES.findIndex(e => e.id === current.id) : -1;

  return (
    <>
      {view !== 'app' && <Header cleared={cleared.size} total={EXERCISES.length} />}

      {view === 'home' && (
        <HomeView cleared={cleared} exercises={EXERCISES} courses={COURSES} onOpen={openExercise}
          onCourse={c => { setCourseFilter(c); navigate('list'); }} />
      )}
      {view === 'dash' && <DashView cleared={cleared} exercises={EXERCISES} courses={COURSES} onOpen={openExercise} />}
      {view === 'list' && (
        <CourseListView
          cleared={cleared} exercises={EXERCISES} courses={COURSES}
          courseFilter={courseFilter} tagFilter={tagFilter} diffFilter={diffFilter}
          onCourseFilter={setCourseFilter} onTagFilter={setTagFilter} onDiffFilter={setDiffFilter}
          onOpen={openExercise} onReset={resetProgress}
        />
      )}
      {view === 'slides' && (
        <SlidesView courses={COURSES} exercises={EXERCISES} onSlide={(tag, i) => setLearn(deckFor(tag, i))} />
      )}
      {view === 'app' && current && (
        <ExerciseView
          exercise={current}
          solved={cleared.has(current.id)}
          prev={currentIndex > 0 ? EXERCISES[currentIndex - 1] : undefined}
          next={currentIndex >= 0 && currentIndex < EXERCISES.length - 1 ? EXERCISES[currentIndex + 1] : undefined}
          onSolve={() => solve(current.id)}
          onBack={() => navigate('list')}
          onOpenSlides={() => setLearn(deckFor(current.tag, 0))}
          onGo={id => { setCurrentId(id); window.scrollTo(0, 0); }}
          onToast={flash}
        />
      )}

      {view !== 'app' && (
        <BottomNav
          view={view}
          onNavigate={navigate}
          onSoon={() => flash('この演習環境では利用できません')}
        />
      )}

      {learn && (
        <LearnOverlay
          state={learn}
          onIndex={i => setLearn(l => (l ? { ...l, index: i } : l))}
          onClose={() => setLearn(null)}
          onFinish={() => { setLearn(null); flash('実践を開始できます'); }}
        />
      )}

      <Toast message={toast?.msg ?? null} />
    </>
  );
}
