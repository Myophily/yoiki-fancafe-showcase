'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, LogIn } from 'lucide-react';
import { Comment } from '@/types';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import { useAuth } from '@/hooks/useAuth';
import { SignInButton } from '@clerk/nextjs';

interface CommentsListProps {
  comments: Comment[];
  postId: number;
  hasMore?: boolean;
  isLoading?: boolean;
  onLoadMore?: () => void;
  onCommentSubmit?: (content: string, parentId?: number) => void;
}

export default function CommentsList({
  comments,
  postId,
  hasMore = false,
  isLoading = false,
  onLoadMore,
  onCommentSubmit
}: CommentsListProps) {
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const { isSignedIn } = useAuth();

  const handleCommentSubmit = async (content: string) => {
    if (!onCommentSubmit) return;
    
    setIsSubmittingComment(true);
    try {
      await onCommentSubmit(content);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to submit comment:', error);
      }
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleReplySubmit = async (parentId: number, content: string) => {
    if (!onCommentSubmit) return;
    
    try {
      await onCommentSubmit(content, parentId);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to submit reply:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Comment Form */}
      {onCommentSubmit && (
        <div className="pb-6 border-b border-peach-100">
          {isSignedIn ? (
            <CommentForm
              postId={postId}
              onSubmit={handleCommentSubmit}
              placeholder="댓글을 작성해주세요..."
            />
          ) : (
            <div className="text-center py-6 bg-cream-50/50 rounded-lg border border-peach-100">
              <LogIn className="w-8 h-8 text-peach-500 mx-auto mb-3" />
              <h4 className="font-medium text-gray-900 mb-2">댓글을 작성하려면 로그인하세요</h4>
              <p className="text-sm text-muted-foreground mb-4">
                로그인하여 다른 사용자들과 소통해보세요!
              </p>
              <SignInButton mode="modal">
                <Button className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white">
                  <LogIn className="w-4 h-4 mr-2" />
                  로그인
                </Button>
              </SignInButton>
            </div>
          )}
        </div>
      )}

      {/* Comments List */}
      {comments.length > 0 ? (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              onReplySubmit={handleReplySubmit}
            />
          ))}

          {/* Load More Button */}
          {hasMore && onLoadMore && (
            <div className="flex justify-center pt-4">
              <Button 
                variant="outline"
                onClick={onLoadMore}
                disabled={isLoading}
                className="border-peach-200 text-peach-600 hover:bg-peach-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    댓글 불러오는 중...
                  </>
                ) : (
                  '댓글 더보기'
                )}
              </Button>
            </div>
          )}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            아직 댓글이 없습니다. 첫 번째 댓글을 작성해보세요!
          </p>
        </div>
      )}
    </div>
  );
}