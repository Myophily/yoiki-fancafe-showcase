// Custom API Hooks using TanStack Query

'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { translateSeasonsToEnglish } from '@/lib/seasons';
import { 
  Post, 
  ClosetItem, 
  Announcement, 
  Course,
  Comment,
  PaginatedResponse,
  ApiResponse,
  SearchResponse
} from '@/types';

// Query Keys
export const queryKeys = {
  posts: {
    all: ['posts'] as const,
    lists: () => [...queryKeys.posts.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.posts.lists(), filters] as const,
    details: () => [...queryKeys.posts.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.posts.details(), id] as const,
  },
  closet: {
    all: ['closet'] as const,
    lists: () => [...queryKeys.closet.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.closet.lists(), filters] as const,
    details: () => [...queryKeys.closet.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.closet.details(), id] as const,
  },
  announcements: {
    all: ['announcements'] as const,
    lists: () => [...queryKeys.announcements.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.announcements.lists(), filters] as const,
  },
  courses: {
    all: ['courses'] as const,
    lists: () => [...queryKeys.courses.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.courses.lists(), filters] as const,
  },
  comments: {
    all: ['comments'] as const,
    lists: () => [...queryKeys.comments.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.comments.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.comments.all, 'detail', id] as const,
    byPost: (postId: string) => [...queryKeys.comments.all, 'post', postId] as const,
    byClosetItem: (closetItemId: string) => [...queryKeys.comments.all, 'closetItem', closetItemId] as const,
  },
  interactions: {
    all: ['interactions'] as const,
    likes: () => [...queryKeys.interactions.all, 'likes'] as const,
    saves: () => [...queryKeys.interactions.all, 'saves'] as const,
    userInteractions: (userId: string) => [...queryKeys.interactions.all, 'user', userId] as const,
  },
  settings: {
    all: ['settings'] as const,
  },
  search: {
    all: ['search'] as const,
    query: (params: Record<string, unknown>) => [...queryKeys.search.all, params] as const,
  },
};

