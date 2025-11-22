"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { useSettings } from "@/hooks/api";
import YouTubeEmbed from "@/components/common/YouTubeEmbed";
import { Loader2 } from "lucide-react";

const VideoSection = () => {
  const { data: settingsResponse, isLoading, error } = useSettings();
  const settings = settingsResponse?.data;
  const youtubeUrl = settings?.youtubeUrl;

  if (isLoading) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="video-section-heading">
        <header className="sr-only">
          <h2 id="video-section-heading">가요이 추천 영상</h2>
        </header>
        <Card className="overflow-hidden cozy-shadow border-peach-100 bg-gradient-to-br from-white/80 to-cream-50/80">
          <div className="aspect-video bg-gradient-to-br from-peach-100 to-rose-100 flex items-center justify-center">
            <div className="text-center px-4">
              <Loader2
                className="w-6 h-6 sm:w-8 sm:h-8 text-peach-500 animate-spin mx-auto mb-3"
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm text-peach-600">
                동영상을 불러오는 중...
              </p>
            </div>
          </div>
        </Card>
      </section>
    );
  }

  if (error || !youtubeUrl) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="video-section-heading">
        <header className="sr-only">
          <h2 id="video-section-heading">가요이 추천 영상</h2>
        </header>
        <Card className="overflow-hidden cozy-shadow border-peach-100 bg-gradient-to-br from-white/80 to-cream-50/80">
          <div className="aspect-video bg-gradient-to-br from-peach-100 to-rose-100 flex items-center justify-center">
            <div className="text-center px-4">
              <div
                className="w-12 h-12 sm:w-16 sm:h-16 bg-white/50 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4"
                aria-hidden="true"
              >
                <div className="w-0 h-0 border-l-[5px] sm:border-l-[6px] border-l-peach-500 border-y-[3px] sm:border-y-4 border-y-transparent ml-1"></div>
              </div>
              <h3 className="text-base sm:text-lg font-medium text-peach-700 mb-2">
                가요이 최신 영상
              </h3>
              <p className="text-xs sm:text-sm text-peach-600">
                최신 가요이 콘텐츠가 여기에 표시됩니다
              </p>
            </div>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="mb-6 sm:mb-8" aria-labelledby="video-section-heading">
      <header className="sr-only">
        <h2 id="video-section-heading">가요이 추천 영상</h2>
      </header>
      <Card className="overflow-hidden cozy-shadow border-peach-100 bg-gradient-to-br from-white/80 to-cream-50/80">
        <YouTubeEmbed
          url={youtubeUrl}
          title="가요이 최신 영상"
          className="rounded-none"
        />
      </Card>
    </section>
  );
};

export default VideoSection;
