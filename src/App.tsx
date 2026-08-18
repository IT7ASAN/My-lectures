import React, { useEffect, useState, useCallback } from 'react';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { MobileTabBar } from './components/MobileTabBar';
import { Student, AdminUser } from './types';
import { api } from './lib/api';

// Student Views
import { HomePage } from './components/student/HomePage';
import { StagePage } from './components/student/StagePage';
import { SubjectPage } from './components/student/SubjectPage';
import { LecturePage } from './components/student/LecturePage';
import { QuizStartScreen } from './components/student/QuizStartScreen';
import { QuizEngine } from './components/student/QuizEngine';
import { QuizResultPage } from './components/student/QuizResultPage';
import { StudentProfilePage } from './components/student/StudentProfilePage';
import { StudentAuthModal } from './components/student/StudentAuthModal';

// Admin Views
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminStages } from './components/admin/AdminStages';
import { AdminSubjects } from './components/admin/AdminSubjects';
import { AdminLectures } from './components/admin/AdminLectures';
import { AdminQuestions } from './components/admin/AdminQuestions';
import { AdminQuizzes } from './components/admin/AdminQuizzes';
import { AdminUsers } from './components/admin/AdminUsers';
import { AdminAdmins } from './components/admin/AdminAdmins';

/* ──────────────────────────────────────────────
   Dark / Light mode hook (Olive + Off-white)
────────────────────────────────────────────── */
function useDarkMode(): [boolean, () => void] {
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const toggle = useCallback(() => setDark((d) => !d), []);
  return [dark, toggle];
}

