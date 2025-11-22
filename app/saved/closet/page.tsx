'use client';

import React from 'react';
import Layout from '@/components/layout/Layout';
import ClosetCard from '@/components/closet/ClosetCard';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';

export default function SavedClosets() {
  const { isSignedIn, user } = useAuth();

  // Fetch saved closet items
  const { data: savedClosetsData, isLoading, error } = useQuery({
    queryKey: ['saved', 'closets', 'all', user?.id],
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
          <p className="text-muted-foreground mb-6">저장된 옷장을 보려면 먼저 로그인해주세요.</p>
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
        {/* Header */}
        <div className="flex items-center mb-6">
          <Button asChild variant="ghost" className="mr-4">
            <Link href="/saved">
              <ArrowLeft className="w-4 h-4 mr-2" />
              다시
            </Link>
          </Button>
          <h1 className="text-2xl font-bold text-foreground">저장된 옷장</h1>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span className="text-muted-foreground">저장된 옷장을 불러오는 중...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">저장된 옷장을 불러오는데 실패했습니다.</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              다시 시도
            </Button>
          </div>
        )}

        {/* Content */}
        {!isLoading && !error && (
          <>
            {/* Saved Closets Grid */}
            {savedClosets.length > 0 ? (
              <>
                <div className="mb-4 text-sm text-muted-foreground">
                  총 {savedClosets.length}개의 저장된 옷장 아이템
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {savedClosets.map((item) => (
                    <ClosetCard key={item.id} item={item} />
                  ))}
                </div>
              </>
            ) : (
              /* Empty State */
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  아직 저장된 옷장 아이템이 없어요
                </div>
                <Button asChild className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white">
                  <Link href="/closet">
                    옷장 둘러보기
                  </Link>
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}