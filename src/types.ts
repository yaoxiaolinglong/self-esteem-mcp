export interface Question {
  id: number;
  text: string;
  emoji?: string;
  reverseScore?: boolean; // true if this item should be reverse-scored
}

export interface Answer {
  questionId: number;
  score: number; // 1-4 (1=很不符合, 2=不太符合, 3=比较符合, 4=非常符合)
}

export interface TestSession {
  answers: Answer[];
  currentQuestionIndex: number;
}

export interface TestResult {
  level: string;        // 'low' | 'normal' | 'high'
  levelName: string;    // Chinese
  levelEmoji: string;
  totalScore: number;   // 10-40
  description: string;
  cheers: string;
  advice: string;
}