export function App() {
  const [currentRoute, setCurrentRoute] = useState<string>(() => window.location.pathname || '/');
  const [student, setStudent] = useState<Student | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [adminSection, setAdminSection] = useState<string>('dashboard');
  const [dark, toggleDark] = useDarkMode();

  // Check initial Auth sessions
  useEffect(() => {
    api.studentMe().then((res) => {
      if (res.student) setStudent(res.student);
    }).catch(() => {});

    api.adminMe().then((res) => {
      if (res.admin) setAdmin(res.admin);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handlePopState = () => setCurrentRoute(window.location.pathname || '/');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (route: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.pushState({}, '', route);
    setCurrentRoute(route);
  };

  const handleStudentLogout = async () => {
    try {
      await api.studentLogout();
      setStudent(null);
      navigate('/');
    } catch (e) {
      console.error('Logout error', e);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await api.adminLogout();
      setAdmin(null);
      navigate('/');
    } catch (e) {
      console.error('Admin logout error', e);
    }
  };

  // Route parser
  const isStageRoute = currentRoute.startsWith('/stages/');
  const stageId = isStageRoute ? currentRoute.replace('/stages/', '') : '';

  const isSubjectRoute = currentRoute.startsWith('/subjects/');
  const subjectId = isSubjectRoute ? currentRoute.replace('/subjects/', '') : '';

  const isLectureRoute = currentRoute.startsWith('/lectures/');
  const lectureId = isLectureRoute ? currentRoute.replace('/lectures/', '') : '';

  const isQuizResultRoute = currentRoute.includes('/result/');
  let quizResultAttemptId = '';
  if (isQuizResultRoute) {
    const parts = currentRoute.split('/result/');
    quizResultAttemptId = parts[1] || '';
  }

  const isQuizEngineRoute = currentRoute.endsWith('/take');
  let engineQuizId = '';
  if (isQuizEngineRoute) {
    engineQuizId = currentRoute.replace('/quizzes/', '').replace('/take', '');
  }

  const isQuizStartRoute =
    currentRoute.startsWith('/quizzes/') && !isQuizEngineRoute && !isQuizResultRoute;
  const startQuizId = isQuizStartRoute ? currentRoute.replace('/quizzes/', '') : '';

  const isAdminRoute = currentRoute.startsWith('/admin');

  return (
    <ToastProvider>
      <div
        className="theme-transition min-h-screen flex flex-col md:flex-row font-sans"
        style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}
        dir="rtl"
      >
        {/* Desktop Sidebar */}
        <Sidebar
          student={student}
          admin={admin}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onNavigate={navigate}
          currentRoute={currentRoute}
          dark={dark}
          onToggleDark={toggleDark}
        />

        {/* Content Wrapper */}
        <div className="flex-1 flex flex-col min-w-0 md:mr-72">

          {/* Top Navbar — Appears on Mobile ONLY */}
          <Navbar
            student={student}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onNavigate={navigate}
            currentRoute={currentRoute}
            dark={dark}
            onToggleDark={toggleDark}
          />

          {/* Main Views Container */}
          <main
            className={
              isAdminRoute
                ? 'flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12'
                : 'flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 md:pb-12'
            }
          >
            {/* STUDENT ROUTES */}
            {!isAdminRoute && (
              <>
                {currentRoute === '/' && <HomePage onNavigate={navigate} />}
                {currentRoute === '/stages' && <HomePage onNavigate={navigate} />}
                {isStageRoute && <StagePage stageId={stageId} onNavigate={navigate} />}
                {isSubjectRoute && <SubjectPage subjectId={subjectId} onNavigate={navigate} />}
                {isLectureRoute && <LecturePage lectureId={lectureId} onNavigate={navigate} />}

                {currentRoute === '/quizzes' && (
                  <div className="space-y-6 animate-fade-in-up">
                    <div
                      className="p-6 rounded-3xl"
                      style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
                    >
                      <h1 className="text-2xl font-bold olive-gradient-text">جميع الاختبارات التفاعلية</h1>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        اختر المادة والمرحلة لبدء التقييم التفاعلي الآلي
                      </p>
                    </div>
                    <HomePage onNavigate={navigate} />
                  </div>
                )}

                {isQuizStartRoute && (
                  <QuizStartScreen
                    quizId={startQuizId}
                    onNavigate={navigate}
                    onStartQuiz={() => navigate(`/quizzes/${startQuizId}/take`)}
                  />
                )}

                {isQuizEngineRoute && (
                  <QuizEngine
                    quizId={engineQuizId}
                    onFinishQuiz={(attemptId) =>
                      navigate(`/quizzes/${engineQuizId}/result/${attemptId}`)
                    }
                    onCancel={() => navigate('/')}
                  />
                )}

                {isQuizResultRoute && (
                  <QuizResultPage attemptId={quizResultAttemptId} onNavigate={navigate} />
                )}

                {currentRoute === '/student/profile' && (
                  <StudentProfilePage onLogout={handleStudentLogout} onNavigate={navigate} />
                )}
              </>
            )}

            {/* ADMIN ROUTES */}
            {isAdminRoute && (
              <>
                {!admin ? (
                  <AdminLogin onLoginSuccess={(adm) => setAdmin(adm)} />
                ) : (
                  <AdminLayout
                    admin={admin}
                    activeSection={adminSection}
                    onSelectSection={setAdminSection}
                    onLogout={handleAdminLogout}
                    onExitAdmin={() => navigate('/')}
                  >
                    {adminSection === 'dashboard' && (
                      <AdminDashboard onNavigateSection={setAdminSection} />
                    )}
                    {adminSection === 'stages'    && <AdminStages />}
                    {adminSection === 'subjects'  && <AdminSubjects />}
                    {adminSection === 'lectures'  && <AdminLectures />}
                    {adminSection === 'questions' && <AdminQuestions />}
                    {adminSection === 'quizzes'   && <AdminQuizzes />}
                    {adminSection === 'students'  && <AdminUsers />}
                    {adminSection === 'admins'    && <AdminAdmins />}
                  </AdminLayout>
                )}
              </>
            )}
          </main>

          {/* Footer — Desktop ONLY */}
          {!isAdminRoute && <Footer onNavigate={navigate} admin={admin} />}

        </div>

        {/* Student Auth Modal */}
        <StudentAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={(st) => setStudent(st)}
          onAdminAuthSuccess={(adm) => setAdmin(adm)}
        />

        {/* Mobile Bottom Tab Bar — Mobile ONLY (md:hidden) */}
        <MobileTabBar
          currentRoute={currentRoute}
          onNavigate={navigate}
          student={student}
          admin={admin}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />
      </div>
    </ToastProvider>
  );
}

export default App;