// Posts Hooks
export const usePosts = (
  params?: {
    limit?: number;
    offset?: number;
    category?: string;
    popular?: boolean;
    search?: string;
  },
  options?: Omit<UseQueryOptions<PaginatedResponse<Post>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.posts.list(params || {}),
    queryFn: () => apiClient.getPosts(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

export const usePost = (
  id: number,
  options?: Omit<UseQueryOptions<ApiResponse<Post>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.posts.detail(id),
    queryFn: () => apiClient.getPostById(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!id,
    ...options,
  });
};

export const useInfinitePosts = (
  params?: {
    limit?: number;
    category?: string;
    popular?: boolean;
    search?: string;
  }
) => {
  return useInfiniteQuery({
    queryKey: queryKeys.posts.list(params || {}),
    queryFn: ({ pageParam }: { pageParam: number }) =>
      apiClient.getPosts({
        ...params,
        offset: pageParam,
        limit: params?.limit || 10,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage: PaginatedResponse<Post>, pages) => {
      if (lastPage.pagination.hasNext) {
        return pages.length * (params?.limit || 10);
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000,
  });
};

// Closet Hooks
export const useClosetItems = (
  params?: {
    limit?: number;
    offset?: number;
    season?: string;
    style?: string;
    search?: string;
  },
  options?: Omit<UseQueryOptions<PaginatedResponse<ClosetItem>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.closet.list(params || {}),
    queryFn: () => apiClient.getClosetItems(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

export const useClosetItem = (
  id: number,
  options?: Omit<UseQueryOptions<ApiResponse<ClosetItem>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.closet.detail(id),
    queryFn: () => apiClient.getClosetItemById(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id,
    ...options,
  });
};

export const useInfiniteClosetItems = (
  params?: {
    limit?: number;
    season?: string;
    seasons?: string[];
    style?: string;
    search?: string;
  }
) => {
  // Translate Korean seasons to English and convert to comma-separated string
  const translatedSeasons = params?.seasons?.length 
    ? translateSeasonsToEnglish(params.seasons)
    : params?.season ? translateSeasonsToEnglish([params.season]) : [];
    
  const apiParams = {
    ...params,
    season: translatedSeasons.length ? translatedSeasons.join(',') : undefined,
  };
  
  return useInfiniteQuery({
    queryKey: queryKeys.closet.list(params || {}),
    queryFn: ({ pageParam }: { pageParam: number }) =>
      apiClient.getClosetItems({
        ...apiParams,
        offset: pageParam,
        limit: params?.limit || 10,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage: PaginatedResponse<ClosetItem>, pages) => {
      if (lastPage.pagination.hasNext) {
        return pages.length * (params?.limit || 10);
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000,
  });
};

// Announcements Hooks
export const useAnnouncements = (
  params?: {
    limit?: number;
    offset?: number;
    prioritizeRecency?: boolean;
  },
  options?: Omit<UseQueryOptions<PaginatedResponse<Announcement>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.announcements.list(params || {}),
    queryFn: () => apiClient.getAnnouncements(params),
    staleTime: 10 * 60 * 1000, // 10 minutes for announcements
    ...options,
  });
};

// Courses Hooks
export const useCourses = (
  params?: {
    limit?: number;
    offset?: number;
  },
  options?: Omit<UseQueryOptions<PaginatedResponse<Course>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.courses.list(params || {}),
    queryFn: () => apiClient.getCourses(params),
    staleTime: 15 * 60 * 1000, // 15 minutes for courses
    ...options,
  });
};

// Convenience hooks for common use cases
export const usePopularPosts = (limit = 5) => {
  return usePosts({ popular: true, limit });
};

export const useRecentPosts = (limit = 10) => {
  return usePosts({ limit });
};

export const useRecentClosetItems = (limit = 8) => {
  return useClosetItems({ limit });
};

export const useRecentAnnouncements = (limit = 3) => {
  return useAnnouncements({ limit });
};

// Special hook for home page - gets only the most recent announcement
export const useMostRecentAnnouncement = () => {
  return useAnnouncements({ limit: 1, prioritizeRecency: true });
};

export const useRecentCourses = (limit = 6) => {
  return useCourses({ limit });
};

// Admin Hooks
export const useReports = (
  params?: {
    limit?: number;
    offset?: number;
    status?: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
    targetType?: 'post' | 'closet_item' | 'comment' | 'user';
  },
  options?: Omit<UseQueryOptions<PaginatedResponse<any>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['admin', 'reports', params || {}],
    queryFn: () => apiClient.getReports(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
};

export const useAnalytics = (
  options?: Omit<UseQueryOptions<ApiResponse<any>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: () => apiClient.getAnalytics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

// User Interactions Hooks
export const useUserInteractions = (userId?: string) => {
  return useQuery({
    queryKey: queryKeys.interactions.userInteractions(userId || ''),
    queryFn: async () => {
      const response = await fetch('/api/users/interactions');
      if (!response.ok) {
        throw new Error('Failed to fetch user interactions');
      }
      return response.json();
    },
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Like Mutations
export const useLikeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ targetType, targetId, action }: {
      targetType: 'post' | 'closet' | 'comment';
      targetId: string;
      action: 'like' | 'unlike';
    }) => {
      const response = await fetch('/api/likes', {
        method: action === 'like' ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId }),
      });

      if (!response.ok) {
        throw new Error('Failed to toggle like');
      }

      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch user interactions
      queryClient.invalidateQueries({ queryKey: queryKeys.interactions.all });
      
      // Update the specific post/closet item in cache
      if (variables.targetType === 'post') {
        queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(parseInt(variables.targetId)) });
      } else if (variables.targetType === 'closet') {
        queryClient.invalidateQueries({ queryKey: queryKeys.closet.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.closet.detail(parseInt(variables.targetId)) });
      }
    },
  });
};

