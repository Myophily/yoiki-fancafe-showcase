'use client';

import { useState, useCallback } from 'react';
import { useCreatePost } from './api';
import { useAuth } from './useAuth';

interface DraftData {
  title: string;
  content: string;
  excerpt?: string;
  type?: 'post' | 'course';
}


export const useDraftStorage = () => {
  const { isSignedIn } = useAuth();
  const [draftData, setDraftData] = useState<DraftData>({
    title: '',
    content: '',
    type: 'post'
  });
  
  const createPostMutation = useCreatePost();

  // Update draft data
  const updateDraft = useCallback((updates: Partial<DraftData>) => {
    setDraftData(prev => ({ ...prev, ...updates }));
  }, []);

  // Clear draft from state
  const clearDraft = useCallback(() => {
    setDraftData({ title: '', content: '', type: 'post' });
  }, []);

  // Publish the post
  const publishPost = useCallback(async () => {
    if (!isSignedIn || !draftData.title.trim() || !draftData.content.trim()) {
      throw new Error('제목과 내용을 모두 입력해주세요.');
    }

    const publishPayload = {
      title: draftData.title,
      content: draftData.content,
      excerpt: draftData.excerpt,
      type: draftData.type || 'post' as const,
      status: 'published' as const
    };

    // Create new published post
    const result = await createPostMutation.mutateAsync(publishPayload);

    // Clear the draft after successful publish
    clearDraft();
    
    return result;
  }, [draftData, isSignedIn, createPostMutation, clearDraft]);

  return {
    draftData,
    updateDraft,
    publishPost,
    clearDraft,
    isCreating: createPostMutation.isPending,
    error: createPostMutation.error
  };
};