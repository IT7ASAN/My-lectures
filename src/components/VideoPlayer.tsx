import React from 'react';
import { Video } from 'lucide-react';

interface VideoPlayerProps {
  url?: string | null;
  title: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ url, title }) => {
  if (!url) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        <Video className="w-12 h-12 mx-auto mb-3 opacity-40 text-sky-400" />
        <p>لا يوجد رابط فيديو متوفر لهذه المحاضرة.</p>
      </div>
    );
  }

  // Parse YouTube Embed URL if applicable
  let embedUrl = url;
  if (url.includes('youtube.com/watch?v=')) {
    const videoId = url.split('v=')[1]?.split('&')[0];
    if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
  } else if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1]?.split('?')[0];
    if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
  }

  const isEmbed = embedUrl.includes('youtube.com/embed') || embedUrl.includes('vimeo.com');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="aspect-video w-full bg-black relative">
        {isEmbed ? (
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full border-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video src={url} controls className="w-full h-full object-contain">
            متصفحك لا يدعم تشغيل ملفات الفيديو.
          </video>
        )}
      </div>
      <div className="p-4 bg-slate-900 border-t border-slate-800/80 flex items-center gap-2">
        <Video className="w-4 h-4 text-sky-400" />
        <span className="text-xs md:text-sm font-medium text-slate-300">{title}</span>
      </div>
    </div>
  );
};
