import { z } from 'zod';

export const stageSchema = z.object({
  name: z.string().min(2, 'اسم المرحلة يجب أن يكون 2 حروف على الأقل'),
  description: z.string().optional().nullable(),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const subjectSchema = z.object({
  stageId: z.string().min(1, 'يرجى اختيار المرحلة الدراسية'),
  name: z.string().min(2, 'اسم المادة يجب أن يكون 2 حروف على الأقل'),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const lectureSchema = z.object({
  subjectId: z.string().min(1, 'يرجى اختيار المادة الدراسية'),
  title: z.string().min(2, 'عنوان المحاضرة يجب أن يكون 2 حروف على الأقل'),
  description: z.string().optional().nullable(),
  contentType: z.enum(['TEXT', 'PDF', 'VIDEO', 'LINK']),
  content: z.string().optional().nullable(),
  filePath: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  externalUrl: z.string().optional().nullable(),
  duration: z.number().int().min(0).optional().nullable(),
  order: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const questionOptionSchema = z.object({
  id: z.string().optional(),
  optionText: z.string().min(1, 'نص الخيار مطلوب'),
  isCorrect: z.boolean().default(false),
  order: z.number().int().default(0),
});

export const questionSchema = z.object({
  subjectId: z.string().min(1, 'يرجى اختيار المادة'),
  lectureId: z.string().optional().nullable(),
  questionText: z.string().min(3, 'نص السؤال يجب أن يكون 3 حروف على الأقل'),
  explanation: z.string().optional().nullable(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  options: z.array(questionOptionSchema).min(2, 'يجب تقديم خيارين على الأقل للأسئلة المتعددة الخيارات').refine(
    (opts) => opts.filter((o) => o.isCorrect).length === 1,
    'يجب تحديد خيار صحيح واحد فقط'
  ),
});

export const quizSchema = z.object({
  subjectId: z.string().min(1, 'يرجى اختيار المادة'),
  title: z.string().min(2, 'عنوان الاختبار مطلوب'),
  description: z.string().optional().nullable(),
  durationMinutes: z.number().int().min(1, 'مدة الاختبار يجب أن تكون دقيقة واحدة على الأقل'),
  totalMarks: z.number().int().min(1).default(100),
  passingScore: z.number().int().min(1).default(50),
  questionsCount: z.number().int().min(1).default(10),
  isPublished: z.boolean().default(false),
  questionIds: z.array(z.string()).optional(), // for manual question attachment
  randomSelection: z.object({
    enabled: z.boolean(),
    count: z.number().int().optional(),
    difficulty: z.enum(['EASY', 'MEDIUM', 'HARD', 'ALL']).optional(),
    lectureId: z.string().optional(),
  }).optional(),
});

export const adminLoginSchema = z.object({
  username: z.string().min(1, 'اسم المستخدم مطلوب'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

export const adminCreateSchema = z.object({
  name: z.string().trim().min(2, 'الاسم الكامل مطلوب'),
  username: z.string().trim().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل'),
  email: z.string().trim().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
});

export const studentRegisterSchema = z.object({
  name: z.string().min(2, 'الاسم الكامل مطلوب'),
  username: z.string().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  phone: z.string().optional().nullable(),
  stageId: z.string().optional().nullable(),
});

export const studentLoginSchema = z.object({
  login: z.string().min(1, 'اسم المستخدم أو البريد الإلكتروني مطلوب'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});