// Save Mutations
export const useSaveMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ targetType, targetId, action, collection = 'default' }: {
      targetType: 'post' | 'closet';
      targetId: string;
      action: 'save' | 'unsave';
      collection?: string;
    }) => {
      const response = await fetch('/api/saved', {
        method: action === 'save' ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId, collection }),
      });

      if (!response.ok) {
        throw new Error('Failed to toggle save');
      }

      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch user interactions
      queryClient.invalidateQueries({ queryKey: queryKeys.interactions.all });
      
      // Update the specific post/closet item in cache
      if (variables.targetType === 'post') {
        queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(parseInt(variables.targetId)) });
      } else if (variables.targetType === 'closet') {
        queryClient.invalidateQueries({ queryKey: queryKeys.closet.all });
        queryClient.invalidateQueries({ queryKey: queryKeys.closet.detail(parseInt(variables.targetId)) });
      }
    },
  });
};

// Optimistic Like Hook (for instant UI feedback)
export const useOptimisticLike = () => {
  const queryClient = useQueryClient();
  const likeMutation = useLikeMutation();

  return {
    toggleLike: async (targetType: 'post' | 'closet' | 'comment', targetId: string, currentlyLiked: boolean) => {
      // Optimistic update - immediately update UI
      const action = currentlyLiked ? 'unlike' : 'like';
      
      // You can add optimistic updates to query cache here if needed
      // For now, we rely on the context for optimistic updates
      
      await likeMutation.mutateAsync({ targetType, targetId, action });
      return !currentlyLiked;
    },
    isLoading: likeMutation.isPending,
    error: likeMutation.error,
  };
};

// Optimistic Save Hook (for instant UI feedback) 
export const useOptimisticSave = () => {
  const queryClient = useQueryClient();
  const saveMutation = useSaveMutation();

  return {
    toggleSave: async (targetType: 'post' | 'closet', targetId: string, currentlySaved: boolean, collection = 'default') => {
      // Optimistic update - immediately update UI
      const action = currentlySaved ? 'unsave' : 'save';
      
      await saveMutation.mutateAsync({ targetType, targetId, action, collection });
      return !currentlySaved;
    },
    isLoading: saveMutation.isPending,
    error: saveMutation.error,
  };
};

// Settings Hooks
export const useSettings = (
  options?: Omit<UseQueryOptions<ApiResponse<Record<string, any>>>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.settings.all,
    queryFn: () => apiClient.getSettings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: Record<string, any>) => apiClient.updateSettings(settings),
    onSuccess: () => {
      // Invalidate and refetch settings
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
    },
  });
};

// Announcement Mutations
export const useCreateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      title: string;
      content: string;
      isPinned: boolean;
    }) => apiClient.createAnnouncement(data),
    onSuccess: () => {
      // Invalidate and refetch announcements
      queryClient.invalidateQueries({ queryKey: queryKeys.announcements.all });
    },
  });
};

export const useUpdateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: {
      id: number;
      data: {
        title?: string;
        content?: string;
        isPinned?: boolean;
      };
    }) => apiClient.updateAnnouncement(id, data),
    onSuccess: () => {
      // Invalidate and refetch announcements
      queryClient.invalidateQueries({ queryKey: queryKeys.announcements.all });
    },
  });
};

// Post Mutations
export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      title: string;
      content: string;
      excerpt?: string;
      type?: 'post' | 'course';
      status?: 'draft' | 'published' | 'archived';
      isPinned?: boolean;
      tags?: string[];
    }) => apiClient.createPost(data),
    onSuccess: () => {
      // Invalidate and refetch posts
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
};

export const useUpdatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: {
      id: string;
      data: {
        title?: string;
        content?: string;
        excerpt?: string;
        type?: 'post' | 'course';
        status?: 'draft' | 'published' | 'archived';
        isPinned?: boolean;
        tags?: string[];
      };
    }) => apiClient.updatePost(id, data),
    onSuccess: (result, variables) => {
      // Invalidate and refetch posts
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(parseInt(variables.id)) });
    },
  });
};

