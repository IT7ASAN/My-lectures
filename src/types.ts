export type ContentType = 'TEXT' | 'PDF' | 'VIDEO' | 'LINK';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type QuizAttemptStatus = 'IN_PROGRESS' | 'COMPLETED' | 'TIMED_OUT';

export interface Stage {
  id: string;
  name: string;
  description?: string | null;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    subjects: number;
    students: number;
    quizzes?: number;
  };
  subjects?: Subject[];
}

export interface Subject {
  id: string;
  stageId: string;
  stage?: {
    id: string;
    name: string;
  };
  name: string;
  description?: string | null;
  icon?: string | null;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    lectures: number;
    questions: number;
    quizzes: number;
  };
  lectures?: Lecture[];
  quizzes?: Quiz[];
}

export interface Lecture {
  id: string;
  subjectId: string;
  subject?: {
    id: string;
    name: string;
    stage?: { name: string };
  };
  title: string;
  description?: string | null;
  contentType: ContentType;
  content?: string | null;
  filePath?: string | null;
  videoUrl?: string | null;
  externalUrl?: string | null;
  duration?: number | null;
  order: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionOption {
  id: string;
  questionId?: string;
  optionText: string;
  isCorrect: boolean;
  order: number;
}

export interface Question {
  id: string;
  subjectId: string;
  subject?: {
    id: string;
    name: string;
  };
  lectureId?: string | null;
  lecture?: {
    id: string;
    title: string;
  } | null;
  questionText: string;
  explanation?: string | null;
  difficulty: Difficulty;
  createdAt?: string;
  updatedAt?: string;
  options: QuestionOption[];
}

export interface Quiz {
  id: string;
  subjectId: string;
  subject?: {
    id: string;
    name: string;
    stage?: { name: string };
  };
  title: string;
  description?: string | null;
  durationMinutes: number;
  totalMarks: number;
  passingScore: number;
  questionsCount: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
  quizQuestions?: {
    id: string;
    questionId?: string;
    question: Question;
    order: number;
  }[];
  _count?: {
    quizQuestions: number;
    attempts: number;
  };
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quiz?: {
    title: string;
    subject?: { name: string; stage?: { name: string } };
  };
  studentId: string;
  student?: {
    id: string;
    name: string;
    username: string;
  };
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  isPassed: boolean;
  status: QuizAttemptStatus;
  startedAt: string;
  completedAt?: string | null;
  answers?: {
    id: string;
    questionId: string;
    selectedOptionId?: string | null;
    isCorrect: boolean;
    selectedOption?: QuestionOption | null;
  }[];
}

export interface Student {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string | null;
  stageId?: string | null;
  stageName?: string;
  stage?: { id: string; name: string };
  isActive: boolean;
  createdAt: string;
  attemptsCount?: number;
  averageScore?: number;
  attempts?: QuizAttempt[];
  _count?: {
    attempts: number;
  };
}

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  email?: string | null;
  role: 'ADMIN';
  createdAt?: string;
}

export interface SearchResult {
  subjects: Subject[];
  lectures: Lecture[];
  questions: Question[];
  quizzes: Quiz[];
}

export interface DashboardStats {
  overview: {
    stagesCount: number;
    subjectsCount: number;
    lecturesCount: number;
    questionsCount: number;
    quizzesCount: number;
    studentsCount: number;
    attemptsCount: number;
  };
  recentLectures: Lecture[];
  recentQuizzes: Quiz[];
  recentStudents: { id: string; name: string; username: string; createdAt: string }[];
  recentAttempts?: any[];
}
