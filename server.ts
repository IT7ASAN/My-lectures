import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import { db } from './src/lib/db.js';
import {
  generateAdminToken,
  generateStudentToken,
  requireAdminMiddleware,
  requireStudentMiddleware,
  optionalStudentMiddleware,
  AuthRequest,
} from './src/lib/auth.js';
import {
  stageSchema,
  subjectSchema,
  lectureSchema,
  questionSchema,
  quizSchema,
  adminLoginSchema,
  adminCreateSchema,
  studentRegisterSchema,
  studentLoginSchema,
} from './src/lib/validators.js';
import { performDatabaseBackup } from './scripts/backup.js';

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Ensure uploads folder exists
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer Storage Configuration for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const forbiddenExts = ['.exe', '.sh', '.bat', '.cmd', '.php', '.js', '.vbs'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (forbiddenExts.includes(ext)) {
      return cb(new Error('نوع الملف غير مسموح به لأسباب أمنية.'));
    }
    cb(null, true);
  },
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded static files safely
app.use('/uploads', express.static(uploadsDir));

// ============================================================================
// 1. AUTHENTICATION ROUTES
// ============================================================================

// Admin Login
app.post('/api/auth/admin/login', async (req, res) => {
  try {
    const parse = adminLoginSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const { username, password } = parse.data;

    const admin = await db.admin.findFirst({
      where: { OR: [{ username }, { email: username }] },
    });
    if (!admin) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
    }

    const isValidPassword = bcrypt.compareSync(password, admin.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
    }

    const token = generateAdminToken({ id: admin.id, username: admin.username, role: 'ADMIN' });

    res.cookie('admin_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({
      success: true,
      admin: { id: admin.id, username: admin.username, name: admin.name, role: admin.role },
      token,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'حدث خطأ في الخادم' });
  }
});

// Admin Me
app.get('/api/auth/admin/me', requireAdminMiddleware, async (req: AuthRequest, res) => {
  try {
    const admin = await db.admin.findUnique({
      where: { id: req.admin!.id },
      select: { id: true, username: true, name: true, email: true, role: true },
    });
    if (!admin) {
      return res.status(404).json({ error: 'حساب الأدمن غير موجود.' });
    }
    return res.json({ admin });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Admin Logout
app.post('/api/auth/admin/logout', (req, res) => {
  res.clearCookie('admin_token');
  return res.json({ success: true, message: 'تم تسجيل الخروج بنجاح.' });
});

// Admin management
app.get('/api/admins', requireAdminMiddleware, async (_req, res) => {
  try {
    const admins = await db.admin.findMany({
      orderBy: { createdAt: 'asc' },
      select: { id: true, username: true, name: true, email: true, role: true, createdAt: true },
    });
    return res.json(admins);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'فشل جلب حسابات المدراء.' });
  }
});

app.post('/api/admins', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = adminCreateSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }

    const { name, username, email, password } = parse.data;
    const [existingUsername, existingEmail] = await Promise.all([
      db.admin.findUnique({ where: { username } }),
      db.admin.findUnique({ where: { email } }),
    ]);
    if (existingUsername) {
      return res.status(400).json({ error: 'اسم المستخدم مُسجّل بالفعل لمدير آخر.' });
    }
    if (existingEmail) {
      return res.status(400).json({ error: 'البريد الإلكتروني مُسجّل بالفعل لمدير آخر.' });
    }

    const admin = await db.admin.create({
      data: { name, username, email, password: bcrypt.hashSync(password, 10), role: 'ADMIN' },
      select: { id: true, username: true, name: true, email: true, role: true, createdAt: true },
    });
    return res.status(201).json(admin);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'فشل إنشاء حساب المدير.' });
  }
});

// Student Register
app.post('/api/auth/student/register', async (req, res) => {
  try {
    const parse = studentRegisterSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const { name, username, email, password, phone, stageId } = parse.data;

    const existingUsername = await db.student.findUnique({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({ error: 'اسم المستخدم مُسجّل بالفعل.' });
    }

    const existingEmail = await db.student.findUnique({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ error: 'البريد الإلكتروني مُسجّل بالفعل.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const student = await db.student.create({
      data: {
        name,
        username,
        email,
        password: hashedPassword,
        phone: phone || null,
        stageId: stageId || null,
      },
    });

    const token = generateStudentToken({
      id: student.id,
      username: student.username,
      email: student.email,
      role: 'STUDENT',
    });

    res.cookie('student_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    return res.json({
      success: true,
      student: { id: student.id, name: student.name, username: student.username, email: student.email, stageId: student.stageId },
      token,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'حدث خطأ أثناء إنشاء الحساب' });
  }
});

