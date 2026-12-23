import type { CourseId, Exercise } from '../types';

export function courseStats(exercises: Exercise[], cleared: Set<string>, course: CourseId) {
  const list = exercises.filter(e => e.course === course);
  const done = list.filter(e => cleared.has(e.id)).length;
  return { list, done, total: list.length, pct: list.length ? (done / list.length) * 100 : 0 };
}
