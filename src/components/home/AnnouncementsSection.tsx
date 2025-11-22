"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, ChevronUp, Loader2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecentAnnouncements, useMostRecentAnnouncement } from "@/hooks/api";
import { AnnouncementSkeleton } from "@/components/ui/skeletons";
import ErrorRetryButton from "@/components/common/ErrorRetryButton";
import Link from "next/link";

const AnnouncementsSection = () => {
  const [expandedAnnouncement, setExpandedAnnouncement] = useState<
    number | null
  >(null);

  const {
    data: announcementsData,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useMostRecentAnnouncement();
  const announcements = announcementsData?.data || [];

  const toggleAnnouncement = (id: number) => {
    setExpandedAnnouncement(expandedAnnouncement === id ? null : id);
  };

  // Loading state
  if (isLoading || isRefetching) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="announcements-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="announcements-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            공지사항
            {isRefetching && (
              <Loader2 className="w-4 h-4 animate-spin text-peach-500 ml-2" aria-hidden="true" />
            )}
          </h2>
        </header>
        <AnnouncementSkeleton count={1} />
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="announcements-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="announcements-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            공지사항
          </h2>
          <Link
            href="/announcements"
            className="flex items-center text-sm text-peach-500 hover:text-peach-600 transition-colors"
            aria-label="모든 공지사항 보기"
          >
            전체보기
            <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </Link>
        </header>
        <Card className="border-red-100 bg-red-50/50">
          <CardContent className="p-3 sm:p-4">
            <ErrorRetryButton
              error={error}
              onRetry={async () => {
                await refetch();
              }}
              isRetrying={isRefetching}
              showErrorMessage={true}
            />
          </CardContent>
        </Card>
      </section>
    );
  }

  // Empty state
  if (announcements.length === 0) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="announcements-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="announcements-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            공지사항
          </h2>
          <Link
            href="/announcements"
            className="flex items-center text-sm text-peach-500 hover:text-peach-600 transition-colors"
            aria-label="모든 공지사항 보기"
          >
            전체보기
            <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </Link>
        </header>
        <Card className="border-peach-100 bg-white/80">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-xs sm:text-sm text-muted-foreground">
              현재 공지사항이 없습니다.
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mb-6 sm:mb-8" aria-labelledby="announcements-heading">
      <header className="flex items-center justify-between mb-3 sm:mb-4">
        <h2 id="announcements-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
          <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
          공지사항
        </h2>
        <Link
          href="/announcements"
          className="flex items-center text-sm text-peach-500 hover:text-peach-600 transition-colors"
          aria-label="모든 공지사항 보기"
        >
          <Button
            variant="ghost"
            className="text-peach-500 hover:text-peach-600 text-xs sm:text-sm"
          >
            전체보기 <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" aria-hidden="true" />
          </Button>
        </Link>
      </header>
      <div className="space-y-2 sm:space-y-3" role="list" aria-label="공지사항 목록">
        {announcements.map((announcement) => (
          <article
            key={announcement.id}
            className="hover-lift cozy-shadow border-peach-100 bg-white/80 rounded-lg border"
            role="listitem"
          >
            <div className="p-3 sm:p-4">
              <div className="flex items-start justify-between">
                <Button
                  variant="ghost"
                  className="flex-1 justify-between p-0 h-auto text-left hover:bg-transparent"
                  onClick={() => toggleAnnouncement(announcement.id)}
                  aria-expanded={expandedAnnouncement === announcement.id}
                  aria-controls={`announcement-content-${announcement.id}`}
                >
                  <div className="flex-1">
                    <h3 className="text-sm sm:text-base font-medium text-foreground leading-tight">
                      {announcement.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      {announcement.updatedAt
                        ? new Date(announcement.updatedAt).toLocaleDateString(
                            "ko-KR"
                          )
                        : ""}
                    </p>
                  </div>
                  {expandedAnnouncement === announcement.id ? (
                    <ChevronUp className="w-4 h-4 text-peach-500 flex-shrink-0 ml-2" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-peach-500 flex-shrink-0 ml-2" aria-hidden="true" />
                  )}
                </Button>
              </div>
              {expandedAnnouncement === announcement.id && (
                <div 
                  id={`announcement-content-${announcement.id}`}
                  className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-peach-100 animate-fade-in"
                >
                  <div
                    className="text-xs sm:text-sm text-foreground leading-relaxed prose prose-sm max-w-none whitespace-pre-line"
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    {announcement.content || ""}
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AnnouncementsSection;
