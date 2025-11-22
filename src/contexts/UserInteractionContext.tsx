'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface UserInteractionState {
  likedPosts: Set<string>;
  likedClosetItems: Set<string>;
  savedPosts: Set<string>;
  savedClosetItems: Set<string>;
  viewedPosts: Set<string>;
}

interface UserInteractionContextType extends UserInteractionState {
  // Like functions
  togglePostLike: (postId: number | string) => Promise<boolean>;
  toggleClosetItemLike: (itemId: number | string) => Promise<boolean>;
  isPostLiked: (postId: number | string) => boolean;
  isClosetItemLiked: (itemId: number | string) => boolean;
  
  // Save functions
  togglePostSave: (postId: number | string) => Promise<boolean>;
  toggleClosetItemSave: (itemId: number | string) => Promise<boolean>;
  isPostSaved: (postId: number | string) => boolean;
  isClosetItemSaved: (itemId: number | string) => boolean;
  
  // View functions
  markPostAsViewed: (postId: number | string) => void;
  isPostViewed: (postId: number | string) => boolean;
  
  // State management
  isLoading: boolean;
  refreshUserInteractions: () => Promise<void>;
}

const UserInteractionContext = createContext<UserInteractionContextType | undefined>(undefined);

export function UserInteractionProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  
  const [state, setState] = useState<UserInteractionState>({
    likedPosts: new Set(),
    likedClosetItems: new Set(),
    savedPosts: new Set(),
    savedClosetItems: new Set(),
    viewedPosts: new Set(),
  });

  // Fallback to localStorage when API is unavailable
  const loadUserInteractionsFromStorage = useCallback(() => {
    if (!user?.id) return;
    
    try {
      const stored = localStorage.getItem(`user_interactions_${user.id}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        setState({
          likedPosts: new Set(parsed.likedPosts || []),
          likedClosetItems: new Set(parsed.likedClosetItems || []),
          savedPosts: new Set(parsed.savedPosts || []),
          savedClosetItems: new Set(parsed.savedClosetItems || []),
          viewedPosts: new Set(parsed.viewedPosts || []),
        });
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading user interactions from storage:', error);
      }
    }
  }, [user?.id]);

  // Load user interactions from API
  const loadUserInteractions = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await fetch('/api/users/interactions');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const { likes, saves } = data.data;
          setState({
            likedPosts: new Set(likes.posts || []),
            likedClosetItems: new Set(likes.closetItems || []),
            savedPosts: new Set(saves.posts || []),
            savedClosetItems: new Set(saves.closetItems || []),
            viewedPosts: new Set(), // Views are session-based for now
          });
        }
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading user interactions:', error);
      }
      // Fallback to localStorage for offline support
      loadUserInteractionsFromStorage();
    }
  }, [user?.id, loadUserInteractionsFromStorage]);

  // Save user interactions to localStorage (for offline support)
  const saveUserInteractionsToStorage = useCallback(() => {
    if (!user?.id) return;
    
    try {
      const toSave = {
        likedPosts: Array.from(state.likedPosts),
        likedClosetItems: Array.from(state.likedClosetItems),
        savedPosts: Array.from(state.savedPosts),
        savedClosetItems: Array.from(state.savedClosetItems),
        viewedPosts: Array.from(state.viewedPosts),
      };
      localStorage.setItem(`user_interactions_${user.id}`, JSON.stringify(toSave));
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error saving user interactions:', error);
      }
    }
  }, [user?.id, state]);

  // Load interactions when user changes
  useEffect(() => {
    if (isSignedIn && user?.id) {
      loadUserInteractions();
    } else {
      // Clear state when not signed in
      setState({
        likedPosts: new Set(),
        likedClosetItems: new Set(), 
        savedPosts: new Set(),
        savedClosetItems: new Set(),
        viewedPosts: new Set(),
      });
    }
  }, [isSignedIn, user?.id, loadUserInteractions]);

  // Save to localStorage whenever state changes (for offline support)
  useEffect(() => {
    if (isSignedIn && user?.id) {
      saveUserInteractionsToStorage();
    }
  }, [isSignedIn, user?.id, saveUserInteractionsToStorage]);

  // Like functions
  const togglePostLike = useCallback(async (postId: number | string): Promise<boolean> => {
    if (!isSignedIn) return false;

    const postIdStr = String(postId);
    const wasLiked = state.likedPosts.has(postIdStr);
    
    // Optimistic update
    const newLikedPosts = new Set(state.likedPosts);
    if (wasLiked) {
      newLikedPosts.delete(postIdStr);
    } else {
      newLikedPosts.add(postIdStr);
    }
    setState(prev => ({ ...prev, likedPosts: newLikedPosts }));

    setIsLoading(true);
    try {
      const response = await fetch('/api/likes', {
        method: wasLiked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'post', targetId: postIdStr }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'API request failed');
      }

      return !wasLiked;
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error toggling post like:', error);
      }
      
      // Rollback optimistic update on error
      const originalLikedPosts = new Set(state.likedPosts);
      setState(prev => ({ ...prev, likedPosts: originalLikedPosts }));
      
      // Enhanced error reporting
      if (error instanceof Error) {
        throw new Error(`Failed to ${wasLiked ? 'unlike' : 'like'} post: ${error.message}`);
      } else {
        throw new Error(`Failed to ${wasLiked ? 'unlike' : 'like'} post: Unknown error`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isSignedIn, state.likedPosts]);

  const toggleClosetItemLike = useCallback(async (itemId: number | string): Promise<boolean> => {
    if (!isSignedIn) return false;

    const itemIdStr = String(itemId);
    const wasLiked = state.likedClosetItems.has(itemIdStr);
    
    // Optimistic update
    const newLikedItems = new Set(state.likedClosetItems);
    if (wasLiked) {
      newLikedItems.delete(itemIdStr);
    } else {
      newLikedItems.add(itemIdStr);
    }
    setState(prev => ({ ...prev, likedClosetItems: newLikedItems }));

    setIsLoading(true);
    try {
      const response = await fetch('/api/likes', {
        method: wasLiked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'closet', targetId: itemIdStr }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'API request failed');
      }

      return !wasLiked;
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error toggling closet item like:', error);
      }
      
      // Rollback optimistic update on error
      const originalLikedItems = new Set(state.likedClosetItems);
      setState(prev => ({ ...prev, likedClosetItems: originalLikedItems }));
      
      // Enhanced error reporting
      if (error instanceof Error) {
        throw new Error(`Failed to ${wasLiked ? 'unlike' : 'like'} closet item: ${error.message}`);
      } else {
        throw new Error(`Failed to ${wasLiked ? 'unlike' : 'like'} closet item: Unknown error`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isSignedIn, state.likedClosetItems]);

  // Save functions
  const togglePostSave = useCallback(async (postId: number | string): Promise<boolean> => {
    if (!isSignedIn) return false;

    const postIdStr = String(postId);
    const wasSaved = state.savedPosts.has(postIdStr);
    
    // Optimistic update
    const newSavedPosts = new Set(state.savedPosts);
    if (wasSaved) {
      newSavedPosts.delete(postIdStr);
    } else {
      newSavedPosts.add(postIdStr);
    }
    setState(prev => ({ ...prev, savedPosts: newSavedPosts }));

    setIsLoading(true);
    try {
      const response = await fetch('/api/saved', {
        method: wasSaved ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'post', targetId: postIdStr }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'API request failed');
      }

      return !wasSaved;
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error toggling post save:', error);
      }
      // Rollback optimistic update on error
      const originalSavedPosts = new Set(state.savedPosts);
      setState(prev => ({ ...prev, savedPosts: originalSavedPosts }));
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isSignedIn, state.savedPosts]);

  const toggleClosetItemSave = useCallback(async (itemId: number | string): Promise<boolean> => {
    if (!isSignedIn) return false;

    const itemIdStr = String(itemId);
    const wasSaved = state.savedClosetItems.has(itemIdStr);
    
    // Optimistic update
    const newSavedItems = new Set(state.savedClosetItems);
    if (wasSaved) {
      newSavedItems.delete(itemIdStr);
    } else {
      newSavedItems.add(itemIdStr);
    }
    setState(prev => ({ ...prev, savedClosetItems: newSavedItems }));

    setIsLoading(true);
    try {
      const response = await fetch('/api/saved', {
        method: wasSaved ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: 'closet', targetId: itemIdStr }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'API request failed');
      }

      return !wasSaved;
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error toggling closet item save:', error);
      }
      // Rollback optimistic update on error
      const originalSavedItems = new Set(state.savedClosetItems);
      setState(prev => ({ ...prev, savedClosetItems: originalSavedItems }));
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isSignedIn, state.savedClosetItems]);

  // View functions
  const markPostAsViewed = useCallback((postId: number | string) => {
    const postIdStr = String(postId);
    const newViewedPosts = new Set(state.viewedPosts);
    newViewedPosts.add(postIdStr);
    setState(prev => ({ ...prev, viewedPosts: newViewedPosts }));
  }, [state.viewedPosts]);

  // Check functions
  const isPostLiked = useCallback((postId: number | string) => state.likedPosts.has(String(postId)), [state.likedPosts]);
  const isClosetItemLiked = useCallback((itemId: number | string) => state.likedClosetItems.has(String(itemId)), [state.likedClosetItems]);
  const isPostSaved = useCallback((postId: number | string) => state.savedPosts.has(String(postId)), [state.savedPosts]);
  const isClosetItemSaved = useCallback((itemId: number | string) => state.savedClosetItems.has(String(itemId)), [state.savedClosetItems]);
  const isPostViewed = useCallback((postId: number | string) => state.viewedPosts.has(String(postId)), [state.viewedPosts]);

  // Refresh function
  const refreshUserInteractions = useCallback(async () => {
    setIsLoading(true);
    try {
      await loadUserInteractions();
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error refreshing user interactions:', error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [loadUserInteractions]);

  const value: UserInteractionContextType = {
    ...state,
    togglePostLike,
    toggleClosetItemLike,
    togglePostSave,
    toggleClosetItemSave,
    markPostAsViewed,
    isPostLiked,
    isClosetItemLiked,
    isPostSaved,
    isClosetItemSaved,
    isPostViewed,
    isLoading,
    refreshUserInteractions,
  };

  return (
    <UserInteractionContext.Provider value={value}>
      {children}
    </UserInteractionContext.Provider>
  );
}

export function useUserInteraction() {
  const context = useContext(UserInteractionContext);
  if (context === undefined) {
    throw new Error('useUserInteraction must be used within a UserInteractionProvider');
  }
  return context;
}