// Student Login
app.post('/api/auth/student/login', async (req, res) => {
  try {
    const parse = studentLoginSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const { login, password } = parse.data;

    const student = await db.student.findFirst({
      where: {
        OR: [{ username: login }, { email: login }],
      },
      include: { stage: true },
    });

    if (!student) {
      return res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
    }

    if (!student.isActive) {
      return res.status(403).json({ error: 'هذا الحساب معطّل من قبل الإدارة.' });
    }

    const isValid = bcrypt.compareSync(password, student.password);
    if (!isValid) {
      return res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
    }

    const token = generateStudentToken({
      id: student.id,
      username: student.username,
      email: student.email,
      role: 'STUDENT',
    });

    res.cookie('student_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      success: true,
      student: {
        id: student.id,
        name: student.name,
        username: student.username,
        email: student.email,
        phone: student.phone,
        stageId: student.stageId,
        stageName: student.stage?.name,
      },
      token,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Student Me
app.get('/api/auth/student/me', optionalStudentMiddleware, async (req: AuthRequest, res) => {
  if (!req.student) {
    return res.json({ student: null });
  }
  try {
    const student = await db.student.findUnique({
      where: { id: req.student.id },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        stageId: true,
        stage: { select: { id: true, name: true } },
        isActive: true,
      },
    });
    return res.json({ student });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Student Logout
app.post('/api/auth/student/logout', (req, res) => {
  res.clearCookie('student_token');
  return res.json({ success: true, message: 'تم تسجيل الخروج.' });
});

// ============================================================================
// 2. STAGES (المراحل الدراسية)
// ============================================================================

app.get('/api/stages', async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const stages = await db.stage.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { subjects: true, students: true },
        },
      },
    });
    return res.json(stages);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.get('/api/stages/:id', async (req, res) => {
  try {
    const stage = await db.stage.findUnique({
      where: { id: req.params.id },
      include: {
        subjects: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
          include: {
            _count: {
              select: { lectures: true, questions: true, quizzes: true },
            },
          },
        },
      },
    });
    if (!stage) {
      return res.status(404).json({ error: 'المرحلة الدراسية غير موجودة.' });
    }
    return res.json(stage);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.post('/api/stages', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = stageSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const stage = await db.stage.create({ data: parse.data });
    return res.status(201).json(stage);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.put('/api/stages/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = stageSchema.partial().safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const stage = await db.stage.update({
      where: { id: req.params.id },
      data: parse.data,
    });
    return res.json(stage);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.delete('/api/stages/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const stageId = req.params.id;
    // Safety check: check for linked subjects
    const subjectsCount = await db.subject.count({ where: { stageId } });
    if (subjectsCount > 0) {
      return res.status(400).json({
        error: `لا يمكن حذف هذه المرحلة لأنها تحتوي على ${subjectsCount} مادة دراسية مرتبطة بها. يرجى حذف المواد أولاً أو نقلها.`,
      });
    }

    await db.stage.delete({ where: { id: stageId } });
    return res.json({ success: true, message: 'تم حذف المرحلة بنجاح.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Reorder stages
app.post('/api/stages/reorder', requireAdminMiddleware, async (req, res) => {
  try {
    const { items } = req.body; // array of { id, order }
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'قائمة ترتيب غير صالحة.' });
    }

    for (const item of items) {
      if (item.id && typeof item.order === 'number') {
        await db.stage.update({
          where: { id: item.id },
          data: { order: item.order },
        });
      }
    }
    return res.json({ success: true, message: 'تم حفظ ترتيب المراحل.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 3. SUBJECTS (المواد الدراسية)
// ============================================================================

app.get('/api/subjects', async (req, res) => {
  try {
    const stageId = req.query.stageId as string;
    const includeInactive = req.query.all === 'true';

    const whereClause: any = {};
    if (!includeInactive) whereClause.isActive = true;
    if (stageId) whereClause.stageId = stageId;

    const subjects = await db.subject.findMany({
      where: whereClause,
      orderBy: { order: 'asc' },
      include: {
        stage: { select: { id: true, name: true } },
        _count: {
          select: { lectures: true, questions: true, quizzes: true },
        },
      },
    });
    return res.json(subjects);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.get('/api/subjects/:id', async (req, res) => {
  try {
    const subject = await db.subject.findUnique({
      where: { id: req.params.id },
      include: {
        stage: true,
        lectures: {
          where: { isPublished: true },
          orderBy: { order: 'asc' },
        },
        quizzes: {
          where: { isPublished: true },
          orderBy: { createdAt: 'desc' },
          include: {
            _count: { select: { quizQuestions: true } },
          },
        },
        _count: {
          select: { lectures: true, questions: true, quizzes: true },
        },
      },
    });

    if (!subject) {
      return res.status(404).json({ error: 'المادة الدراسية غير موجودة.' });
    }
    return res.json(subject);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.post('/api/subjects', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = subjectSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const subject = await db.subject.create({ data: parse.data });
    return res.status(201).json(subject);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.put('/api/subjects/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = subjectSchema.partial().safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const subject = await db.subject.update({
      where: { id: req.params.id },
      data: parse.data,
    });
    return res.json(subject);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.delete('/api/subjects/:id', requireAdminMiddleware, async (req, res) => {
  try {
    await db.subject.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: 'تم حذف المادة بنجاح.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 4. LECTURES (المحاضرات)
// ============================================================================

app.get('/api/lectures', async (req, res) => {
  try {
    const subjectId = req.query.subjectId as string;
    const includeUnpublished = req.query.all === 'true';

    const whereClause: any = {};
    if (!includeUnpublished) whereClause.isPublished = true;
    if (subjectId) whereClause.subjectId = subjectId;

    const lectures = await db.lecture.findMany({
      where: whereClause,
      orderBy: { order: 'asc' },
      include: {
        subject: { select: { id: true, name: true, stage: { select: { name: true } } } },
      },
    });
    return res.json(lectures);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.get('/api/lectures/:id', async (req, res) => {
  try {
    const lecture = await db.lecture.findUnique({
      where: { id: req.params.id },
      include: {
        subject: {
          include: { stage: true },
        },
        questions: {
          select: {
            id: true,
            questionText: true,
            difficulty: true,
          },
        },
      },
    });
    if (!lecture) {
      return res.status(404).json({ error: 'المحاضرة غير موجودة.' });
    }
    return res.json(lecture);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.post('/api/lectures', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = lectureSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const lecture = await db.lecture.create({ data: parse.data });
    return res.status(201).json(lecture);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.put('/api/lectures/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = lectureSchema.partial().safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const lecture = await db.lecture.update({
      where: { id: req.params.id },
      data: parse.data,
    });
    return res.json(lecture);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.delete('/api/lectures/:id', requireAdminMiddleware, async (req, res) => {
  try {
    await db.lecture.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: 'تم حذف المحاضرة بنجاح.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 5. QUESTIONS (بنك الأسئلة)
// ============================================================================

app.get('/api/questions', async (req, res) => {
  try {
    const subjectId = req.query.subjectId as string;
    const lectureId = req.query.lectureId as string;
    const difficulty = req.query.difficulty as string;
    const search = req.query.search as string;

    const whereClause: any = {};
    if (subjectId) whereClause.subjectId = subjectId;
    if (lectureId) whereClause.lectureId = lectureId;
    if (difficulty) whereClause.difficulty = difficulty;
    if (search) {
      whereClause.questionText = { contains: search };
    }

    const questions = await db.question.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        subject: { select: { id: true, name: true } },
        lecture: { select: { id: true, title: true } },
        options: {
          orderBy: { order: 'asc' },
        },
      },
    });
    return res.json(questions);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.get('/api/questions/:id', async (req, res) => {
  try {
    const question = await db.question.findUnique({
      where: { id: req.params.id },
      include: {
        subject: true,
        lecture: true,
        options: { orderBy: { order: 'asc' } },
      },
    });
    if (!question) {
      return res.status(404).json({ error: 'السؤال غير موجود.' });
    }
    return res.json(question);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.post('/api/questions', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = questionSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const { subjectId, lectureId, questionText, explanation, difficulty, options } = parse.data;

    const question = await db.question.create({
      data: {
        subjectId,
        lectureId: lectureId || null,
        questionText,
        explanation: explanation || null,
        difficulty,
        options: {
          create: options.map((opt, idx) => ({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
            order: idx + 1,
          })),
        },
      },
      include: { options: true },
    });

    return res.status(201).json(question);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.put('/api/questions/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = questionSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const { subjectId, lectureId, questionText, explanation, difficulty, options } = parse.data;
    const questionId = req.params.id;

    // Delete existing options then recreate
    await db.questionOption.deleteMany({ where: { questionId } });

    const question = await db.question.update({
      where: { id: questionId },
      data: {
        subjectId,
        lectureId: lectureId || null,
        questionText,
        explanation: explanation || null,
        difficulty,
        options: {
          create: options.map((opt, idx) => ({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
            order: idx + 1,
          })),
        },
      },
      include: { options: true },
    });

    return res.json(question);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.post('/api/questions/:id/duplicate', requireAdminMiddleware, async (req, res) => {
  try {
    const question = await db.question.findUnique({
      where: { id: req.params.id },
      include: { options: true },
    });
    if (!question) {
      return res.status(404).json({ error: 'السؤال غير موجود.' });
    }

    const duplicated = await db.question.create({
      data: {
        subjectId: question.subjectId,
        lectureId: question.lectureId,
        questionText: `${question.questionText} (نسخة)`,
        explanation: question.explanation,
        difficulty: question.difficulty,
        options: {
          create: question.options.map((opt) => ({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
            order: opt.order,
          })),
        },
      },
      include: { options: true },
    });

    return res.status(201).json(duplicated);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.delete('/api/questions/:id', requireAdminMiddleware, async (req, res) => {
  try {
    await db.question.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: 'تم حذف السؤال بنجاح.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 6. QUIZZES (الاختبارات)
// ============================================================================

app.get('/api/quizzes', async (req, res) => {
  try {
    const subjectId = req.query.subjectId as string;
    const includeUnpublished = req.query.all === 'true';

    const whereClause: any = {};
    if (!includeUnpublished) whereClause.isPublished = true;
    if (subjectId) whereClause.subjectId = subjectId;

    const quizzes = await db.quiz.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        subject: { select: { id: true, name: true, stage: { select: { name: true } } } },
        _count: { select: { quizQuestions: true, attempts: true } },
      },
    });
    return res.json(quizzes);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.get('/api/quizzes/:id', async (req, res) => {
  try {
    const quiz = await db.quiz.findUnique({
      where: { id: req.params.id },
      include: {
        subject: { include: { stage: true } },
        quizQuestions: {
          orderBy: { order: 'asc' },
          include: {
            question: {
              include: {
                options: true,
                lecture: { select: { title: true } },
              },
            },
          },
        },
        _count: { select: { attempts: true } },
      },
    });
    if (!quiz) {
      return res.status(404).json({ error: 'الاختبار غير موجود.' });
    }
    return res.json(quiz);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.post('/api/quizzes', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = quizSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const {
      subjectId,
      title,
      description,
      durationMinutes,
      totalMarks,
      passingScore,
      questionsCount,
      isPublished,
      questionIds,
      randomSelection,
    } = parse.data;

    let finalQuestionIds: string[] = [];

    if (questionIds && questionIds.length > 0) {
      finalQuestionIds = questionIds;
    } else if (randomSelection && randomSelection.enabled) {
      // Randomly pick from Question bank
      const filter: any = { subjectId };
      if (randomSelection.difficulty && randomSelection.difficulty !== 'ALL') {
        filter.difficulty = randomSelection.difficulty;
      }
      if (randomSelection.lectureId) {
        filter.lectureId = randomSelection.lectureId;
      }

      const candidateQuestions = await db.question.findMany({
        where: filter,
        select: { id: true },
      });

      if (candidateQuestions.length === 0) {
        return res.status(400).json({ error: 'لا توجد أسئلة تطابق الفلتر العشوائي المالي في بنك الأسئلة.' });
      }

      // Shuffle array
      const shuffled = candidateQuestions.sort(() => 0.5 - Math.random());
      const neededCount = Math.min(questionsCount, shuffled.length);
      finalQuestionIds = shuffled.slice(0, neededCount).map((q) => q.id);
    }

    if (finalQuestionIds.length === 0) {
      return res.status(400).json({ error: 'يرجى اختيار أسئلة للاختبار أو تفعيل الاختيار العشوائي.' });
    }

    const quiz = await db.quiz.create({
      data: {
        subjectId,
        title,
        description: description || null,
        durationMinutes,
        totalMarks,
        passingScore,
        questionsCount: finalQuestionIds.length,
        isPublished,
        quizQuestions: {
          create: finalQuestionIds.map((qId, idx) => ({
            questionId: qId,
            order: idx + 1,
          })),
        },
      },
      include: {
        quizQuestions: { include: { question: true } },
      },
    });

    return res.status(201).json(quiz);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.put('/api/quizzes/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const parse = quizSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.issues[0].message });
    }
    const quizId = req.params.id;
    const {
      subjectId,
      title,
      description,
      durationMinutes,
      totalMarks,
      passingScore,
      isPublished,
      questionIds,
    } = parse.data;

    // Delete existing relation
    if (questionIds && questionIds.length > 0) {
      await db.quizQuestion.deleteMany({ where: { quizId } });
    }

    const quiz = await db.quiz.update({
      where: { id: quizId },
      data: {
        subjectId,
        title,
        description: description || null,
        durationMinutes,
        totalMarks,
        passingScore,
        isPublished,
        questionsCount: questionIds ? questionIds.length : undefined,
        quizQuestions: questionIds
          ? {
              create: questionIds.map((qId, idx) => ({
                questionId: qId,
                order: idx + 1,
              })),
            }
          : undefined,
      },
    });

    return res.json(quiz);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.delete('/api/quizzes/:id', requireAdminMiddleware, async (req, res) => {
  try {
    await db.quiz.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: 'تم حذف الاختبار بنجاح.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 7. QUIZ ENGINE (محرك الاختبارات والأمان)
// ============================================================================

// Start Quiz Attempt
app.post('/api/quizzes/:quizId/start', optionalStudentMiddleware, async (req: AuthRequest, res) => {
  try {
    const quizId = req.params.quizId;

    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: {
        quizQuestions: {
          orderBy: { order: 'asc' },
          include: {
            question: {
              include: {
                options: {
                  orderBy: { order: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!quiz || !quiz.isPublished) {
      return res.status(404).json({ error: 'الاختبار غير موجود أو غير متاح حالياً.' });
    }

    let studentId = req.student?.id;

    // If guest student, create a temporary student record or use guest ID
    if (!studentId) {
      const guestStudent = await db.student.create({
        data: {
          username: `guest_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          email: `guest_${Date.now()}_${Math.floor(Math.random() * 1000)}@guest.local`,
          password: bcrypt.hashSync('guest123', 8),
          name: 'زائر تجريبي',
        },
      });
      studentId = guestStudent.id;
    }

    // Create attempt record
    const attempt = await db.quizAttempt.create({
      data: {
        quizId: quiz.id,
        studentId: studentId!,
        totalQuestions: quiz.quizQuestions.length,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    // SECURITY CRITICAL: Strip `isCorrect` and `explanation` before sending to browser!
    const clientQuestions = quiz.quizQuestions.map((qq) => ({
      id: qq.question.id,
      questionText: qq.question.questionText,
      difficulty: qq.question.difficulty,
      options: qq.question.options.map((opt) => ({
        id: opt.id,
        optionText: opt.optionText,
      })),
    }));

    return res.json({
      attemptId: attempt.id,
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        durationMinutes: quiz.durationMinutes,
        totalMarks: quiz.totalMarks,
        passingScore: quiz.passingScore,
        totalQuestions: clientQuestions.length,
      },
      questions: clientQuestions,
      startedAt: attempt.startedAt,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Submit Quiz Attempt (Evaluated strictly on Server)
app.post('/api/quizzes/:quizId/submit', async (req, res) => {
  try {
    const { attemptId, userAnswers } = req.body; // userAnswers: { questionId: string, selectedOptionId: string }[]

    if (!attemptId || !Array.isArray(userAnswers)) {
      return res.status(400).json({ error: 'بيانات تسليم الاختبار غير مكتملة.' });
    }

    const attempt = await db.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        quiz: {
          include: {
            quizQuestions: {
              include: {
                question: {
                  include: { options: true },
                },
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      return res.status(404).json({ error: 'محاولة الاختبار غير موجودة.' });
    }

    if (attempt.status === 'COMPLETED') {
      return res.status(400).json({ error: 'تم تسليم هذا الاختبار من قبل بالفعل.' });
    }

    const quiz = attempt.quiz;
    const questions = quiz.quizQuestions.map((qq) => qq.question);

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    const answersToCreate: any[] = [];

    for (const question of questions) {
      const userAnswer = userAnswers.find((ua: any) => ua.questionId === question.id);
      const selectedOptionId = userAnswer?.selectedOptionId || null;

      if (!selectedOptionId) {
        unansweredCount++;
        answersToCreate.push({
          attemptId: attempt.id,
          questionId: question.id,
          selectedOptionId: null,
          isCorrect: false,
        });
      } else {
        const correctOption = question.options.find((opt) => opt.isCorrect);
        const isCorrect = correctOption?.id === selectedOptionId;

        if (isCorrect) {
          correctCount++;
        } else {
          wrongCount++;
        }

        answersToCreate.push({
          attemptId: attempt.id,
          questionId: question.id,
          selectedOptionId,
          isCorrect,
        });
      }
    }

    // Save individual answers
    for (const ans of answersToCreate) {
      await db.quizAnswer.create({ data: ans });
    }

    const totalQuestions = questions.length;
    const scorePercentage = Math.round((correctCount / (totalQuestions || 1)) * 100);
    const isPassed = scorePercentage >= quiz.passingScore;

    // Update attempt record
    const updatedAttempt = await db.quizAttempt.update({
      where: { id: attempt.id },
      data: {
        score: scorePercentage,
        correctAnswers: correctCount,
        wrongAnswers: wrongCount,
        unanswered: unansweredCount,
        isPassed,
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    return res.json({
      success: true,
      attemptId: updatedAttempt.id,
      score: scorePercentage,
      totalQuestions,
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      unanswered: unansweredCount,
      isPassed,
      passingScore: quiz.passingScore,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Get Quiz Result Breakdown
app.get('/api/attempts/:attemptId', async (req, res) => {
  try {
    const attempt = await db.quizAttempt.findUnique({
      where: { id: req.params.attemptId },
      include: {
        quiz: {
          include: {
            subject: { select: { name: true, stage: { select: { name: true } } } },
          },
        },
        student: { select: { id: true, name: true, username: true } },
        answers: {
          include: {
            selectedOption: true,
          },
        },
      },
    });

    if (!attempt) {
      return res.status(404).json({ error: 'نتيجة الاختبار غير موجودة.' });
    }

    // Fetch full questions details for breakdown review
    const quizQuestions = await db.quizQuestion.findMany({
      where: { quizId: attempt.quizId },
      orderBy: { order: 'asc' },
      include: {
        question: {
          include: { options: { orderBy: { order: 'asc' } } },
        },
      },
    });

    const breakdown = quizQuestions.map((qq) => {
      const studentAnswer = attempt.answers.find((ans) => ans.questionId === qq.question.id);
      const correctOption = qq.question.options.find((opt) => opt.isCorrect);

      return {
        questionId: qq.question.id,
        questionText: qq.question.questionText,
        explanation: qq.question.explanation,
        difficulty: qq.question.difficulty,
        options: qq.question.options,
        selectedOptionId: studentAnswer?.selectedOptionId || null,
        correctOptionId: correctOption?.id || null,
        isCorrect: studentAnswer ? studentAnswer.isCorrect : false,
      };
    });

    return res.json({
      attempt,
      breakdown,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 8. STUDENTS / USERS MANAGEMENT
// ============================================================================

app.get('/api/students', requireAdminMiddleware, async (req, res) => {
  try {
    const students = await db.student.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        stage: { select: { name: true } },
        attempts: {
          select: { score: true, isPassed: true, completedAt: true },
        },
      },
    });

    const formatted = students.map((st) => {
      const completedAttempts = st.attempts.filter((a) => a.completedAt);
      const totalScore = completedAttempts.reduce((acc, curr) => acc + curr.score, 0);
      const avgScore = completedAttempts.length > 0 ? Math.round(totalScore / completedAttempts.length) : 0;

      return {
        id: st.id,
        name: st.name,
        username: st.username,
        email: st.email,
        phone: st.phone,
        stageName: st.stage?.name || 'غير محدد',
        isActive: st.isActive,
        createdAt: st.createdAt,
        attemptsCount: completedAttempts.length,
        averageScore: avgScore,
      };
    });

    return res.json(formatted);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.put('/api/students/:id/status', requireAdminMiddleware, async (req, res) => {
  try {
    const { isActive } = req.body;
    const student = await db.student.update({
      where: { id: req.params.id },
      data: { isActive: Boolean(isActive) },
    });
    return res.json(student);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

app.delete('/api/students/:id', requireAdminMiddleware, async (req, res) => {
  try {
    await db.student.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: 'تم حذف حساب الطالب.' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Get Student Profile & History
app.get('/api/student/profile', requireStudentMiddleware, async (req: AuthRequest, res) => {
  try {
    const studentId = req.student!.id;
    const student = await db.student.findUnique({
      where: { id: studentId },
      include: {
        stage: true,
        attempts: {
          orderBy: { startedAt: 'desc' },
          include: {
            quiz: { select: { title: true, subject: { select: { name: true } } } },
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json({ error: 'حساب الطالب غير موجود.' });
    }

    return res.json(student);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// ============================================================================
// 9. DASHBOARD STATS & SEARCH
// ============================================================================

app.get('/api/stats', async (req, res) => {
  try {
    const stagesCount = await db.stage.count();
    const subjectsCount = await db.subject.count();
    const lecturesCount = await db.lecture.count();
    const questionsCount = await db.question.count();
    const quizzesCount = await db.quiz.count();
    const studentsCount = await db.student.count();
    const attemptsCount = await db.quizAttempt.count({ where: { status: 'COMPLETED' } });

    const recentLectures = await db.lecture.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { subject: { select: { name: true } } },
    });

    const recentQuizzes = await db.quiz.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { subject: { select: { name: true } } },
    });

    const recentStudents = await db.student.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, username: true, createdAt: true },
    });

    return res.json({
      overview: {
        stagesCount,
        subjectsCount,
        lecturesCount,
        questionsCount,
        quizzesCount,
        studentsCount,
        attemptsCount,
      },
      recentLectures,
      recentQuizzes,
      recentStudents,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Search API
app.get('/api/search', async (req, res) => {
  try {
    const q = (req.query.q as string) || '';
    if (!q || q.trim().length === 0) {
      return res.json({ subjects: [], lectures: [], questions: [], quizzes: [] });
    }

    const query = q.trim();

    const subjects = await db.subject.findMany({
      where: {
        OR: [{ name: { contains: query } }, { description: { contains: query } }],
      },
      include: { stage: { select: { name: true } } },
      take: 5,
    });

    const lectures = await db.lecture.findMany({
      where: {
        isPublished: true,
        OR: [{ title: { contains: query } }, { description: { contains: query } }, { content: { contains: query } }],
      },
      include: { subject: { select: { id: true, name: true } } },
      take: 5,
    });

    const questions = await db.question.findMany({
      where: {
        OR: [{ questionText: { contains: query } }, { explanation: { contains: query } }],
      },
      include: { subject: { select: { id: true, name: true } } },
      take: 5,
    });

    const quizzes = await db.quiz.findMany({
      where: {
        isPublished: true,
        OR: [{ title: { contains: query } }, { description: { contains: query } }],
      },
      include: { subject: { select: { id: true, name: true } } },
      take: 5,
    });

    return res.json({
      subjects,
      lectures,
      questions,
      quizzes,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// File Upload Endpoint
app.post('/api/upload', requireAdminMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'لم يتم اختيار ملف للرفع.' });
    }

    const relativePath = `/uploads/${req.file.filename}`;

    const metadata = await db.fileMetadata.create({
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: relativePath,
        size: req.file.size,
        mimeType: req.file.mimetype,
      },
    });

    return res.status(201).json({
      success: true,
      filePath: relativePath,
      filename: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      id: metadata.id,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'فشل في رفع الملف.' });
  }
});

// Backup Database Endpoint
app.post('/api/admin/backup', requireAdminMiddleware, (req, res) => {
  const result = performDatabaseBackup();
  if (result.success) {
    return res.json({ success: true, backup: result });
  } else {
    return res.status(500).json({ error: result.message || 'فشل في إجراء النسخ الاحتياطي.' });
  }
});

// Ensure the platform owner account exists. Additional admins are created from the dashboard.
async function ensurePrimaryAdmin() {
  try {
    const adminUsername = process.env.ADMIN_USERNAME || 'it7asan';
    const adminPassword = process.env.ADMIN_PASSWORD || '2003@7#5';
    const adminName = process.env.ADMIN_NAME || 'حسن علاء';
    const adminEmail = process.env.ADMIN_EMAIL || 'hasanalaa537@gmail.com';

    const existing = await db.admin.findUnique({ where: { username: adminUsername } });

    if (!existing) {
      await db.admin.create({
        data: {
          username: adminUsername,
          password: bcrypt.hashSync(adminPassword, 10),
          name: adminName,
          email: adminEmail,
          role: 'ADMIN',
        },
      });
      console.log(`✅ Primary admin created: ${adminUsername}`);
    } else {
      const changed = existing.name !== adminName || existing.email !== adminEmail;
      if (changed) {
        await db.admin.update({
          where: { username: adminUsername },
          data: { name: adminName, email: adminEmail },
        });
      }
    }
  } catch (e: any) {
    console.error('⚠️  Could not ensure primary admin:', e?.message);
  }
}

// ============================================================================
// 10. STUDENT UPDATE ENDPOINTS (Profile + Admin)
// ============================================================================

// Student update their own profile
app.put('/api/student/profile', requireStudentMiddleware, async (req: AuthRequest, res) => {
  try {
    const studentId = req.student!.id;
    const { name, email, username, phone, stageId, password } = req.body;

    if (username) {
      const existing = await db.student.findUnique({ where: { username } });
      if (existing && existing.id !== studentId) {
        return res.status(400).json({ error: 'اسم المستخدم مُسجّل بالفعل.' });
      }
    }

    if (email) {
      const existing = await db.student.findUnique({ where: { email } });
      if (existing && existing.id !== studentId) {
        return res.status(400).json({ error: 'البريد الإلكتروني مُسجّل بالفعل.' });
      }
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (email !== undefined) data.email = email;
    if (username !== undefined) data.username = username;
    if (phone !== undefined) data.phone = phone || null;
    if (stageId !== undefined) data.stageId = stageId || null;
    if (password && password.length >= 6) {
      data.password = bcrypt.hashSync(password, 10);
    }

    const updated = await db.student.update({
      where: { id: studentId },
      data,
      include: { stage: true, attempts: { orderBy: { startedAt: 'desc' }, include: { quiz: { include: { subject: { select: { name: true } } } } } } },
    });

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'فشل تحديث الملف الشخصي.' });
  }
});

// Admin: Get single student by ID
app.get('/api/students/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const student = await db.student.findUnique({
      where: { id: req.params.id },
      include: { stage: true },
    });
    if (!student) {
      return res.status(404).json({ error: 'حساب الطالب غير موجود.' });
    }
    return res.json(student);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message });
  }
});

// Admin: Update student by ID
app.put('/api/students/:id', requireAdminMiddleware, async (req, res) => {
  try {
    const studentId = req.params.id;
    const { name, email, username, phone, stageId, password, isActive } = req.body;

    const existingStudent = await db.student.findUnique({ where: { id: studentId } });
    if (!existingStudent) {
      return res.status(404).json({ error: 'حساب الطالب غير موجود.' });
    }

    if (username) {
      const existing = await db.student.findUnique({ where: { username } });
      if (existing && existing.id !== studentId) {
        return res.status(400).json({ error: 'اسم المستخدم مُسجّل بالفعل.' });
      }
    }

    if (email) {
      const existing = await db.student.findUnique({ where: { email } });
      if (existing && existing.id !== studentId) {
        return res.status(400).json({ error: 'البريد الإلكتروني مُسجّل بالفعل.' });
      }
    }

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (email !== undefined) data.email = email;
    if (username !== undefined) data.username = username;
    if (phone !== undefined) data.phone = phone || null;
    if (stageId !== undefined) data.stageId = stageId || null;
    if (password && password.length >= 6) {
      data.password = bcrypt.hashSync(password, 10);
    }
    if (isActive !== undefined) data.isActive = Boolean(isActive);

    const updated = await db.student.update({
      where: { id: studentId },
      data,
      include: { stage: true },
    });

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'فشل تحديث بيانات الطالب.' });
  }
});

// Vite & Production Handler Integration
async function startServer() {
  await ensurePrimaryAdmin();
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Educational Platform Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
