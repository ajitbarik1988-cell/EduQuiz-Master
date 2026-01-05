
export enum QuestionPattern {
  ONE_WORD = 'ONE_WORD',
  NAME_2 = 'NAME_2',
  FILL_BLANKS = 'FILL_BLANKS',
  MCQ = 'MCQ',
  DIFFERENTIATE = 'DIFFERENTIATE',
  MATCHING = 'MATCHING',
  TRUE_FALSE = 'TRUE_FALSE'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export interface Question {
  id: string;
  pattern: QuestionPattern;
  text: string;
  options?: string[]; // For MCQ
  correctAnswer: string | string[];
  explanation: string;
  points: number;
  matchPairs?: { left: string; right: string }[]; // For MATCHING
}

export interface QuizSession {
  id: string;
  topic: string;
  subject: string;
  difficulty: Difficulty;
  questions: Question[];
  currentQuestionIndex: number;
  score: number;
  startTime: number;
  endTime?: number;
  answers: Record<string, any>;
  patternProgress: Record<QuestionPattern, number>;
}

export interface StudentProfile {
  name: string;
  grade: string;
  school: string;
  rollNumber: string;
  subjects: string[];
  xp: number;
  streak: number;
  badges: string[];
}
