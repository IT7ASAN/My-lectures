import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Clean up existing data if needed
  await prisma.quizAnswer.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.questionOption.deleteMany();
  await prisma.question.deleteMany();
  await prisma.lecture.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.student.deleteMany();
  await prisma.stage.deleteMany();
  await prisma.admin.deleteMany();

  // 2. Create Admin
  const adminUsername = process.env.ADMIN_USERNAME || 'it7asan';
  const adminPassword = process.env.ADMIN_PASSWORD || '2003@7#5';
  const adminName = process.env.ADMIN_NAME || 'حسن علاء';
  const adminEmail = process.env.ADMIN_EMAIL || 'hasanalaa537@gmail.com';
  const hashedPassword = bcrypt.hashSync(adminPassword, 10);

  const admin = await prisma.admin.create({
    data: {
      username: adminUsername,
      password: hashedPassword,
      name: adminName,
      email: adminEmail,
      role: 'ADMIN',
    },
  });
  console.log(`✅ Admin created: ${admin.username}`);

  // 3. Create Demo Student
  const studentPassword = bcrypt.hashSync('student123', 10);
  const student = await prisma.student.create({
    data: {
      username: 'student1',
      email: 'student1@example.com',
      password: studentPassword,
      name: 'أحمد محمود',
      phone: '0501234567',
    },
  });
  console.log(`✅ Student created: ${student.name}`);

  // 4. Create Stages
  const stage1 = await prisma.stage.create({
    data: {
      name: 'المرحلة الأولى - الصف الأول',
      description: 'المرحلة التأسيسية التي تشمل المبادئ والأساسيات العلمية',
      order: 1,
      isActive: true,
    },
  });

  const stage2 = await prisma.stage.create({
    data: {
      name: 'المرحلة الثانية - الصف الثاني',
      description: 'تعميق المفهوم العلمي وتنمية المهارات التحليلية',
      order: 2,
      isActive: true,
    },
  });

  const stage3 = await prisma.stage.create({
    data: {
      name: 'المرحلة الثالثة - الصف الثالث',
      description: 'إعداد الطالب للتحصيل المتقدم والمهارات التخصصية',
      order: 3,
      isActive: true,
    },
  });

  const stage4 = await prisma.stage.create({
    data: {
      name: 'المرحلة الرابعة - الصف الرابع التخصصي',
      description: 'المرحلة النهائية والتأهيل للاختبارات النهائية الشاملة',
      order: 4,
      isActive: true,
    },
  });

  console.log('✅ 4 Stages created');

  // Link student to stage1
  await prisma.student.update({
    where: { id: student.id },
    data: { stageId: stage1.id },
  });

  // 5. Create Subjects for Stage 1
  const mathSubject = await prisma.subject.create({
    data: {
      stageId: stage1.id,
      name: 'الرياضيات - التفاضل والتكامل',
      description: 'شرح شامل لمبادئ التفاضل والتكامل والمصفوفات والدوال الحقيقية',
      icon: 'Calculator',
      order: 1,
      isActive: true,
    },
  });

  const physicsSubject = await prisma.subject.create({
    data: {
      stageId: stage1.id,
      name: 'الفيزياء العامة - الميكانيكا والطاقة',
      description: 'دراسة الحركة، قوانين نيوتن، الديناميكا وقوانين حفظ الطاقة',
      icon: 'Atom',
      order: 2,
      isActive: true,
    },
  });

  const csSubject = await prisma.subject.create({
    data: {
      stageId: stage1.id,
      name: 'أساسيات برمجة الحاسوب',
      description: 'مدخل إلى الخوارزميات، التفكير البرمجي، وحل المشكلات',
      icon: 'Code',
      order: 3,
      isActive: true,
    },
  });

  // Create Subjects for Stage 2
  const chemistrySubject = await prisma.subject.create({
    data: {
      stageId: stage2.id,
      name: 'الكيمياء العامة والعضوية',
      description: 'دراسة التركيب الذري والروابط الكيميائية والتفاعلات العضوية',
      icon: 'FlaskConical',
      order: 1,
      isActive: true,
    },
  });

  console.log('✅ Subjects created');

  // 6. Create Lectures for Math Subject (All PDF format)
  const mathLec1 = await prisma.lecture.create({
    data: {
      subjectId: mathSubject.id,
      title: 'المحاضرة 1: مقدمة في الدوال والمجموعات PDF',
      description: 'ملف PDF يحتوي على شرح مفهوم الدالة والمدى والمجال ورسم الدوال الأساسية',
      contentType: 'PDF',
      filePath: '/uploads/math_lec1.pdf',
      duration: 45,
      order: 1,
      isPublished: true,
    },
  });

  const mathLec2 = await prisma.lecture.create({
    data: {
      subjectId: mathSubject.id,
      title: 'المحاضرة 2: النهايات والاتصال PDF',
      description: 'ملف PDF ملخص مفهوم النهاية والاتصال والشروط الأربعة',
      contentType: 'PDF',
      filePath: '/uploads/math_lec2.pdf',
      duration: 50,
      order: 2,
      isPublished: true,
    },
  });

  const mathLec3 = await prisma.lecture.create({
    data: {
      subjectId: mathSubject.id,
      title: 'المحاضرة 3: ملخص قواعد المشتقات والتفاضل PDF',
      description: 'ملف PDF يحتوي على جميع قوانين التفاضل للدوال المثلثية والأسية واللوغاريتمية',
      contentType: 'PDF',
      filePath: '/uploads/math_lec3.pdf',
      duration: 30,
      order: 3,
      isPublished: true,
    },
  });

  // Create Lectures for Physics
  await prisma.lecture.create({
    data: {
      subjectId: physicsSubject.id,
      title: 'المحاضرة 1: قوانين نيوتن للحركة PDF',
      description: 'ملف PDF يشرح القانون الأول والثاني والثالث لنيوتن مع تطبيقات عملية',
      contentType: 'PDF',
      filePath: '/uploads/physics_lec1.pdf',
      duration: 40,
      order: 1,
      isPublished: true,
    },
  });

  console.log('✅ Lectures created');

  // 7. Create Question Bank for Math Subject
  const q1 = await prisma.question.create({
    data: {
      subjectId: mathSubject.id,
      lectureId: mathLec1.id,
      questionText: 'ما هو مجال الدالة f(x) = √(x - 3) في أعداد الحقيقية؟',
      explanation: 'ما تحت الجذر التربيعي يجب أن يكون أكبر من أو يساوي الصفر، أي x - 3 ≥ 0 ومنه x ≥ 3.',
      difficulty: 'EASY',
      options: {
        create: [
          { optionText: 'x ≥ 3 أو الفترة [3, ∞)', isCorrect: true, order: 1 },
          { optionText: 'x > 3 أو الفترة (3, ∞)', isCorrect: false, order: 2 },
          { optionText: 'جميع الأعداد الحقيقية R', isCorrect: false, order: 3 },
          { optionText: 'x ≤ 3 أو الفترة (-∞, 3]', isCorrect: false, order: 4 },
        ],
      },
    },
  });

  const q2 = await prisma.question.create({
    data: {
      subjectId: mathSubject.id,
      lectureId: mathLec2.id,
      questionText: 'ما هي قيمة النهاية lim (x → 2) للنسبة (x² - 4) / (x - 2)؟',
      explanation: 'بالتحليل إلى عوامل: (x - 2)(x + 2) / (x - 2) = x + 2. بالتعويض المباشر بـ x = 2 نحصل على 2 + 2 = 4.',
      difficulty: 'MEDIUM',
      options: {
        create: [
          { optionText: '0', isCorrect: false, order: 1 },
          { optionText: '2', isCorrect: false, order: 2 },
          { optionText: '4', isCorrect: true, order: 3 },
          { optionText: 'غير معينة', isCorrect: false, order: 4 },
        ],
      },
    },
  });

  const q3 = await prisma.question.create({
    data: {
      subjectId: mathSubject.id,
      lectureId: mathLec3.id,
      questionText: 'مشتقة الدالة f(x) = sin(x) بالنسبة إلى x هي:',
      explanation: 'قاعدة تفاضل الجيب: (d/dx)[sin(x)] = cos(x).',
      difficulty: 'EASY',
      options: {
        create: [
          { optionText: '-cos(x)', isCorrect: false, order: 1 },
          { optionText: 'cos(x)', isCorrect: true, order: 2 },
          { optionText: '-sin(x)', isCorrect: false, order: 3 },
          { optionText: 'tan(x)', isCorrect: false, order: 4 },
        ],
      },
    },
  });

  const q4 = await prisma.question.create({
    data: {
      subjectId: mathSubject.id,
      lectureId: mathLec3.id,
      questionText: 'إذا كانت y = e^(2x)، فإن المشتقة الأولى y′ تساوي:',
      explanation: 'تفاضل الدالة الأسية: d/dx(e^(u)) = e^(u) * u′. مشتقة 2x هي 2، لذا المشتقة هي 2e^(2x).',
      difficulty: 'HARD',
      options: {
        create: [
          { optionText: 'e^(2x)', isCorrect: false, order: 1 },
          { optionText: '2e^(2x)', isCorrect: true, order: 2 },
          { optionText: 'x e^(2x)', isCorrect: false, order: 3 },
          { optionText: '2x e^(2x - 1)', isCorrect: false, order: 4 },
        ],
      },
    },
  });

  const q5 = await prisma.question.create({
    data: {
      subjectId: mathSubject.id,
      questionText: 'قيمة التكامل المحدد ∫ (من 0 إلى 2) لـ 3x² dx هي:',
      explanation: 'الدالة الأصلية لـ 3x² هي x³. عند التعويض بالحدود: (2)³ - (0)³ = 8 - 0 = 8.',
      difficulty: 'MEDIUM',
      options: {
        create: [
          { optionText: '6', isCorrect: false, order: 1 },
          { optionText: '8', isCorrect: true, order: 2 },
          { optionText: '12', isCorrect: false, order: 3 },
          { optionText: '4', isCorrect: false, order: 4 },
        ],
      },
    },
  });

  console.log('✅ Question bank created with 5 questions');

  // 8. Create MCQ Quiz
  const mathQuiz = await prisma.quiz.create({
    data: {
      subjectId: mathSubject.id,
      title: 'اختبار الرياضيات الشامل - الفصل الأول',
      description: 'اختبار تقييمي لقياس مستوى استيعاب المبادئ والنهايات وقواعد المشتقات',
      durationMinutes: 15,
      totalMarks: 100,
      passingScore: 50,
      questionsCount: 5,
      isPublished: true,
      quizQuestions: {
        create: [
          { questionId: q1.id, order: 1 },
          { questionId: q2.id, order: 2 },
          { questionId: q3.id, order: 3 },
          { questionId: q4.id, order: 4 },
          { questionId: q5.id, order: 5 },
        ],
      },
    },
  });

  console.log(`✅ MCQ Quiz created: ${mathQuiz.title}`);

  // Create a sample completed attempt for demo student
  const attempt = await prisma.quizAttempt.create({
    data: {
      quizId: mathQuiz.id,
      studentId: student.id,
      score: 80,
      totalQuestions: 5,
      correctAnswers: 4,
      wrongAnswers: 1,
      unanswered: 0,
      isPassed: true,
      status: 'COMPLETED',
      completedAt: new Date(),
    },
  });

  console.log(`✅ Sample quiz attempt created with score ${attempt.score}%`);
  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
