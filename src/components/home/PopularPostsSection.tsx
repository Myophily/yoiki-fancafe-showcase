'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePopularPosts } from '@/hooks/api';
import { PostCardSkeleton } from '@/components/ui/skeletons';
import ErrorRetryButton from '@/components/common/ErrorRetryButton';
import PostCard from '@/components/community/PostCard';

const PopularPostsSection = () => {
  const { data: postsResponse, isLoading, error, refetch, isRefetching } = usePopularPosts(5);
  const popularPosts = postsResponse?.data || [];

  if (isLoading || isRefetching) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="popular-posts-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="popular-posts-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            인기 게시물
            {isRefetching && (
              <Loader2 className="w-4 h-4 animate-spin text-peach-500 ml-2" aria-hidden="true" />
            )}
          </h2>
        </header>
        <div className="space-y-3 sm:space-y-4">
          <PostCardSkeleton compact showImage={false} />
          <PostCardSkeleton compact showImage={false} />
          <PostCardSkeleton compact showImage={false} />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mb-6 sm:mb-8" aria-labelledby="popular-posts-heading">
        <header className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 id="popular-posts-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
            <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
            인기 게시물
          </h2>
        </header>
        <Card className="border-red-100 bg-red-50/50">
          <CardContent className="p-4 sm:p-6">
            <ErrorRetryButton
              error={error}
              onRetry={async () => { await refetch(); }}
              isRetrying={isRefetching}
              showErrorMessage={true}
            />
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mb-6 sm:mb-8" aria-labelledby="popular-posts-heading">
      <header className="flex items-center justify-between mb-3 sm:mb-4">
        <h2 id="popular-posts-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
          <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
          인기 게시물
        </h2>
        <Link href="/community" aria-label="모든 게시물 보기">
          <Button variant="ghost" className="text-peach-500 hover:text-peach-600 text-xs sm:text-sm">
            전체보기 <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" aria-hidden="true" />
          </Button>
        </Link>
      </header>

      <Card className="cozy-shadow border-peach-100 bg-white/80">
        <CardContent className="p-0" role="list" aria-label="인기 게시물 목록">
          {popularPosts.length > 0 ? (
            popularPosts.map((post, index) => (
              <article key={post.id} role="listitem">
                <PostCard
                  post={post}
                  index={index}
                  totalCount={popularPosts.length}
                  href={`/community/${post.id}`}
                />
              </article>
            ))
          ) : (
            <div className="p-6 sm:p-8 text-center text-muted-foreground">
              게시물이 없습니다.
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default PopularPostsSection;