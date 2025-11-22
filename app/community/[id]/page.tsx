"use client";

import React, { useState, use } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  Eye,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { InteractionButtons } from "@/components/common/InteractionButtons";
import { ContentActions } from "@/components/common/ContentActions";
import CommentsList from "@/components/community/CommentsList";
import { usePostViewTracking } from "@/hooks/useViewTracking";
import { formatDetailTime } from "@/lib/time";
import { sanitizeHtml } from "@/lib/sanitize";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Post as PostType } from "@/types";
import { useInfiniteComments, useCreateComment, queryKeys } from "@/hooks/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import PostEditModal from "@/components/modals/PostEditModal";
import Breadcrumb from "@/components/common/Breadcrumb";

async function fetchPost(id: string): Promise<PostType> {
  const response = await fetch(`/api/posts/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch post");
  }
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.message || "Failed to fetch post");
  }
  return data.data;
}

export default function Post({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, userRole } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch post data from API
  const {
    data: post,
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.posts.detail(parseInt(id)),
    queryFn: () => fetchPost(id),
    enabled: !!id,
  });

  // Track view automatically when component mounts
  usePostViewTracking(id);

  // Fetch comments data with infinite loading
  const {
    data: commentsData,
    isLoading: commentsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteComments({
    postId: id,
    limit: 20,
  });

  // Comment submission mutation
  const createCommentMutation = useCreateComment();

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete post');
      }

      toast.success('게시글이 삭제되었습니다');
      router.push('/community');
    } catch (error) {
      console.error('Failed to delete post:', error);
      toast.error('게시글 삭제에 실패했습니다');
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-fade-in max-w-4xl mx-auto flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>게시글을 불러오는 중...</span>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !post) {
    return (
      <Layout>
        <div className="animate-fade-in max-w-4xl mx-auto">
          <Button
            variant="ghost"
            className="mb-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            목록으로
          </Button>
          <Card className="cozy-shadow border-peach-100 bg-white/80">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-bold mb-2">
                게시글을 찾을 수 없습니다
              </h2>
              <p className="text-muted-foreground mb-4">
                {error instanceof Error
                  ? error.message
                  : "게시글이 삭제되었거나 존재하지 않습니다."}
              </p>
              <Button onClick={() => router.push("/community")}>
                자유게시판으로 돌아가기
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-fade-in max-w-4xl mx-auto">
        <Breadcrumb 
          items={[
            { label: "자유게시판", href: "/community" },
            { label: post?.title || "게시글" }
          ]} 
        />

        {/* Back Button */}
        <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
          목록으로
        </Button>

        {/* Post Article */}
        <article>
          <Card className="cozy-shadow border-peach-100 bg-white/80 mb-6">
            <CardContent className="p-6">
            {/* Category and Actions */}
            <div className="flex items-center justify-between mb-4">
              <span className="inline-block bg-peach-100 text-peach-700 text-xs px-3 py-1 rounded-full">
                {post.category}
              </span>
              <div className="flex items-center gap-2">
                <ContentActions
                  contentType="post"
                  contentId={post.id.toString()}
                  contentAuthorId={post.authorId || post.author?.id || ''}
                  currentUserId={user?.id}
                  currentUserRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            </div>

            {/* Post Header */}
            <header>
              <h1 className="text-2xl font-bold text-foreground mb-4">
                {post.title}
              </h1>

              {/* Author Info */}
              <div className="flex items-center justify-between mb-6">
                <Link
                  href={`/profile/${post.author?.id}`}
                  className="flex items-center space-x-3 group"
                  aria-label={`${post.author?.displayName || post.author?.username || "작성자"} 프로필 보기`}
                >
                  {post.author?.profileImage ? (
                    <img
                      src={post.author.profileImage}
                      alt={`${post.author.displayName || post.author.username || "작성자"} 프로필 이미지`}
                      className="w-10 h-10 rounded-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-peach-200 to-rose-200 rounded-full flex items-center justify-center transition-transform group-hover:scale-105">
                      <span className="text-peach-600 font-medium text-sm" aria-hidden="true">
                        {(post.author?.displayName ||
                          post.author?.username ||
                          "A")[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <div className="font-medium text-sm group-hover:text-peach-600 transition-colors">
                      {post.author?.displayName ||
                        post.author?.username ||
                        "Anonymous"}
                    </div>
                    <time className="text-xs text-muted-foreground" dateTime={post.createdAt ? new Date(post.createdAt).toISOString() : undefined}>
                      {post.createdAt
                        ? formatDetailTime(post.createdAt)
                        : post.timeAgo || "시간 정보 없음"}
                    </time>
                  </div>
                </Link>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center" title="조회수">
                    <Eye className="w-4 h-4 mr-1" aria-hidden="true" />
                    <span aria-label={`조회수 ${post.views || post.viewCount || 0}회`}>
                      {post.views || post.viewCount || 0}
                    </span>
                  </div>
                </div>
              </div>
            </header>

            {/* Post Content */}
            <main
              className="text-foreground mb-6 leading-relaxed prose prose-sm max-w-none [&>*]:!text-foreground [&_img]:max-w-full [&_img]:rounded-lg [&_img]:mx-auto"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
            />

            {/* Action Buttons */}
            <footer className="flex items-center justify-between pt-4 border-t border-peach-100">
              <div className="flex items-center space-x-4">
                <InteractionButtons
                  type="post"
                  id={post.id}
                  currentLikes={post.likes || post.likeCount || 0}
                  size="md"
                />
              </div>
            </footer>
          </CardContent>
        </Card>
        </article>

        {/* Comments Section */}
        <section aria-labelledby="comments-heading">
          <Card className="cozy-shadow border-peach-100 bg-white/80">
            <CardContent className="p-6">
              <header className="mb-4">
                <h2 id="comments-heading" className="text-lg font-semibold flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" aria-hidden="true" />
                  댓글 ({commentsData?.pages?.[0]?.pagination?.total || post.commentCount || 0})
                </h2>
              </header>
              <CommentsList
              comments={commentsData?.pages?.flatMap(page => page.data) || []}
              postId={post.id}
              hasMore={hasNextPage || false}
              isLoading={commentsLoading || isFetchingNextPage}
              onLoadMore={hasNextPage ? fetchNextPage : undefined}
              onCommentSubmit={async (content, parentId) => {
                try {
                  await createCommentMutation.mutateAsync({
                    content,
                    postId: id,
                    parentCommentId: parentId?.toString(),
                  });
                  // Comments will be automatically refetched due to query invalidation
                } catch (error) {
                  console.error("Failed to submit comment:", error);
                  throw error; // Re-throw to let CommentsList handle the error
                }
              }}
            />
          </CardContent>
        </Card>
        </section>

        {/* Edit Modal */}
        {post && (
          <PostEditModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            postId={id}
            initialData={{
              title: post.title,
              content: post.content,
            }}
            onSuccess={() => {
              setIsEditModalOpen(false);
              // Invalidate and refetch post data
              queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(parseInt(id)) });
              // Also invalidate posts list to update any cached data
              queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
            }}
          />
        )}
      </div>
    </Layout>
  );
}
