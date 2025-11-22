"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Loader2 } from "lucide-react";
import ClosetCard from "@/components/closet/ClosetCard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRecentClosetItems } from "@/hooks/api";
import { ClosetCardSkeleton } from "@/components/ui/skeletons";
import ErrorRetryButton from "@/components/common/ErrorRetryButton";

const ClosetSection = () => {
  const {
    data: closetResponse,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useRecentClosetItems(8);
  const closetItems = closetResponse?.data || [];

  // Loading state
  if (isLoading || isRefetching) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="closet-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="closet-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            가요이의 옷장
            {isRefetching && (
              <Loader2 className="w-4 h-4 animate-spin text-peach-500 ml-2" aria-hidden="true" />
            )}
          </h2>
        </header>
        {/* Mobile skeleton */}
        <div className="flex space-x-3 overflow-x-auto pb-4 sm:hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex-shrink-0 w-40">
              <ClosetCardSkeleton variant="grid" />
            </div>
          ))}
        </div>
        {/* Desktop skeleton */}
        <div className="hidden sm:flex space-x-4 overflow-x-auto pb-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex-shrink-0 w-48">
              <ClosetCardSkeleton variant="grid" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="closet-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="closet-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            가요이의 옷장
          </h2>
        </header>
        <Card className="border-red-100 bg-red-50/50">
          <CardContent className="p-4 sm:p-6">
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

  return (
    <section className="mb-6 sm:mb-8" aria-labelledby="closet-heading">
      <header className="flex items-center justify-between mb-3 sm:mb-4">
        <h2 id="closet-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
          <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
          가요이의 옷장
        </h2>
        <Link href="/closet" aria-label="모든 옷장 아이템 보기">
          <Button
            variant="ghost"
            className="text-peach-500 hover:text-peach-600 text-xs sm:text-sm"
          >
            전체보기 <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" aria-hidden="true" />
          </Button>
        </Link>
      </header>

      {/* Mobile: Horizontal scroll */}
      <div 
        className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide sm:hidden" 
        role="list" 
        aria-label="가요이의 옷장 아이템 목록 (모바일)"
      >
        {closetItems.length > 0 ? (
          closetItems.slice(0, 6).map((item) => (
            <div key={item.id} className="flex-shrink-0 w-40" role="listitem">
              <ClosetCard item={item} />
            </div>
          ))
        ) : (
          <div className="w-full text-center py-8">
            <p className="text-muted-foreground text-sm">
              아직 옷장 아이템이 없습니다.
            </p>
          </div>
        )}
      </div>

      {/* Desktop: Horizontal scroll */}
      <div 
        className="hidden sm:flex space-x-4 overflow-x-auto pb-4 scrollbar-hide" 
        role="list" 
        aria-label="가요이의 옷장 아이템 목록"
      >
        {closetItems.length > 0 ? (
          closetItems.map((item) => (
            <div key={item.id} className="flex-shrink-0 w-48" role="listitem">
              <ClosetCard item={item} />
            </div>
          ))
        ) : (
          <div className="w-full text-center py-8">
            <p className="text-muted-foreground text-sm">
              아직 옷장 아이템이 없습니다.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ClosetSection;
