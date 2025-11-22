import React from 'react';
import { cn } from '@/lib/utils';

interface YouTubeEmbedProps {
  url: string;
  className?: string;
  title?: string;
}

// Helper function to extract YouTube video ID from various URL formats
function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

const YouTubeEmbed: React.FC<YouTubeEmbedProps> = ({
  url,
  className,
  title = "YouTube video"
}) => {
  const videoId = getYouTubeVideoId(url);

  if (!videoId) {
    return (
      <div className={cn(
        "aspect-video bg-gradient-to-br from-peach-100 to-rose-100 flex items-center justify-center rounded-lg",
        className
      )}>
        <div className="text-center px-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/50 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <div className="w-0 h-0 border-l-[5px] sm:border-l-[6px] border-l-peach-500 border-y-[3px] sm:border-y-4 border-y-transparent ml-1"></div>
          </div>
          <h3 className="text-base sm:text-lg font-medium text-peach-700 mb-2">Invalid Video URL</h3>
          <p className="text-xs sm:text-sm text-peach-600">Please check the YouTube URL</p>
        </div>
      </div>
    );
  }

  const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&showinfo=0`;

  return (
    <div className={cn("aspect-video rounded-lg overflow-hidden", className)}>
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="w-full h-full border-0"
        loading="lazy"
      />
    </div>
  );
};

export default YouTubeEmbed;