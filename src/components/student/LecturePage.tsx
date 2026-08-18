import React, { useEffect, useState } from 'react';
import { Lecture } from '../../types';
import { api } from '../../lib/api';
import { PDFViewer } from '../PDFViewer';
import { VideoPlayer } from '../VideoPlayer';
import { FileText, ArrowRight, Clock, BookOpen, AlertCircle, Download } from 'lucide-react';

interface LecturePageProps {
  lectureId: string;
  onNavigate: (route: string) => void;
}

export const LecturePage: React.FC<LecturePageProps> = ({ lectureId, onNavigate }) => {
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLecture = async () => {
      try {
        setLoading(true);
        const data = await api.getLecture(lectureId);
        setLecture(data);
      } catch (err) {
        console.error('Failed to load lecture', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLecture();
  }, [lectureId]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse pb-16 max-w-5xl mx-auto">
        <div className="h-28 skeleton rounded-3xl" />
        <div className="h-[600px] skeleton rounded-3xl" />
      </div>
    );
  }

  if (!lecture) {
    return (
      <div
        className="text-center py-20 rounded-3xl space-y-4 animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <AlertCircle className="w-14 h-14 mx-auto" style={{ color: 'var(--text-muted)' }} />
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          المحاضرة غير موجودة
        </h2>
        <button
          onClick={() => onNavigate('/')}
          className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold olive-gradient"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  const isVideoLink = (url?: string | null) => {
    if (!url) return false;
    return (
      url.includes('youtube.com/watch?v=') ||
      url.includes('youtu.be/') ||
      url.includes('youtube.com/embed') ||
      url.includes('vimeo.com') ||
      url.endsWith('.mp4')
    );
  };

  const pdfUrl = lecture.contentType === 'PDF' ? lecture.filePath : null;
  const videoUrl =
    lecture.contentType === 'VIDEO'
      ? lecture.videoUrl
      : lecture.contentType === 'LINK' && isVideoLink(lecture.externalUrl)
      ? lecture.externalUrl
      : null;
  const externalLink =
    lecture.contentType === 'LINK' && !isVideoLink(lecture.externalUrl)
      ? lecture.externalUrl
      : null;
  const hasPdf = !!pdfUrl;
  const hasVideo = !!videoUrl;
  const hasExternalLink = !!externalLink;
  const contentTypeLabel =
    lecture.contentType === 'PDF'
      ? 'محاضرة PDF'
      : lecture.contentType === 'VIDEO'
      ? 'محاضرة فيديو'
      : lecture.contentType === 'LINK'
      ? 'رابط خارجي'
      : 'محاضرة نصية';

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">

      {/* ── Header ── */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl animate-fade-in-down"
        style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
      >
        <button
          onClick={() => onNavigate(`/subjects/${lecture.subjectId}`)}
          className="inline-flex items-center gap-1.5 text-xs font-medium transition hover:opacity-70"
          style={{ color: 'var(--olive-1)' }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لـ {lecture.subject?.name || 'المادة الدراسية'}</span>
        </button>

        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div className="space-y-2">
            {/* Badge */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1"
                style={{
                  background: 'var(--olive-glow)',
                  color: 'var(--olive-1)',
                  border: '1px solid var(--border-olive)',
                }}
              >
                <FileText className="w-3 h-3" />
                {contentTypeLabel}
              </span>
              {lecture.duration && (
                <span
                  className="text-xs flex items-center gap-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {lecture.duration} دقيقة
                </span>
              )}
              {lecture.subject?.stage?.name && (
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                  style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  {lecture.subject.stage.name}
                </span>
              )}
            </div>

            <h1
              className="text-2xl sm:text-3xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {lecture.title}
            </h1>

            {lecture.description && (
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {lecture.description}
              </p>
            )}
          </div>

          {/* Action buttons */}
          {hasPdf && (
            <a
              href={pdfUrl!}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold olive-gradient shadow transition hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>تحميل PDF</span>
            </a>
          )}
          {hasVideo && (
            <a
              href={videoUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold olive-gradient shadow transition hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>فتح الفيديو</span>
            </a>
          )}
          {hasExternalLink && (
            <a
              href={externalLink!}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold olive-gradient shadow transition hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>فتح الرابط</span>
            </a>
          )}
        </div>
      </div>

      {/* ── Description / intro text ── */}
      {lecture.content && (
        <div
          className="rounded-2xl p-5 text-sm leading-relaxed animate-fade-in-up"
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
          }}
        >
          {lecture.content}
        </div>
      )}

      {/* ── Content Viewer ── */}
      {hasVideo ? (
        <div className="animate-fade-in-up delay-150">
          <VideoPlayer url={videoUrl!} title={lecture.title} />
        </div>
      ) : hasPdf ? (
        <div className="pdf-container animate-fade-in-up delay-150">
          <PDFViewer url={pdfUrl!} title={lecture.title} />
        </div>
      ) : hasExternalLink ? (
        <div className="rounded-3xl p-12 text-center space-y-4 animate-scale-in" style={{ background: 'var(--bg-card)', border: '1.5px dashed var(--border-olive)' }}>
          <FileText className="w-16 h-16 mx-auto animate-float" style={{ color: 'var(--olive-3)' }} />
          <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            تم حفظ رابط خارجي لهذه المحاضرة
          </h3>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            اضغط على زر "فتح الرابط" أعلى الصفحة للانتقال إلى المصدر الخارجي.
          </p>
        </div>
      ) : (
        /* Fallback when no PDF path stored */
        <div
          className="rounded-3xl p-12 text-center space-y-4 animate-scale-in"
          style={{ background: 'var(--bg-card)', border: '1.5px dashed var(--border-olive)' }}
        >
          <FileText className="w-16 h-16 mx-auto animate-float" style={{ color: 'var(--olive-3)' }} />
          <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            لم يُرفع ملف PDF بعد
          </h3>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            سيتم إضافة ملف PDF لهذه المحاضرة قريباً من لوحة التحكم.
          </p>
        </div>
      )}

    </div>
  );
};
