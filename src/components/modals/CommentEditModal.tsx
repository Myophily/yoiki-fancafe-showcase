'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Edit } from 'lucide-react';
import { toast } from 'sonner';

interface CommentEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  commentId: string;
  initialContent?: string;
  onSuccess?: () => void;
}

export default function CommentEditModal({
  isOpen,
  onClose,
  commentId,
  initialContent,
  onSuccess,
}: CommentEditModalProps) {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCommentData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Note: You might need to implement a GET endpoint for individual comments
      // For now, we'll assume the content is provided via initialContent
      setContent(initialContent || '');
    } catch (error) {
      console.error('Failed to fetch comment data:', error);
      toast.error('댓글 정보를 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  }, [initialContent]);

  // Load initial data when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialContent) {
        setContent(initialContent);
      } else {
        fetchCommentData();
      }
    }
  }, [isOpen, initialContent, fetchCommentData]);

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.error('댓글 내용을 입력해주세요');
      return;
    }

    if (content.trim().length > 1000) {
      toast.error('댓글은 1000자 이하로 작성해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: content.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update comment');
      }

      toast.success('댓글이 수정되었습니다');
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to update comment:', error);
      toast.error('댓글 수정에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-peach-500" />
            댓글 수정
          </DialogTitle>
          <DialogDescription>
            댓글의 내용을 수정할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="content">댓글 내용 *</Label>
              <Textarea
                id="content"
                placeholder="댓글 내용을 입력하세요..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[120px] border-peach-200 focus:border-peach-400 resize-none"
                disabled={isSubmitting}
                maxLength={1000}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>최대 1000자</span>
                <span className={content.length > 1000 ? 'text-red-500' : ''}>
                  {content.length}/1000자
                </span>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting || isLoading}
              className="border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              취소
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoading || !content.trim() || content.length > 1000}
              className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  수정 중...
                </>
              ) : (
                '수정하기'
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}