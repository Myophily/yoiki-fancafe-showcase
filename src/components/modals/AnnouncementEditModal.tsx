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
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';

interface AnnouncementEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  announcementId: string;
  initialData?: {
    title: string;
    content: string;
    isPinned?: boolean;
  };
  onSuccess?: () => void;
}

export default function AnnouncementEditModal({
  isOpen,
  onClose,
  announcementId,
  initialData,
  onSuccess,
}: AnnouncementEditModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAnnouncementData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/announcements/${announcementId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch announcement data');
      }
      const data = await response.json();
      const announcement = data.data;
      
      setTitle(announcement.title || '');
      setContent(announcement.content || '');
      setIsPinned(announcement.isPinned || false);
    } catch (error) {
      console.error('Failed to fetch announcement data:', error);
      toast.error('공지사항 정보를 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  }, [announcementId]);

  // Load initial data when modal opens
  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title || '');
      setContent(initialData.content || '');
      setIsPinned(initialData.isPinned || false);
    } else if (isOpen && !initialData) {
      // Fetch announcement data if not provided
      fetchAnnouncementData();
    }
  }, [isOpen, initialData, fetchAnnouncementData]);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('제목과 내용을 모두 입력해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/announcements/${announcementId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          isPinned: isPinned,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update announcement');
      }

      toast.success('공지사항이 수정되었습니다');
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to update announcement:', error);
      toast.error('공지사항 수정에 실패했습니다');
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
            공지사항 수정
          </DialogTitle>
          <DialogDescription>
            공지사항의 내용을 수정할 수 있습니다.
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
                placeholder="공지사항 제목을 입력하세요"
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
              <Textarea
                id="content"
                placeholder="공지사항 내용을 입력하세요..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="border-peach-200 focus:border-peach-400 min-h-[200px]"
                disabled={isSubmitting}
                maxLength={5000}
              />
              <p className="text-xs text-muted-foreground">
                {content.length}/5000자
              </p>
            </div>

            {/* Pinned Status */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isPinned"
                checked={isPinned}
                onCheckedChange={(checked) => setIsPinned(checked === true)}
                disabled={isSubmitting}
              />
              <Label htmlFor="isPinned" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                상단 고정
              </Label>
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