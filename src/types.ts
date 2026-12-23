import type { ComponentType } from 'react';

export type CourseId = 'sec' | 'prog' | 'py';
export type Difficulty = 1 | 2 | 3;

/** Exercise metadata (text, flag, lesson). The interactive part is a separate component. */
export interface ExerciseMeta {
  id: string;
  no: string;
  name: string;
  tag: string;
  diff: Difficulty;
  url: string;
  mission: string;
  hint: string;
  flag: string;
  lesson: string;
  source: string;
  course: CourseId;
}

export interface Exercise extends ExerciseMeta {
  Component: ComponentType<{ onSolve: () => void }>;
}

export interface Course {
  id: CourseId;
  name: string;
  desc: string;
  tint: string;
  accent: string;
}

export interface SlideData {
  eyebrow: string;
  title: string;
  text: string;
  example: string;
  tip: string;
}

export type View = 'home' | 'dash' | 'list' | 'app' | 'slides';
