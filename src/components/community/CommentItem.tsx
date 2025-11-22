'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import { formatDetailTime } from '@/lib/time';
import { Comment } from '@/types';
import CommentForm from './CommentForm';
import { ContentActions } from '@/components/common/ContentActions';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import CommentEditModal from '@/components/modals/CommentEditModal';

import Link from 'next/link';

interface CommentItemProps {
  comment: Comment;
  postId: number;
  level?: number;
  onReplySubmit?: (parentId: number, content: string) => void;
}

export default function CommentItem({ 
  comment, 
  postId, 
  level = 0, 
  onReplySubmit 
}: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const isReply = level > 0;
  const { user, userRole } = useAuth();
  

  // Helper functions to handle author data (object or string)
  const getAuthorName = () => {
    if (typeof comment.author === 'string') {
      return comment.author;
    }
    return comment.author.displayName || comment.author.username || 'Anonymous';
  };

  const getAuthorInitial = () => {
    const name = getAuthorName();
    return name[0]?.toUpperCase() || 'A';
  };

  const getAuthorImage = () => {
    if (typeof comment.author === 'object' && comment.author.profileImage) {
      return comment.author.profileImage;
    }
    return null;
  };

  const handleReplySubmit = (content: string) => {
    if (onReplySubmit) {
      onReplySubmit(comment.id, content);
      setShowReplyForm(false);
    }
  };


  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/comments/${comment.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete comment');
      }

      toast.success('댓글이 삭제되었습니다');
      // The component will be updated by parent re-render
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to delete comment:', error);
      }
      toast.error('댓글 삭제에 실패했습니다');
    }
  };

  const getAuthorId = () => {
    // Always use authorId from the comment if available
    if (comment.authorId) {
      return comment.authorId;
    }
    // Fallback to author.id if author is an object
    if (typeof comment.author === 'object' && comment.author?.id) {
      return comment.author.id;
    }
    // If neither is available, return empty string
    return '';
  };

  return (
    <div className={`${isReply ? 'ml-4 sm:ml-6 md:ml-8 border-l-2 border-peach-100 pl-3 sm:pl-4' : ''}`}>
      <div className="flex gap-2 sm:gap-3">
        {/* Avatar */}
        <Link href={`/profile/${getAuthorId()}`} className="flex-shrink-0 group">
          {getAuthorImage() ? (
            <img
              src={getAuthorImage()!}
              alt={getAuthorName()}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-peach-200 to-rose-200 rounded-full flex items-center justify-center transition-transform group-hover:scale-105">
              <span className="text-peach-600 font-medium text-xs">
                {getAuthorInitial()}
              </span>
            </div>
          )}
        </Link>

        {/* Comment Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-2">
            {/* Mobile: Stacked layout */}
            <div className="sm:hidden">
              <div className="flex items-center justify-between mb-1">
                <Link href={`/profile/${getAuthorId()}`} className="group">
                  <span className="font-medium text-sm truncate group-hover:text-peach-600 transition-colors">{getAuthorName()}</span>
                </Link>
                <ContentActions
                  contentType="comment"
                  contentId={comment.id.toString()}
                  contentAuthorId={getAuthorId()}
                  currentUserId={user?.id}
                  currentUserRole={userRole}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  className="flex-shrink-0"
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {comment.createdAt ? formatDetailTime(comment.createdAt) : comment.timeAgo}
              </span>
            </div>
            
            {/* Desktop: Inline layout */}
            <div className="hidden sm:flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <Link href={`/profile/${getAuthorId()}`} className="group">
                  <span className="font-medium text-sm truncate group-hover:text-peach-600 transition-colors">{getAuthorName()}</span>
                </Link>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {comment.createdAt ? formatDetailTime(comment.createdAt) : comment.timeAgo}
                </span>
              </div>
              
              <ContentActions
                contentType="comment"
                contentId={comment.id.toString()}
                contentAuthorId={getAuthorId()}
                currentUserId={user?.id}
                currentUserRole={userRole}
                onEdit={handleEdit}
                onDelete={handleDelete}
                className="flex-shrink-0"
              />
            </div>
          </div>

          {/* Content */}
          <div className="text-sm text-foreground mb-3 whitespace-pre-wrap">
            {comment.content}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 sm:gap-4 text-xs">
            {!isReply && user && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 px-1 sm:px-2 text-muted-foreground hover:text-peach-600"
                onClick={() => setShowReplyForm(!showReplyForm)}
              >
                <MessageSquare className="w-3 h-3 mr-1" />
                답글
              </Button>
            )}
          </div>

          {/* Reply Form */}
          {showReplyForm && (
            <div className="mt-3">
              <CommentForm
                postId={postId}
                parentId={comment.id}
                onSubmit={handleReplySubmit}
                onCancel={() => setShowReplyForm(false)}
                placeholder={`${getAuthorName()}님에게 답글 작성...`}
                compact
              />
            </div>
          )}

          {/* Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 space-y-4">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  level={level + 1}
                  onReplySubmit={onReplySubmit}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <CommentEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        commentId={comment.id.toString()}
        initialContent={comment.content}
        onSuccess={() => {
          setIsEditModalOpen(false);
          // The parent component will handle refreshing comment data
          toast.success('댓글이 수정되었습니다');
        }}
      />
    </div>
  );
}