// Comments Hooks
export const useComments = (
  params: {
    postId?: string;
    closetItemId?: string;
    limit?: number;
    offset?: number;
  },
  options?: Omit<UseQueryOptions<PaginatedResponse<Comment>>, 'queryKey' | 'queryFn'>
) => {
  const queryKey = params.postId 
    ? queryKeys.comments.byPost(params.postId)
    : params.closetItemId 
      ? queryKeys.comments.byClosetItem(params.closetItemId)
      : queryKeys.comments.list(params);

  return useQuery({
    queryKey,
    queryFn: () => apiClient.getComments(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    enabled: !!(params.postId || params.closetItemId),
    ...options,
  });
};

export const useInfiniteComments = (
  params: {
    postId?: string;
    closetItemId?: string;
    limit?: number;
  }
) => {
  const queryKey = params.postId 
    ? queryKeys.comments.byPost(params.postId)
    : params.closetItemId 
      ? queryKeys.comments.byClosetItem(params.closetItemId)
      : queryKeys.comments.list(params);

  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }: { pageParam: number }) =>
      apiClient.getComments({
        ...params,
        offset: pageParam,
        limit: params.limit || 20,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage: PaginatedResponse<Comment>, pages) => {
      if (lastPage.pagination.hasNext) {
        return pages.length * (params.limit || 20);
      }
      return undefined;
    },
    staleTime: 2 * 60 * 1000,
    enabled: !!(params.postId || params.closetItemId),
  });
};

// Comment Mutations
export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      content: string;
      postId?: string;
      closetItemId?: string;
      parentCommentId?: string;
    }) => apiClient.createComment(data),
    onSuccess: (result, variables) => {
      // Invalidate comment queries for the target
      if (variables.postId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.comments.byPost(variables.postId) });
        // Also invalidate the post detail to update comment count
        queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(parseInt(variables.postId)) });
      }
      if (variables.closetItemId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.comments.byClosetItem(variables.closetItemId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.closet.detail(parseInt(variables.closetItemId)) });
      }
      // Invalidate all comments queries
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
    },
  });
};

export const useUpdateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: {
      id: string;
      data: { content: string };
    }) => apiClient.updateComment(id, data),
    onSuccess: () => {
      // Invalidate all comment queries
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
    },
  });
};

export const useDeleteComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.deleteComment(id),
    onSuccess: () => {
      // Invalidate all comment queries
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
      // Also invalidate posts and closet items to update comment counts
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.closet.all });
    },
  });
};

export const useCommentLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action }: {
      id: string;
      action: 'like' | 'unlike';
    }) => {
      if (action === 'like') {
        return apiClient.likeComment(id);
      } else {
        return apiClient.unlikeComment(id);
      }
    },
    onSuccess: () => {
      // Invalidate comment queries to update like counts
      queryClient.invalidateQueries({ queryKey: queryKeys.comments.all });
      // Invalidate user interactions
      queryClient.invalidateQueries({ queryKey: queryKeys.interactions.all });
    },
  });
};

// Optimistic Comment Hooks
export const useOptimisticCommentLike = () => {
  const commentLikeMutation = useCommentLike();

  return {
    toggleCommentLike: async (commentId: string, currentlyLiked: boolean) => {
      const action = currentlyLiked ? 'unlike' : 'like';
      await commentLikeMutation.mutateAsync({ id: commentId, action });
      return !currentlyLiked;
    },
    isLoading: commentLikeMutation.isPending,
    error: commentLikeMutation.error,
  };
};

// Search Hook
export const useSearch = (
  params: {
    q: string;
    type?: 'posts' | 'closet' | 'users' | 'all';
    category?: string;
    season?: string;
    authorId?: string;
    limit?: number;
    offset?: number;
  },
  options?: Omit<UseQueryOptions<SearchResponse>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.search.query(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      if (params.q) searchParams.set('q', params.q);
      if (params.type) searchParams.set('type', params.type);
      if (params.category) searchParams.set('category', params.category);
      if (params.season) searchParams.set('season', params.season);
      if (params.authorId) searchParams.set('authorId', params.authorId);
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.offset) searchParams.set('offset', params.offset.toString());
      
      const response = await fetch(`/api/search?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      return response.json();
    },
    enabled: !!(params.q && params.q.trim().length >= 2),
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options,
  });
};