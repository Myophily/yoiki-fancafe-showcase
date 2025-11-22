"use client";

import React, { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSearch } from "@/hooks/api";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  User,
  Calendar,
  FileText,
  Shirt,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import PostCard from "@/components/community/PostCard";
import ClosetCard from "@/components/closet/ClosetCard";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const query = searchParams.get("q") || "";
  const type =
    (searchParams.get("type") as "posts" | "closet" | "users" | "all") || "all";
  const category = searchParams.get("category") || "";
  const season = searchParams.get("season") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 20;
  const offset = (page - 1) * limit;

  const {
    data: searchResults,
    isLoading,
    error,
  } = useSearch({
    q: query,
    type,
    category: category || undefined,
    season: season || undefined,
    limit,
    offset,
  });

  const handleSearch = (newQuery: string) => {
    const params = new URLSearchParams();
    if (newQuery) params.set("q", newQuery);
    if (type !== "all") params.set("type", type);
    if (category) params.set("category", category);
    if (season) params.set("season", season);
    router.push(`/search?${params.toString()}`);
  };

  const handleTypeFilter = (newType: string) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (newType !== "all") params.set("type", newType);
    if (category) params.set("category", category);
    if (season) params.set("season", season);
    router.push(`/search?${params.toString()}`);
  };

  const renderPostResult = (post: any, index: number, totalCount: number) => (
    <PostCard
      key={`post-${post.id}`}
      post={{
        id: post.id,
        title: post.title,
        images: post.images,
        author: post.author,
        createdAt: post.createdAt,
        viewCount: post.viewCount,
        likeCount: post.likeCount,
        commentCount: post.commentCount,
      }}
      index={index}
      totalCount={totalCount}
      href={`/community/${post.id}`}
    />
  );

  const renderClosetResult = (item: any) => {
    // Parse images to ensure it's an array
    let parsedImages: string[] = [];
    try {
      if (typeof item.images === 'string' && item.images.trim()) {
        // If it's a JSON string, parse it
        parsedImages = JSON.parse(item.images);
      } else if (Array.isArray(item.images)) {
        // If it's already an array, use it directly
        parsedImages = item.images;
      }
    } catch (error) {
      console.warn('Error parsing images field for closet item:', item.id, error);
      parsedImages = [];
    }
    
    // Parse tags to ensure it's an array
    let parsedTags: string[] = [];
    try {
      if (typeof item.tags === 'string' && item.tags.trim()) {
        // Try parsing as JSON first, fallback to comma-split
        try {
          parsedTags = JSON.parse(item.tags);
        } catch {
          parsedTags = item.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean);
        }
      } else if (Array.isArray(item.tags)) {
        parsedTags = item.tags;
      }
    } catch (error) {
      console.warn('Error parsing tags field for closet item:', item.id, error);
      parsedTags = [];
    }
    
    return (
      <div key={`closet-${item.id}`} className="w-full">
        <ClosetCard
          item={{
            id: item.id,
            title: item.title,
            image: parsedImages[0] || '',
            images: parsedImages,
            description: item.description,
            tags: parsedTags,
            likes: item.likeCount || 0,
            season: item.season,
            createdAt: item.createdAt,
          }}
        />
      </div>
    );
  };

  const renderUserResult = (user: any) => (
    <Link key={`user-${user.id}`} href={`/profile/${user.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-peach-400 to-rose-400 flex items-center justify-center flex-shrink-0">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.displayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 hover:text-peach-600">
                {user.displayName || user.username}
              </h3>
              {user.bio && (
                <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                  {user.bio}
                </p>
              )}
              <div className="flex items-center mt-2 text-xs text-gray-500">
                <Calendar className="w-3 h-3 mr-1" />
                <span>
                  가입일:{" "}
                  {formatDistanceToNow(new Date(user.createdAt), {
                    addSuffix: true,
                    locale: ko,
                  })}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  const renderResults = () => {
    if (!searchResults?.data) return null;

    const { posts: searchPosts, closetItems: searchClosetItems, users: searchUsers } = searchResults.data;
    const allResults = [
      ...searchPosts.map((post: any) => ({ type: "post", data: post })),
      ...searchClosetItems.map((item: any) => ({ type: "closet", data: item })),
      ...searchUsers.map((user: any) => ({ type: "user", data: user })),
    ];

    if (allResults.length === 0) {
      return (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            검색 결과가 없습니다
          </h3>
          <p className="text-gray-600">다른 키워드로 검색해보세요.</p>
        </div>
      );
    }

    // Separate results by type for different layouts
    const postResults = allResults.filter(r => r.type === 'post');
    const closetResults = allResults.filter(r => r.type === 'closet');
    const userResults = allResults.filter(r => r.type === 'user');

    return (
      <div className="space-y-6">
        {/* Posts Section */}
        {postResults.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-peach-500" />
              게시물 ({postResults.length})
            </h3>
            <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
              {postResults.map((result, index) => 
                renderPostResult(result.data, index, postResults.length)
              )}
            </div>
          </div>
        )}

        {/* Closet Items Section */}
        {closetResults.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Shirt className="w-5 h-5 mr-2 text-rose-500" />
              옷장 ({closetResults.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {closetResults.map((result) => 
                renderClosetResult(result.data)
              )}
            </div>
          </div>
        )}

        {/* Users Section */}
        {userResults.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-gray-500" />
              사용자 ({userResults.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {userResults.map((result) => 
                renderUserResult(result.data)
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const totalResults = searchResults?.data
    ? (searchResults.data.posts?.length || 0) +
      (searchResults.data.closetItems?.length || 0) +
      (searchResults.data.users?.length || 0)
    : 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Search Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="검색어를 입력하세요..."
                  defaultValue={query}
                  className="pl-10 h-12 text-base"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const target = e.target as HTMLInputElement;
                      handleSearch(target.value);
                    }
                  }}
                />
              </div>
            </div>
            <Button
              onClick={() => {
                const input = document.querySelector(
                  "input"
                ) as HTMLInputElement;
                if (input) handleSearch(input.value);
              }}
              className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 h-12 px-8"
            >
              검색
            </Button>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              { key: "all", label: "전체" },
              { key: "posts", label: "게시물" },
              { key: "closet", label: "옷장" },
              { key: "users", label: "사용자" },
            ].map((filter) => (
              <Button
                key={filter.key}
                variant={type === filter.key ? "default" : "outline"}
                size="sm"
                onClick={() => handleTypeFilter(filter.key)}
                className={
                  type === filter.key ? "bg-peach-500 hover:bg-peach-600" : ""
                }
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Search Results */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {query && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                &quot;{query}&quot; 검색 결과
              </h2>
              {searchResults && (
                <p className="text-gray-600">
                  총 {totalResults}개의 결과를 찾았습니다.
                </p>
              )}
            </div>
          )}

          {!query ? (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                검색어를 입력해주세요
              </h3>
              <p className="text-gray-600">
                게시물, 옷장, 사용자를 검색할 수 있습니다.
              </p>
            </div>
          ) : isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-peach-500 mx-auto mb-4"></div>
              <p className="text-gray-600">검색 중...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600">검색 중 오류가 발생했습니다.</p>
            </div>
          ) : (
            renderResults()
          )}
        </div>

        {/* Pagination */}
        {searchResults?.pagination &&
          searchResults.pagination.totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <div className="flex space-x-2">
                {searchResults.pagination.hasPrev && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      const params = new URLSearchParams();
                      if (query) params.set("q", query);
                      if (type !== "all") params.set("type", type);
                      if (category) params.set("category", category);
                      if (season) params.set("season", season);
                      params.set("page", (page - 1).toString());
                      router.push(`/search?${params.toString()}`);
                    }}
                  >
                    이전
                  </Button>
                )}

                <div className="flex items-center px-3 py-1 bg-gray-100 rounded">
                  {searchResults.pagination.page} /{" "}
                  {searchResults.pagination.totalPages}
                </div>

                {searchResults.pagination.hasNext && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      const params = new URLSearchParams();
                      if (query) params.set("q", query);
                      if (type !== "all") params.set("type", type);
                      if (category) params.set("category", category);
                      if (season) params.set("season", season);
                      params.set("page", (page + 1).toString());
                      router.push(`/search?${params.toString()}`);
                    }}
                  >
                    다음
                  </Button>
                )}
              </div>
            </div>
          )}
      </div>
    </Layout>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <Layout>
          <div className="container mx-auto px-4 py-6 max-w-4xl">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-peach-500 mx-auto mb-4"></div>
              <p className="text-gray-600">검색 페이지를 불러오는 중...</p>
            </div>
          </div>
        </Layout>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
