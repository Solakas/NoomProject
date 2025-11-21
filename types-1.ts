export type LessonStatus = "not_started" | "in_progress" | "completed";

export type LessonStepType = "info" | "quiz" | "reflection";

export interface BaseStep {
  type: LessonStepType;
  title: string;
  body: string;
}

export interface InfoStep extends BaseStep {
  type: "info";
}

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizStep extends BaseStep {
  type: "quiz";
  options: QuizOption[];
  correctOptionId: string;
}

export interface ReflectionStep extends BaseStep {
  type: "reflection";
  placeholder: string;
}

export type Step = InfoStep | QuizStep | ReflectionStep;

export interface Lesson {
  lessonId: string;
  dayIndex: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  status: LessonStatus;
  steps: Step[];
}

export interface Course {
  eraId: string;
  courseId: string;
  title: string;
  description: string;
  totalDays: number;
  recommendedOrder: number;
  lessons: Lesson[];
}
