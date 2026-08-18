import React from 'react';
import {
  GraduationCap,
  ShieldCheck,
  FileText,
  Award,
  Heart,
  Zap,
  Star,
  Rocket,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { AdminUser } from '../types';

interface FooterProps {
  onNavigate: (route: string) => void;
  admin: AdminUser | null;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, admin }) => {
  const quickLinks = [
    { label: '🏠 الرئيسية', route: '/' },
    { label: '🎓 المراحل الدراسية', route: '/stages' },
    { label: '📝 الاختبارات', route: '/quizzes' },
    ...(admin ? [{ label: '👨‍💼 لوحة الإدارة', route: '/admin' }] : []),
  ];

  return (
    <footer
      className="text-xs mt-auto hidden md:block overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-surface) 100%)',
        borderTop: '1.5px solid var(--border-olive)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 relative">
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-16 -left-16 w-64 h-64 rounded-full blur-3xl opacity-20 animate-float"
            style={{ background: 'var(--olive-2)' }}
          />

          <div
            className="absolute -bottom-20 right-1/3 w-56 h-56 rounded-full blur-3xl opacity-15 animate-pulse-glow"
            style={{ background: 'var(--olive-1)' }}
          />
        </div>

        {/* Brand */}
        <div className="md:col-span-4 space-y-4 relative z-10">
          <button
            onClick={() => onNavigate('/')}
            className="flex items-center gap-3 font-bold text-base hover:scale-[1.02] transition-transform duration-300 group"
            style={{ color: 'var(--text-primary)' }}
          >
            <div className="relative">
              <div
                className="absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-70 transition-opacity duration-500"
                style={{
                  background:
                    'linear-gradient(135deg, var(--olive-1), var(--olive-3))',
                }}
              />

              <div className="relative w-10 h-10 rounded-xl olive-gradient flex items-center justify-center text-white shadow-lg overflow-hidden">
                <GraduationCap className="w-5.5 h-5.5 relative z-10 animate-bounce-soft" />
                <div className="absolute inset-0 bg-white/10 animate-pulse-glow" />
              </div>
            </div>

            <div className="text-right leading-tight">
              <span className="block font-black text-base olive-gradient-text">
                منصة تعلم التعليمية
              </span>

              <div className="flex items-center gap-1 mt-0.5">
                <Zap
                  className="w-2.5 h-2.5 animate-pulse"
                  style={{ color: 'var(--olive-2)' }}
                />

                <p
                  className="text-[10px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Excellence in Education
                </p>
              </div>
            </div>
          </button>

          <p
            className="leading-relaxed text-[12px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            بيئة تعليمية متطورة توفر محاضرات PDF عالية الجودة، بنوك أسئلة
            احترافية، واختبارات تفاعلية بتقييم أوتوماتيكي فوري لتطوير مستوى
            الطالب وتحقيق التفوق الأكاديمي.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              {
                icon: ShieldCheck,
                text: 'أمان عالي',
                c: 'var(--olive-1)',
              },
              {
                icon: Zap,
                text: 'نتائج فورية',
                c: 'var(--olive-2)',
              },
              {
                icon: Star,
                text: 'جودة مضمونة',
                c: 'var(--olive-3)',
              },
            ].map((b, i) => {
              const Icon = b.icon;

              return (
                <div
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <Icon
                    className="w-3.5 h-3.5"
                    style={{ color: b.c }}
                  />

                  <span
                    className="text-[10px] font-bold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {b.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3 relative z-10">
          <h4
            className="font-black text-sm mb-4 flex items-center gap-2"
            style={{ color: 'var(--text-primary)' }}
          >
            <Rocket
              className="w-4 h-4 animate-bounce-soft"
              style={{ color: 'var(--olive-1)' }}
            />
            <span>الروابط السريعة</span>
          </h4>

          <ul className="space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.route}>
                <button
                  onClick={() => onNavigate(link.route)}
                  className="group inline-flex items-center gap-1.5 transition-all duration-300 hover:translate-x-[-3px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="transition-all duration-300 group-hover:scale-110">
                    {link.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Features */}
        <div className="md:col-span-3 relative z-10">
          <h4
            className="font-black text-sm mb-4 flex items-center gap-2"
            style={{ color: 'var(--text-primary)' }}
          >
            <Award
              className="w-4 h-4 animate-bounce-soft"
              style={{ color: 'var(--olive-2)' }}
            />
            <span>مميزات المنصة</span>
          </h4>

          <ul
            className="space-y-2.5"
            style={{ color: 'var(--text-muted)' }}
          >
            {[
              {
                icon: ShieldCheck,
                text: 'تصحيح وتقييم أوتوماتيكي آمن وسريع',
                color: 'var(--olive-1)',
              },
              {
                icon: FileText,
                text: 'محاضرات PDF تفاعلية قابلة للتحميل',
                color: 'var(--olive-2)',
              },
              {
                icon: Award,
                text: 'اختبارات تنافسية مع تحليل الأداء',
                color: 'var(--olive-3)',
              },
              {
                icon: Star,
                text: 'تحديثات مستمرة للمحتوى التعليمي',
                color: 'var(--olive-4)',
              },
            ].map((feature, i) => {
              const Icon = feature.icon;

              return (
                <li
                  key={i}
                  className="flex items-start gap-2 group"
                >
                  <div
                    className="p-1 rounded-lg transition-all duration-300 group-hover:scale-110"
                    style={{ background: 'var(--bg-surface)' }}
                  >
                    <Icon
                      className="w-3.5 h-3.5"
                      style={{ color: feature.color }}
                    />
                  </div>

                  <span className="text-[11.5px] pt-0.5 leading-relaxed group-hover:translate-x-[-2px] transition-transform duration-300">
                    {feature.text}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Contact */}
        <div className="md:col-span-2 relative z-10">
          <h4
            className="font-black text-sm mb-4 flex items-center gap-2"
            style={{ color: 'var(--text-primary)' }}
          >
            <Mail
              className="w-4 h-4 animate-bounce-soft"
              style={{ color: 'var(--olive-3)' }}
            />
            <span>تواصل معنا</span>
          </h4>

          <ul
            className="space-y-3"
            style={{ color: 'var(--text-secondary)' }}
          >
            <li className="flex items-start gap-2">
              <Mail
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: 'var(--olive-1)' }}
              />

              <a
                href="mailto:support@platform.edu"
                className="text-[11.5px] break-all hover:opacity-80 transition-opacity"
              >
                support@platform.edu
              </a>
            </li>

            <li className="flex items-start gap-2">
              <Phone
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: 'var(--olive-2)' }}
              />

              <span className="text-[11.5px]">
                +966 50 000 0000
              </span>
            </li>

            <li className="flex items-start gap-2">
              <MapPin
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: 'var(--olive-3)' }}
              />

              <span className="text-[11.5px]">
                السعودية · الرياض
              </span>
            </li>
          </ul>

          <div className="flex items-center gap-2 mt-4 pt-3">
            <div
              className="h-[1px] flex-1"
              style={{ background: 'var(--border)' }}
            />

            <Star
              className="w-3 h-3 fill-current"
              style={{ color: 'var(--olive-2)' }}
            />

            <div
              className="h-[1px] flex-1"
              style={{ background: 'var(--border)' }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        className="relative z-10"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p
            className="text-[11px] flex items-center gap-1"
            style={{ color: 'var(--text-muted)' }}
          >
            © {new Date().getFullYear()} منصة تعلم التعليمية. جميع الحقوق
            محفوظة.

            <Heart
              className="w-3 h-3 fill-current animate-pulse-glow"
              style={{ color: '#ec4899' }}
            />
          </p>

          <div
            className="flex items-center gap-3 flex-wrap justify-center gap-x-4 gap-y-1 text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-1">
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse-glow"
                style={{ background: 'var(--olive-1)' }}
              />

              صُممت بأعلى معايير الجودة والأمان الأكاديمي
            </span>

            <span className="opacity-40">·</span>

            <span className="flex items-center gap-1 font-mono">
              <span
                className="px-1.5 h-5 rounded-md"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                }}
              >
                v1.1.0
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
