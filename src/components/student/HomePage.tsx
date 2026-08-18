import React, { useEffect, useState, useRef } from 'react';
import { Stage, Subject } from '../../types';
import { api } from '../../lib/api';
import {
  GraduationCap, BookOpen, Award, ArrowLeft,
  Sparkles, Layers, FileText, TrendingUp,
  Zap, Rocket, ShieldCheck, Clock, Trophy, Star,
  ChevronRight, Target, Brain, Compass, Play
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (route: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [stages, setStages] = useState<Stage[]>([]);
  const [activeSubjects, setActiveSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [stagesData, subjectsData, statsData] = await Promise.all([
          api.getStages(),
          api.getSubjects(),
          api.getStats(),
        ]);
        setStages(stagesData);
        setActiveSubjects(subjectsData);
        setStats(statsData.overview);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statItems = stats
    ? [
        { label: 'مراحل دراسية', value: stats.stagesCount, color: 'var(--olive-1)', icon: Layers, suffix: '+' },
        { label: 'مواد علمية', value: stats.subjectsCount, color: 'var(--olive-2)', icon: BookOpen, suffix: '' },
        { label: 'محاضرة PDF', value: stats.lecturesCount, color: 'var(--olive-3)', icon: FileText, suffix: '' },
        { label: 'سؤال في الاختبارات', value: stats.questionsCount, color: 'var(--olive-4)', icon: Brain, suffix: '+' },
      ]
    : [];

  return (
    <div className="space-y-16 pb-20">

      {/* ════════════════════════════════════════
          🎯  SECTION 1 — EPIC HERO
         ════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-14 shadow-2xl animate-fade-in-up"
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--bg-surface) 45%, var(--bg-muted) 100%)',
          border: '1.5px solid var(--border-olive)',
        }}
      >
        {/* Background animated shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-25 blur-3xl animate-spin-slow"
            style={{
              background: 'conic-gradient(from 0deg, var(--olive-1), var(--olive-4), transparent, var(--olive-2), var(--olive-1))',
              animationDuration: '20s',
            }}
          />
          <div
            className="absolute -bottom-32 -left-24 w-[28rem] h-[28rem] rounded-full opacity-20 blur-3xl animate-float"
            style={{
              background: 'radial-gradient(circle, var(--olive-3), transparent 70%)',
            }}
          />
          <div
            className="absolute top-1/4 left-1/3 w-72 h-72 rounded-full opacity-15 blur-3xl animate-pulse-glow"
            style={{ background: 'var(--olive-2)' }}
          />
        </div>

        {/* Floating 3D icons */}
        <div className="hidden lg:block absolute top-6 left-10 opacity-25 animate-spin-slow" style={{ animationDuration: '40s' }}>
          <GraduationCap style={{ width: 140, height: 140, color: 'var(--olive-1)' }} />
        </div>
        <div className="hidden lg:block absolute bottom-10 right-16 opacity-20 animate-float">
          <BookOpen style={{ width: 110, height: 110, color: 'var(--olive-3)' }} />
        </div>
        <div className="hidden lg:block absolute top-20 right-1/3 opacity-20 animate-float" style={{ animationDelay: '1.5s' }}>
          <Award style={{ width: 70, height: 70, color: 'var(--olive-2)' }} />
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full animate-float"
              style={{
                top: `${10 + (i * 9)}%`,
                right: `${5 + ((i * 13) % 85)}%`,
                background: `var(--olive-${(i % 4) + 1})`,
                animationDelay: `${i * 0.35}s`,
                animationDuration: `${4 + (i % 5)}s`,
                boxShadow: `0 0 12px var(--olive-${(i % 4) + 1})`,
                opacity: 0.55,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl space-y-7">

          {/* Badge Pill */}
          <div className="flex flex-wrap gap-2">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold animate-fade-in-up shadow-lg"
              style={{
                background: 'var(--olive-glow)',
                border: '1.5px solid var(--border-olive)',
                color: 'var(--olive-1)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5 animate-bounce-soft" />
              <span>منصة التعليم التفاعلي الأول</span>
            </div>
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold animate-fade-in-up delay-100"
              style={{
                background: 'linear-gradient(135deg, rgba(236,72,153,0.12), rgba(239,68,68,0.12))',
                border: '1.5px solid rgba(236,72,153,0.3)',
                color: '#f472b6',
              }}
            >
              <Zap className="w-3.5 h-3.5 animate-pulse" />
              <span>تحديثات جديدة أسبوعياً</span>
            </div>
          </div>

          {/* H1 Title */}
          <h1
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] animate-fade-in-up delay-100"
            style={{ color: 'var(--text-primary)' }}
          >
            تعلّم بذكاء،
            <br />
            اختبر نفسك بثقة،
            <br />
            <span className="relative inline-block olive-gradient-text pr-2">
              وامتلك مستقبلك
              <svg
                className="absolute -bottom-1 right-0 w-full"
                viewBox="0 0 200 12"
                fill="none"
              >
                <path
                  d="M2 9 C 40 3, 80 3, 120 8 S 180 10, 198 6"
                  stroke="url(#underlineGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="underlineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--olive-1)" />
                    <stop offset="50%" stopColor="var(--olive-3)" />
                    <stop offset="100%" stopColor="var(--olive-2)" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="olive-gradient-text"> الأكاديمي.</span>
          </h1>

          {/* Subtitle */}
          <p
            className="text-sm sm:text-lg leading-relaxed max-w-2xl animate-fade-in-up delay-200"
            style={{ color: 'var(--text-secondary)' }}
          >
            منظومة تعليمية متكاملة تشمل
            <span className="font-bold mx-1" style={{ color: 'var(--olive-1)' }}>محاضرات PDF</span>،
            <span className="font-bold mx-1" style={{ color: 'var(--olive-2)' }}>بنوك أسئلة مصنّفة</span>،
            و<span className="font-bold mx-1" style={{ color: 'var(--olive-3)' }}>اختبارات تفاعلية</span>
            بتقييم فوري وتحليل أداء شامل.
          </p>

          {/* Stats Grid */}
          {statItems.length > 0 && (
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 animate-fade-in-up delay-300"
              style={{ borderTop: '1px dashed var(--border-olive)' }}
            >
              {statItems.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div
                    key={i}
                    className="relative group p-4 rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.03]"
                    style={{
                      background: 'var(--bg-muted)',
                      border: '1px solid var(--border)',
                      animationDelay: `${i * 80}ms`,
                    }}
                  >
                    <div
                      className="absolute -top-12 -left-12 w-28 h-28 rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-500"
                      style={{ background: item.color }}
                    />
                    <div className="relative space-y-1.5">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center mb-1 group-hover:scale-110 transition-transform duration-300"
                        style={{ background: 'var(--bg-card)', color: item.color }}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-black" style={{ color: item.color }}>
                        {item.value.toLocaleString()}
                        <span className="text-base opacity-80 mr-0.5">{item.suffix}</span>
                      </div>
                      <div className="text-[10.5px] font-semibold leading-tight" style={{ color: 'var(--text-muted)' }}>
                        {item.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* CTA Row */}
          <div className="flex flex-wrap gap-3 pt-2 animate-fade-in-up delay-400">
            <button
              onClick={() => onNavigate('/stages')}
              className="group relative flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-white font-black text-sm shadow-2xl olive-gradient hover:brightness-110 active:scale-95 transition-all duration-300 overflow-hidden"
              style={{ boxShadow: '0 10px 40px -10px rgba(167,139,250,0.5)' }}
            >
              <span className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-12" />
              <Layers className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-300" />
              <span className="relative z-10">استعرض المراحل والمواد</span>
              <ChevronRight className="w-4 h-4 relative z-10 group-hover:translate-x-[-2px] transition-transform" />
            </button>

            <button
              onClick={() => onNavigate('/quizzes')}
              className="group relative flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-black text-sm transition-all duration-300 hover:scale-[1.03] active:scale-95 overflow-hidden"
              style={{
                background: 'var(--bg-card)',
                border: '1.5px solid var(--border-olive)',
                color: 'var(--olive-1)',
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: 'var(--olive-glow)' }}
              />
              <Trophy className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-10">ابدأ اختباراً تفاعلياً</span>
              <Play className="w-3 h-3 relative z-10 group-hover:scale-125 transition-transform" />
            </button>
          </div>

          {/* Trust Row */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 animate-fade-in-up delay-500 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--olive-1)' }} />
              <span className="font-semibold">تصحيح آمن أوتوماتيكي</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" style={{ color: 'var(--olive-2)' }} />
              <span className="font-semibold">نتائج فورية بالثواني</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" style={{ color: 'var(--olive-3)' }} />
              <span className="font-semibold">أسئلة مدروسة ومصنّفة</span>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          🏆  SECTION 2 — FEATURES HIGHLIGHTS
         ════════════════════════════════════════ */}
      <section className="space-y-6 animate-fade-in-up delay-200">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black"
            style={{
              background: 'var(--olive-glow)',
              border: '1px solid var(--border-olive)',
              color: 'var(--olive-1)',
            }}
          >
            <Star className="w-3 h-3 fill-current" />
            لماذا منصتنا مميزة؟
          </div>
          <h2
            className="text-xl sm:text-3xl font-black"
            style={{ color: 'var(--text-primary)' }}
          >
            تجربة تعليمية متكاملة بعناصر
            <span className="olive-gradient-text"> احترافية </span>
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            كل ما تحتاجه الطالب في مكان واحد، واجهة عصرية وسلسة بتقنيات حديثة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {[
            { icon: FileText, title: 'محاضرات PDF عالية الجودة', desc: 'مناهج دراسية كاملة منظمة ضمن ملفات PDF قابلة للطباعة والتحميل بسهولة.', color: 'var(--olive-1)', emoji: '📄' },
            { icon: Trophy, title: 'اختبارات تفاعلية فورية', desc: 'اختبارات متنوعة بتوقيت وتقييم تلقائي فوري مع شرح الإجابات النموذجية.', color: 'var(--olive-2)', emoji: '🏆' },
            { icon: TrendingUp, title: 'تقارير أداء وتحليل', desc: 'متابعة شاملة لتقدمك ورصد نقاط القوة والضعف لتحقيق أفضل النتائج.', color: 'var(--olive-3)', emoji: '📈' },
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="group relative p-6 rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-2 animate-fade-in-up"
                style={{
                  background: 'var(--bg-card)',
                  border: '1.5px solid var(--border)',
                  animationDelay: `${i * 120}ms`,
                }}
              >
                {/* Glow effect */}
                <div
                  className="absolute -top-24 -right-16 w-56 h-56 rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-700"
                  style={{ background: feat.color }}
                />
                <div
                  className="absolute -bottom-20 -left-10 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700"
                  style={{ background: feat.color }}
                />

                <div className="relative space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="relative">
                      <div
                        className="absolute inset-0 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500"
                        style={{ background: feat.color }}
                      />
                      <div
                        className="relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-6"
                        style={{
                          background: `linear-gradient(135deg, ${feat.color}20, ${feat.color}40)`,
                          color: feat.color,
                          border: `1.5px solid ${feat.color}40`,
                          boxShadow: `0 8px 30px -10px ${feat.color}55`,
                        }}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                    </div>
                    <span
                      className="text-2xl opacity-60 group-hover:scale-125 group-hover:opacity-100 transition-all duration-500"
                      style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.2))' }}
                    >
                      {feat.emoji}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3
                      className="font-black text-lg group-hover:translate-x-[-2px] transition-transform duration-300"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {feat.title}
                    </h3>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {feat.desc}
                    </p>
                  </div>

                  <div className="h-1 w-12 rounded-full overflow-hidden group-hover:w-full transition-all duration-700" style={{ background: 'var(--bg-muted)' }}>
                    <div className="h-full w-full" style={{ background: feat.color }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ════════════════════════════════════════
          🎓  SECTION 3 — STAGES CARDS
         ════════════════════════════════════════ */}
      <section className="space-y-6 animate-fade-in-up delay-300">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              className="text-xl sm:text-3xl font-black flex items-center gap-3"
              style={{ color: 'var(--text-primary)' }}
            >
              <span
                className="p-2.5 rounded-2xl shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))',
                  boxShadow: '0 8px 24px -8px rgba(167,139,250,0.5)',
                }}
              >
                <Layers className="w-6 h-6 text-white" />
              </span>
              <span>اختر <span className="olive-gradient-text">مرحلتك الدراسية</span></span>
            </h2>
            <p className="text-xs sm:text-sm mt-2 max-w-xl" style={{ color: 'var(--text-muted)' }}>
              ابدأ رحلتك التعليمية من المرحلة المناسبة لك، كل مرحلة تتضمن موادها ومحاضراتها واختباراتها الخاصة
            </p>
          </div>
          <button
            onClick={() => onNavigate('/stages')}
            className="group inline-flex items-center gap-1.5 text-xs font-black px-4 py-2 rounded-xl transition-all hover:scale-105 self-start"
            style={{
              background: 'var(--olive-glow)',
              border: '1.5px solid var(--border-olive)',
              color: 'var(--olive-1)',
            }}
          >
            عرض الكل
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-[-2px] transition-transform" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-52 rounded-3xl skeleton" />
            ))}
          </div>
        ) : stages.length === 0 ? (
          <div
            className="p-12 text-center rounded-3xl"
            style={{
              background: 'var(--bg-card)',
              border: '1.5px dashed var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            <Compass className="w-16 h-16 mx-auto mb-4 opacity-40 animate-float" />
            <p className="font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>لا توجد مراحل دراسية بعد</p>
            <p className="text-xs">سيتم إضافة المراحل قريباً من قِبل إدارة المنصة</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stages.map((stage, i) => (
              <div
                key={stage.id}
                onClick={() => onNavigate(`/stages/${stage.id}`)}
                className="group relative card cursor-pointer p-6 sm:p-7 flex flex-col justify-between overflow-hidden animate-fade-in-up hover:-translate-y-2 transition-all duration-500"
                style={{ animationDelay: `${i * 90}s` }}
              >
                {/* Background orbs */}
                <div
                  className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-700"
                  style={{ background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' }}
                />
                <div
                  className="absolute -bottom-12 -left-8 w-36 h-36 rounded-full blur-2xl opacity-0 group-hover:opacity-25 transition-opacity duration-700"
                  style={{ background: 'var(--olive-2)' }}
                />

                <div className="relative space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="relative">
                      <div
                        className="absolute inset-0 rounded-2xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"
                        style={{ background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' }}
                      />
                      <div
                        className="relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-rotate-6 shadow-lg olive-gradient"
                      >
                        <GraduationCap className="w-7 h-7 text-white" />
                      </div>
                    </div>
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 group-hover:rotate-12 group-hover:scale-110"
                      style={{ background: 'var(--bg-surface)', color: 'var(--olive-2)', border: '1px solid var(--border)' }}
                    >
                      <Trophy className="w-4.5 h-4.5" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3
                      className="text-lg font-black transition-all duration-300 group-hover:translate-x-[-2px]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {stage.name}
                    </h3>
                    {stage.description && (
                      <p
                        className="text-xs mt-1.5 leading-relaxed line-clamp-2"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {stage.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="relative mt-6 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                        <BookOpen className="w-3 h-3" style={{ color: 'var(--olive-1)' }} />
                        <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                          {stage._count?.subjects || 0}
                        </span>
                        <span>مواد</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                        <Award className="w-3 h-3" style={{ color: 'var(--olive-2)' }} />
                        <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                          {stage._count?.quizzes || 0}
                        </span>
                        <span>اختبار</span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="pt-3.5 flex items-center justify-between text-[11px]"
                    style={{ borderTop: '1px dashed var(--border)' }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                      اضغط للدخول
                    </span>
                    <span
                      className="relative inline-flex items-center gap-1.5 font-black px-3 py-1.5 rounded-xl transition-all duration-300 group-hover:translate-x-[-4px]"
                      style={{
                        background: 'var(--olive-glow)',
                        color: 'var(--olive-1)',
                        border: '1px solid var(--border-olive)',
                      }}
                    >
                      <span>استكشف</span>
                      <ArrowLeft className="w-3.5 h-3.5 group-hover:translate-x-[-2px] transition-transform" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ════════════════════════════════════════
          📚  SECTION 4 — TOP SUBJECTS
         ════════════════════════════════════════ */}
      <section className="space-y-6 animate-fade-in-up delay-400">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              className="text-xl sm:text-3xl font-black flex items-center gap-3"
              style={{ color: 'var(--text-primary)' }}
            >
              <span
                className="p-2.5 rounded-2xl"
                style={{
                  background: `linear-gradient(135deg, #ec489920, var(--olive-1)40)`,
                  border: '1.5px solid var(--border-olive)',
                }}
              >
                <BookOpen className="w-6 h-6" style={{ color: 'var(--olive-2)' }} />
              </span>
              <span>المواد <span className="olive-gradient-text">الأكثر نشاطاً</span></span>
            </h2>
            <p className="text-xs sm:text-sm mt-2 max-w-xl" style={{ color: 'var(--text-muted)' }}>
              استكشف أكثر المواد نفوذاً في المنصة مع إحصائيات مباشرة للمحتوى المتاح
            </p>
          </div>
        </div>

        {activeSubjects.length === 0 ? (
          <div
            className="p-12 text-center rounded-3xl"
            style={{
              background: 'var(--bg-card)',
              border: '1.5px dashed var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-40 animate-float" />
            <p className="font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>لا توجد مواد دراسية بعد</p>
            <p className="text-xs">قريباً ستُضاف مواد تعليمية شاملة لجميع المراحل</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeSubjects.slice(0, 6).map((subject, i) => (
              <div
                key={subject.id}
                onClick={() => onNavigate(`/subjects/${subject.id}`)}
                className="group relative card cursor-pointer p-5 sm:p-6 overflow-hidden animate-fade-in-up hover:-translate-y-1.5 transition-all duration-500"
                style={{ animationDelay: `${i * 75}ms` }}
              >
                {/* Corner accent */}
                <div
                  className="absolute top-0 left-0 w-32 h-32 opacity-20 pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle at top left, var(--olive-1), transparent 70%)',
                  }}
                />

                <div className="relative flex items-start justify-between mb-4">
                  <div className="relative">
                    <div
                      className="absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"
                      style={{ background: 'linear-gradient(135deg, var(--olive-2), var(--olive-4))' }}
                    />
                    <div
                      className="relative p-3.5 rounded-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg"
                      style={{
                        background: 'linear-gradient(135deg, rgba(167,139,250,0.18), rgba(196,181,253,0.28))',
                        border: '1.5px solid var(--border-olive)',
                      }}
                    >
                      <BookOpen className="w-6 h-6" style={{ color: 'var(--olive-2)' }} />
                    </div>
                  </div>
                  <span
                    className="relative inline-flex items-center gap-1 text-[10px] font-black px-3 py-1.5 rounded-full transition-all duration-300 group-hover:scale-105"
                    style={{
                      background: 'var(--bg-muted)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <GraduationCap className="w-2.5 h-2.5" style={{ color: 'var(--olive-1)' }} />
                    {subject.stage?.name || 'عام'}
                  </span>
                </div>

                <div className="relative space-y-1.5 mb-5">
                  <h3
                    className="text-base sm:text-lg font-black group-hover:translate-x-[-2px] transition-transform duration-300"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {subject.name}
                  </h3>
                  <p
                    className="text-xs leading-relaxed line-clamp-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {subject.description || '🎓 مادة دراسية متكاملة تشمل شرحاً مُفصّلاً وتمارين عملية واختبارات تقييمية لضمان الفهم التام.'}
                  </p>
                </div>

                {/* Stats */}
                <div
                  className="relative grid grid-cols-3 gap-2 p-3 rounded-2xl overflow-hidden"
                  style={{ background: 'var(--bg-muted)' }}
                >
                  <div className="text-center space-y-0.5">
                    <span
                      className="block font-black text-base group-hover:scale-110 transition-transform duration-300"
                      style={{ color: 'var(--olive-1)' }}
                    >
                      {subject._count?.lectures || 0}
                    </span>
                    <span className="text-[9px] block font-semibold" style={{ color: 'var(--text-muted)' }}>محاضرة</span>
                  </div>
                  <div
                    className="text-center space-y-0.5 border-x"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span
                      className="block font-black text-base group-hover:scale-110 transition-transform duration-300"
                      style={{ color: 'var(--olive-2)' }}
                    >
                      {subject._count?.questions || 0}
                    </span>
                    <span className="text-[9px] block font-semibold" style={{ color: 'var(--text-muted)' }}>سؤال</span>
                  </div>
                  <div className="text-center space-y-0.5">
                    <span
                      className="block font-black text-base group-hover:scale-110 transition-transform duration-300"
                      style={{ color: 'var(--olive-3)' }}
                    >
                      {subject._count?.quizzes || 0}
                    </span>
                    <span className="text-[9px] block font-semibold" style={{ color: 'var(--text-muted)' }}>اختبار</span>
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="relative mt-4 flex items-center justify-between pt-3">
                  <span className="text-[10.5px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    استعرض المحتوى كاملاً ←
                  </span>
                  <div
                    className="inline-flex items-center gap-1 text-[10.5px] font-black px-3 py-1.5 rounded-xl transition-all duration-300 group-hover:scale-105 group-hover:translate-x-[-2px]"
                    style={{
                      color: 'var(--olive-1)',
                    }}
                  >
                    <span>اكتشف المادة</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ════════════════════════════════════════
          🚀  SECTION 5 — CTA GRAND BANNER
         ════════════════════════════════════════ */}
      <section
        className="relative overflow-hidden rounded-3xl p-8 sm:p-12 animate-fade-in-up delay-500"
        style={{
          background: 'var(--bg-card)',
          border: '1.5px solid var(--border-olive)',
        }}
      >
        {/* Animated gradient overlay */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div
            className="absolute inset-0 animate-spin-slow"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0deg, var(--olive-1) 30deg, transparent 60deg, var(--olive-3) 120deg, transparent 150deg, var(--olive-2) 240deg, transparent 270deg, var(--olive-4) 330deg, transparent 360deg)',
              animationDuration: '15s',
              filter: 'blur(60px)',
            }}
          />
        </div>

        {/* Floating icons */}
        <div className="hidden lg:block absolute top-6 right-10 opacity-20 animate-float">
          <Rocket className="w-20 h-20" style={{ color: 'var(--olive-2)' }} />
        </div>
        <div className="hidden lg:block absolute bottom-8 left-10 opacity-15 animate-bounce-soft">
          <Star className="w-16 h-16 fill-current" style={{ color: 'var(--olive-3)' }} />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
          <div className="lg:col-span-3 space-y-4">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-black"
              style={{
                background: 'linear-gradient(135deg, #f59e0b30, #ef444430)',
                border: '1px solid #f59e0b50',
                color: '#fbbf24',
              }}
            >
              <Zap className="w-3 h-3" />
              بداية رحلتك الأكاديمية الآن
            </div>

            <h3
              className="text-2xl sm:text-4xl font-black leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              هل أنت مستعد للانطلاق نحو
              <br />
              <span className="olive-gradient-text">التفوق والنجاح؟</span>
            </h3>

            <p className="text-sm sm:text-base max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              انضم الآن إلى آلاف الطلاب الذين يثقون بمنصتنا وابدأ رحلتك نحو التفوق الدراسي. محاضرات، اختبارات، وتقارير أداء متكاملة.
            </p>
          </div>

          <div className="lg:col-span-2 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
            <button
              onClick={() => onNavigate('/stages')}
              className="group flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl text-white font-black shadow-2xl olive-gradient hover:brightness-110 active:scale-95 transition-all duration-300 overflow-hidden relative"
              style={{ boxShadow: '0 12px 40px -8px rgba(167,139,250,0.55)' }}
            >
              <span className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-12" />
              <Compass className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-500" />
              <span className="relative z-10">ابداً التعلم الآن</span>
            </button>

            <button
              onClick={() => onNavigate('/quizzes')}
              className="group flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl font-black transition-all duration-300 hover:scale-[1.03] active:scale-95"
              style={{
                background: 'var(--bg-surface)',
                border: '1.5px solid var(--border-olive)',
                color: 'var(--text-primary)',
              }}
            >
              <Brain className="w-5 h-5 group-hover:scale-110 transition-transform" style={{ color: 'var(--olive-2)' }} />
              جرّب اختباراً مجانياً
            </button>
          </div>
        </div>

        {/* Bottom stats ticker */}
        <div
          className="relative z-10 mt-10 pt-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-center"
          style={{ borderTop: '1px dashed var(--border)' }}
        >
          {[
            { n: '100%', t: 'محتوى عربي', c: 'var(--olive-1)' },
            { n: '24/7', t: 'متاح دائماً', c: 'var(--olive-2)' },
            { n: '∞', t: 'محاولات غير محدودة', c: 'var(--olive-3)' },
            { n: '⭐', t: 'تجربة مستخدم ممتازة', c: 'var(--olive-4)' },
          ].map((t, i) => (
            <div key={i} className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black" style={{ color: t.c }}>{t.n}</div>
              <div className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>{t.t}</div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
