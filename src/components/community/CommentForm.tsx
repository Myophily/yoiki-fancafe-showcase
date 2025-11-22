'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface CommentFormProps {
  postId: number;
  parentId?: number;
  onSubmit: (content: string) => void;
  onCancel?: () => void;
  placeholder?: string;
  compact?: boolean;
}

export default function CommentForm({ 
  postId, 
  parentId, 
  onSubmit, 
  onCancel, 
  placeholder = "댓글을 작성해주세요...",
  compact = false 
}: CommentFormProps) {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit(content.trim());
      setContent(''); // Clear form on success
    } catch (error) {
      console.error('Failed to submit comment:', error);
      // Show user-friendly error message (you can add toast notification here)
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      <Textarea
        placeholder={placeholder}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        className={`border-peach-200 focus:border-peach-400 resize-none ${
          compact ? 'min-h-[60px]' : 'min-h-[80px]'
        }`}
        disabled={isSubmitting}
      />
      
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Ctrl+Enter로 빠른 작성
        </p>
        
        <div className="flex gap-2">
          {onCancel && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              취소
            </Button>
          )}
          
          <Button 
            size="sm"
            className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white"
            onClick={handleSubmit}
            disabled={!content.trim() || isSubmitting}
          >
            {isSubmitting ? '작성 중...' : (parentId ? '답글 작성' : '댓글 작성')}
          </Button>
        </div>
      </div>
    </div>
  );
}