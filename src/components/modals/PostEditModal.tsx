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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { RichTextEditor } from '@/components/common/RichTextEditor';

interface PostEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  initialData?: {
    title: string;
    content: string;
  };
  onSuccess?: () => void;
}

export default function PostEditModal({
  isOpen,
  onClose,
  postId,
  initialData,
  onSuccess,
}: PostEditModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPostData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/posts/${postId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch post data');
      }
      const data = await response.json();
      const post = data.data;
      
      setTitle(post.title || '');
      setContent(post.content || '');
    } catch (error) {
      console.error('Failed to fetch post data:', error);
      toast.error('게시글 정보를 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  // Load initial data when modal opens
  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title || '');
      setContent(initialData.content || '');
    } else if (isOpen && !initialData) {
      // Fetch post data if not provided
      fetchPostData();
    }
  }, [isOpen, initialData, fetchPostData]);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('제목과 내용을 모두 입력해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      const requestData = {
        title: title.trim(),
        content: content.trim(),
      };

      const response = await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.message || responseData.error || `HTTP ${response.status}`;
        console.error('📝 PostEditModal: API Error:', errorMessage);
        throw new Error(`Failed to update post: ${errorMessage}`);
      }

      toast.success('게시글이 수정되었습니다');
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('📝 PostEditModal: Update failed:', error);
      console.error('📝 PostEditModal: Error details:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다';
      toast.error(`게시글 수정에 실패했습니다: ${errorMessage}`);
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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-peach-500" />
            게시글 수정
          </DialogTitle>
          <DialogDescription>
            게시글의 내용을 수정할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">제목 *</Label>
              <Input
                id="title"
                placeholder="게시글 제목을 입력하세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-peach-200 focus:border-peach-400"
                disabled={isSubmitting}
                maxLength={200}
              />
              <p className="text-xs text-muted-foreground">
                {title.length}/200자
              </p>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="content">내용 *</Label>
              <div className="border border-peach-200 rounded-md">
                <RichTextEditor
                  content={content}
                  onChange={setContent}
                  placeholder="게시글 내용을 입력하세요..."
                  className={isSubmitting ? 'pointer-events-none opacity-50' : ''}
                />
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
              disabled={isSubmitting || isLoading || !title.trim() || !content.trim()}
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