"use client";

import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SquarePen, Loader2 } from "lucide-react";
import Link from "next/link";
import { usePosts } from "@/hooks/api";
import PostCard from "@/components/community/PostCard";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function Community() {
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 20;

  const {
    data: postsData,
    isLoading,
    error,
  } = usePosts({
    limit: postsPerPage,
    offset: (currentPage - 1) * postsPerPage,
  });

  const posts = postsData?.data || [];
  const pagination = postsData?.pagination;

  return (
    <Layout>
      <div className="animate-fade-in">
        <Breadcrumb 
          items={[
            { label: "자유게시판" }
          ]} 
        />
        
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1 sm:mb-2">
              자유게시판
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              자유로운 소통 공간
            </p>
          </div>
          <Button
            asChild
            className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white rounded-full w-full sm:w-auto"
          >
            <Link href="/write">
              <SquarePen className="w-4 h-4 mr-1" aria-hidden="true" />글 쓰기
            </Link>
          </Button>
        </header>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-peach-500" />
            <span className="ml-2 text-muted-foreground">
              게시글을 불러오는 중...
            </span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">
              게시글을 불러오는 중 오류가 발생했습니다.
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

        {/* Posts List */}
        {!isLoading && !error && (
          <>
            {posts.length > 0 ? (
              <Card className="cozy-shadow border-peach-100 bg-white/80">
                <CardContent className="p-0" role="list" aria-label="게시물 목록">
                  {posts.map((post, index) => (
                    <article key={post.id} role="listitem">
                      <PostCard
                        post={post}
                        index={index}
                        totalCount={posts.length}
                        href={`/community/${post.id}`}
                      />
                    </article>
                  ))}
                </CardContent>
              </Card>
            ) : (
              /* Empty State */
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  아직 게시글이 없습니다.
                </p>
                <Button
                  asChild
                  className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white rounded-full"
                >
                  <Link href="/write">
                    <SquarePen className="w-4 h-4 mr-1" />첫 번째 글 쓰기
                  </Link>
                </Button>
              </div>
            )}

            {/* Pagination */}
            {pagination && posts.length > 0 && (
              <div className="flex justify-center mt-6 sm:mt-8">
                <div className="flex items-center space-x-1 sm:space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-peach-200 text-peach-600 hover:bg-peach-50 px-2 sm:px-4"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={currentPage === 1}
                  >
                    <span className="hidden sm:inline">이전</span>
                    <span className="sm:hidden">‹</span>
                  </Button>

                  {/* Page Numbers */}
                  <div className="flex space-x-1">
                    {/* Mobile: Show max 3 pages */}
                    <div className="flex space-x-1 sm:hidden">
                      {Array.from(
                        {
                          length: Math.min(
                            3,
                            Math.ceil(pagination.total / postsPerPage)
                          ),
                        },
                        (_, i) => {
                          const totalPages = Math.ceil(
                            pagination.total / postsPerPage
                          );
                          let startPage = Math.max(1, currentPage - 1);
                          const endPage = Math.min(totalPages, startPage + 2);

                          if (endPage - startPage + 1 < 3) {
                            startPage = Math.max(1, endPage - 2);
                          }

                          const pageNum = startPage + i;
                          if (pageNum > endPage || pageNum < 1) return null;

                          return (
                            <Button
                              key={pageNum}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className={
                                pageNum === currentPage
                                  ? "bg-peach-400 hover:bg-peach-500 text-white min-w-8"
                                  : "border-peach-200 text-peach-600 hover:bg-peach-50 min-w-8"
                              }
                              variant={
                                pageNum === currentPage ? "default" : "outline"
                              }
                            >
                              {pageNum}
                            </Button>
                          );
                        }
                      )}
                    </div>

                    {/* Desktop: Show max 5 pages */}
                    <div className="hidden sm:flex space-x-1">
                      {Array.from(
                        {
                          length: Math.min(
                            5,
                            Math.ceil(pagination.total / postsPerPage)
                          ),
                        },
                        (_, i) => {
                          const totalPages = Math.ceil(
                            pagination.total / postsPerPage
                          );
                          let startPage = Math.max(1, currentPage - 2);
                          const endPage = Math.min(totalPages, startPage + 4);

                          if (endPage - startPage + 1 < 5) {
                            startPage = Math.max(1, endPage - 4);
                          }

                          const pageNum = startPage + i;
                          if (pageNum > endPage || pageNum < 1) return null;

                          return (
                            <Button
                              key={pageNum}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className={
                                pageNum === currentPage
                                  ? "bg-peach-400 hover:bg-peach-500 text-white min-w-10"
                                  : "border-peach-200 text-peach-600 hover:bg-peach-50 min-w-10"
                              }
                              variant={
                                pageNum === currentPage ? "default" : "outline"
                              }
                            >
                              {pageNum}
                            </Button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="border-peach-200 text-peach-600 hover:bg-peach-50 px-2 sm:px-4"
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    disabled={!pagination.hasNext}
                  >
                    <span className="hidden sm:inline">다음</span>
                    <span className="sm:hidden">›</span>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
