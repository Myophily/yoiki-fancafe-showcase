'use client';

import React from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import PostCard from '@/components/community/PostCard';
import ClosetCard from '@/components/closet/ClosetCard';

export default function Saved() {
  const { isSignedIn, user } = useAuth();

  // Fetch saved posts
  const { data: savedPostsData, isLoading: postsLoading, error: postsError } = useQuery({
    queryKey: ['saved', 'posts', user?.id],
    queryFn: async () => {
      const response = await fetch('/api/saved');
      if (!response.ok) {
        throw new Error('Failed to fetch saved items');
      }
      const data = await response.json();
      return data.success ? data.data.posts || [] : [];
    },
    enabled: isSignedIn && !!user?.id,
  });

  // Fetch saved closet items
  const { data: savedClosetsData, isLoading: closetsLoading, error: closetsError } = useQuery({
    queryKey: ['saved', 'closets', user?.id],
    queryFn: async () => {
      const response = await fetch('/api/saved');
      if (!response.ok) {
        throw new Error('Failed to fetch saved items');
      }
      const data = await response.json();
      return data.success ? data.data.closetItems || [] : [];
    },
    enabled: isSignedIn && !!user?.id,
  });

  const savedPosts = savedPostsData || [];
  // Transform data to match ClosetItem interface  
  const savedClosets = (savedClosetsData || []).map(item => ({
    ...item,
    images: item.images ? JSON.parse(item.images) : [],
    image: item.images ? JSON.parse(item.images)[0] : undefined,
    likes: item.likeCount || 0,
    tags: item.tags ? JSON.parse(item.tags) : [],
  }));

  if (!isSignedIn) {
    return (
      <Layout>
        <div className="animate-fade-in text-center py-12">
          <h1 className="text-2xl font-bold text-foreground mb-4">로그인이 필요합니다</h1>
          <p className="text-muted-foreground mb-6">저장된 게시물을 보려면 먼저 로그인해주세요.</p>
          <Button asChild className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white">
            <Link href="/sign-in">로그인</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground mb-6">저장된 게시물</h1>

        {/* Loading States */}
        {(postsLoading || closetsLoading) && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span className="text-muted-foreground">저장된 게시물을 불러오는 중...</span>
          </div>
        )}

        {/* Error States */}
        {(postsError || closetsError) && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">저장된 게시물을 불러오는데 실패했습니다.</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              다시 시도
            </Button>
          </div>
        )}

        {/* Content */}
        {!postsLoading && !closetsLoading && !postsError && !closetsError && (
          <>
            {/* Saved Closets Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">옷장 ({savedClosets.length})</h2>
                {savedClosets.length > 0 && (
                  <Button asChild variant="ghost" className="text-peach-600 hover:text-peach-700">
                    <Link href="/saved/closet">
                      전체보기
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Link>
                  </Button>
                )}
              </div>
              
              {savedClosets.length > 0 ? (
                <>
                  {/* Mobile: Horizontal scroll */}
                  <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide sm:hidden">
                    {savedClosets.slice(0, 10).map((item) => (
                      <div key={item.id} className="flex-shrink-0 w-40">
                        <ClosetCard item={item} />
                      </div>
                    ))}
                  </div>

                  {/* Desktop: Horizontal scroll */}
                  <div className="hidden sm:flex space-x-4 overflow-x-auto pb-4 scrollbar-hide">
                    {savedClosets.slice(0, 10).map((item) => (
                      <div key={item.id} className="flex-shrink-0 w-48">
                        <ClosetCard item={item} />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="mb-4">아직 저장된 옷장 아이템이 없어요</p>
                  <Button asChild variant="outline">
                    <Link href="/closet">옷장 둘러보기</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Saved Posts Section */}
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4">게시물 ({savedPosts.length})</h2>
              
              {savedPosts.length > 0 ? (
                <Card className="cozy-shadow border-peach-100 bg-white/80">
                  <CardContent className="p-0">
                    {savedPosts.slice(0, 10).map((post, index) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        index={index}
                        totalCount={savedPosts.slice(0, 10).length}
                        href={`/community/${post.id}`}
                      />
                    ))}
                  
                  {savedPosts.length > 10 && (
                    <div className="text-center py-4">
                      <Button asChild variant="outline">
                        <Link href="/saved/posts">더 많은 저장된 게시물 보기</Link>
                      </Button>
                    </div>
                  )}
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="mb-4">아직 저장된 게시물이 없어요</p>
                  <Button asChild variant="outline">
                    <Link href="/community">게시물 둘러보기</Link>
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}