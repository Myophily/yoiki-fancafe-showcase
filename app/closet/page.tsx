"use client";

import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import SeasonFilter from "@/components/closet/SeasonFilter";
import ClosetCard from "@/components/closet/ClosetCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useInfiniteClosetItems } from "@/hooks/api";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function Closet() {
  const [selectedSeasons, setSelectedSeasons] = useState<string[]>([]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteClosetItems({
    limit: 12,
    seasons: selectedSeasons.length > 0 ? selectedSeasons : undefined,
  });

  const closetItems = data?.pages.flatMap((page) => page.data) || [];

  return (
    <Layout>
      <div className="animate-fade-in">
        <Breadcrumb 
          items={[
            { label: "가요이의 옷장" }
          ]} 
        />
        
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            가요이의 옷장
          </h1>
          <p className="text-muted-foreground">
            가요이의 패션 스타일을 둘러보세요
          </p>
        </header>

        <SeasonFilter
          selectedSeasons={selectedSeasons}
          onSeasonChange={setSelectedSeasons}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-peach-500" />
            <span className="ml-2 text-muted-foreground">
              옷장을 불러오는 중...
            </span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">
              옷장을 불러오는 중 오류가 발생했습니다.
            </p>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="border-peach-200 text-peach-600 hover:bg-peach-50"
            >
              다시 시도
            </Button>
          </div>
        )}

        {/* Closet Gallery */}
        <main role="main" aria-label="옷장 갤러리">
          {!isLoading && !error && (
            <>
              {closetItems.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">
                    {selectedSeasons.length > 0
                      ? `${selectedSeasons.join(", ")} 시즌의 옷이 없습니다.`
                      : "아직 옷장이 비어있습니다."}
                  </p>
                </div>
              ) : (
                <>
                  <div 
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
                    role="list"
                    aria-label="옷장 아이템 목록"
                  >
                    {closetItems.map((item) => (
                      <article key={item.id} role="listitem">
                        <ClosetCard item={item} />
                      </article>
                    ))}
                  </div>

                {/* Load More */}
                {hasNextPage && (
                  <div className="flex justify-center mt-8">
                    <Button
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                      variant="outline"
                      className="border-peach-200 text-peach-600 hover:bg-peach-50 rounded-full px-8"
                    >
                      {isFetchingNextPage ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          불러오는 중...
                        </>
                      ) : (
                        "더 보기"
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
        </main>
      </div>
    </Layout>
  );
}
