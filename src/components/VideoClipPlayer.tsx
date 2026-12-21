import React, { useState, useEffect } from 'react';
import { AlertTriangle, ExternalLink, Film } from 'lucide-react';
import { getEmbedVideoInfo } from '../utils/imageUtils';

interface VideoClipPlayerProps {
  url: string;
  title?: string;
  className?: string;
  videoClassName?: string;
  iframeClassName?: string;
}

/**
 * Unified video clip player for Announcements & Happy Corner.
 * Supports YouTube (watch/shorts/youtu.be/embed), Google Drive previews,
 * and direct HTML5 video streams (MP4, MOV, WEBM) with a clear error fallback.
 */
export const VideoClipPlayer: React.FC<VideoClipPlayerProps> = ({
  url,
  title = 'Video clip',
  className = '',
  videoClassName = 'w-full max-h-96 object-contain bg-slate-950',
  iframeClassName = 'w-full aspect-video border-0',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [url]);

  if (!url || !url.trim()) return null;

  const info = getEmbedVideoInfo(url);

  if (info.type === 'youtube' || info.type === 'drive') {
    return (
      <div className={`overflow-hidden bg-slate-950 ${className}`}>
        <iframe
          src={info.embedUrl}
          title={title}
          className={iframeClassName}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (hasError) {
    const isInternalUpload = url.includes('/api/media/videos/');
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 p-5 text-center bg-slate-900 text-slate-200 min-h-[150px] ${className}`}
      >
        <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="text-xs font-bold text-white flex items-center gap-1.5">
          <Film className="w-3.5 h-3.5 text-amber-300" />
          <span>Không thể phát video clip này</span>
        </div>
        <p className="text-[11px] text-slate-300 max-w-md leading-relaxed">
          {isInternalUpload
            ? 'Tệp video nội bộ có thể đã bị xóa khi máy chủ khởi động lại hoặc đang mở trên bản web tĩnh. Thầy/em có thể tải lại clip mới hoặc dán link YouTube / Google Drive để lưu lâu dài.'
            : 'Đường dẫn video không hợp lệ, chưa bật chia sẻ công khai, hoặc định dạng không được trình duyệt hỗ trợ.'}
        </p>
        {/^https?:\/\//i.test(info.originalUrl) && (
          <a
            href={info.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Mở liên kết gốc
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-950 ${className}`}>
      <video
        src={info.embedUrl}
        controls
        playsInline
        preload="metadata"
        onError={() => setHasError(true)}
        className={videoClassName}
      />
    </div>
  );
};
