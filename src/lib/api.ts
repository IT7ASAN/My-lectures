import {
  Stage,
  Subject,
  Lecture,
  Question,
  Quiz,
  Student,
  AdminUser,
  DashboardStats,
  SearchResult,
  QuizAttempt,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'حدث خطأ غير متوقع في الاتصال بالخادم.');
  }
  return data as T;
}

export const api = {
  // Auth Admin
  adminLogin: (body: any) =>
    request<{ success: boolean; admin: AdminUser; token: string }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  adminMe: () => request<{ admin: AdminUser }>('/api/auth/admin/me'),
  adminLogout: () => request<{ success: boolean }>('/api/auth/admin/logout', { method: 'POST' }),
  getAdmins: () => request<AdminUser[]>('/api/admins'),
  createAdmin: (body: { name: string; username: string; email: string; password: string }) =>
    request<AdminUser>('/api/admins', { method: 'POST', body: JSON.stringify(body) }),

  // Auth Student
  studentRegister: (body: any) =>
    request<{ success: boolean; student: Student; token: string }>('/api/auth/student/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  studentLogin: (body: any) =>
    request<{ success: boolean; student: Student; token: string }>('/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  studentMe: () => request<{ student: Student | null }>('/api/auth/student/me'),
  studentLogout: () => request<{ success: boolean }>('/api/auth/student/logout', { method: 'POST' }),
  studentProfile: () => request<Student>('/api/student/profile'),
  updateStudentProfile: (body: any) =>
    request<Student>('/api/student/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Stages
  getStages: (all = false) => request<Stage[]>(`/api/stages${all ? '?all=true' : ''}`),
  getStage: (id: string) => request<Stage>(`/api/stages/${id}`),
  createStage: (body: any) => request<Stage>('/api/stages', { method: 'POST', body: JSON.stringify(body) }),
  updateStage: (id: string, body: any) =>
    request<Stage>(`/api/stages/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStage: (id: string) => request<{ success: boolean; message: string }>(`/api/stages/${id}`, { method: 'DELETE' }),
  reorderStages: (items: { id: string; order: number }[]) =>
    request<{ success: boolean }>('/api/stages/reorder', { method: 'POST', body: JSON.stringify({ items }) }),

  // Subjects
  getSubjects: (stageId?: string, all = false) => {
    const params = new URLSearchParams();
    if (stageId) params.append('stageId', stageId);
    if (all) params.append('all', 'true');
    return request<Subject[]>(`/api/subjects?${params.toString()}`);
  },
  getSubject: (id: string) => request<Subject>(`/api/subjects/${id}`),
  createSubject: (body: any) => request<Subject>('/api/subjects', { method: 'POST', body: JSON.stringify(body) }),
  updateSubject: (id: string, body: any) =>
    request<Subject>(`/api/subjects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSubject: (id: string) => request<{ success: boolean }>(`/api/subjects/${id}`, { method: 'DELETE' }),

  // Lectures
  getLectures: (subjectId?: string, all = false) => {
    const params = new URLSearchParams();
    if (subjectId) params.append('subjectId', subjectId);
    if (all) params.append('all', 'true');
    return request<Lecture[]>(`/api/lectures?${params.toString()}`);
  },
  getLecture: (id: string) => request<Lecture>(`/api/lectures/${id}`),
  createLecture: (body: any) => request<Lecture>('/api/lectures', { method: 'POST', body: JSON.stringify(body) }),
  updateLecture: (id: string, body: any) =>
    request<Lecture>(`/api/lectures/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteLecture: (id: string) => request<{ success: boolean }>(`/api/lectures/${id}`, { method: 'DELETE' }),

  // Questions
  getQuestions: (params?: { subjectId?: string; lectureId?: string; difficulty?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.subjectId) query.append('subjectId', params.subjectId);
    if (params?.lectureId) query.append('lectureId', params.lectureId);
    if (params?.difficulty) query.append('difficulty', params.difficulty);
    if (params?.search) query.append('search', params.search);
    return request<Question[]>(`/api/questions?${query.toString()}`);
  },
  getQuestion: (id: string) => request<Question>(`/api/questions/${id}`),
  createQuestion: (body: any) => request<Question>('/api/questions', { method: 'POST', body: JSON.stringify(body) }),
  updateQuestion: (id: string, body: any) =>
    request<Question>(`/api/questions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  duplicateQuestion: (id: string) => request<Question>(`/api/questions/${id}/duplicate`, { method: 'POST' }),
  deleteQuestion: (id: string) => request<{ success: boolean }>(`/api/questions/${id}`, { method: 'DELETE' }),

  // Quizzes
  getQuizzes: (subjectId?: string, all = false) => {
    const params = new URLSearchParams();
    if (subjectId) params.append('subjectId', subjectId);
    if (all) params.append('all', 'true');
    return request<Quiz[]>(`/api/quizzes?${params.toString()}`);
  },
  getQuiz: (id: string) => request<Quiz>(`/api/quizzes/${id}`),
  createQuiz: (body: any) => request<Quiz>('/api/quizzes', { method: 'POST', body: JSON.stringify(body) }),
  updateQuiz: (id: string, body: any) =>
    request<Quiz>(`/api/quizzes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteQuiz: (id: string) => request<{ success: boolean }>(`/api/quizzes/${id}`, { method: 'DELETE' }),

  // Quiz Engine
  startQuiz: (quizId: string) =>
    request<{
      attemptId: string;
      quiz: {
        id: string;
        title: string;
        description?: string;
        durationMinutes: number;
        totalMarks: number;
        passingScore: number;
        totalQuestions: number;
      };
      questions: {
        id: string;
        questionText: string;
        difficulty: string;
        options: { id: string; optionText: string }[];
      }[];
      startedAt: string;
    }>(`/api/quizzes/${quizId}/start`, { method: 'POST' }),

  submitQuiz: (quizId: string, body: { attemptId: string; userAnswers: { questionId: string; selectedOptionId: string | null }[] }) =>
    request<{
      success: boolean;
      attemptId: string;
      score: number;
      totalQuestions: number;
      correctAnswers: number;
      wrongAnswers: number;
      unanswered: number;
      isPassed: boolean;
      passingScore: number;
    }>(`/api/quizzes/${quizId}/submit`, { method: 'POST', body: JSON.stringify(body) }),

  getAttemptResult: (attemptId: string) =>
    request<{
      attempt: QuizAttempt;
      breakdown: {
        questionId: string;
        questionText: string;
        explanation?: string | null;
        difficulty: string;
        options: { id: string; optionText: string; isCorrect: boolean }[];
        selectedOptionId: string | null;
        correctOptionId: string | null;
        isCorrect: boolean;
      }[];
    }>(`/api/attempts/${attemptId}`),

  // Students Admin
  getStudents: () => request<Student[]>('/api/students'),
  getStudent: (id: string) => request<Student>(`/api/students/${id}`),
  updateStudentStatus: (id: string, isActive: boolean) =>
    request<Student>(`/api/students/${id}/status`, { method: 'PUT', body: JSON.stringify({ isActive }) }),
  updateStudent: (id: string, body: any) =>
    request<Student>(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStudent: (id: string) => request<{ success: boolean }>(`/api/students/${id}`, { method: 'DELETE' }),

  // Stats & Search
  getStats: () => request<DashboardStats>('/api/stats'),
  search: (query: string) => request<SearchResult>(`/api/search?q=${encodeURIComponent(query)}`),

  // File Upload
  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'فشل رفع الملف');
    return data as { success: boolean; filePath: string; filename: string; size: number };
  },

  // Backup DB
  backupDatabase: () => request<{ success: boolean; backup: any }>('/api/admin/backup', { method: 'POST' }),
};
