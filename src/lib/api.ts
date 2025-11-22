// API Client for Yoiki Closet Dream

import {
  Post,
  ClosetItem,
  Announcement,
  Course,
  Comment,
  ApiResponse,
  PaginatedResponse,
  PostFilters,
  ClosetFilters,
} from "@/types";
import { createApiError, logError, ApiError } from "./errors";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://your-domain.com/api";

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    context?: { resource: string; action: string }
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      // Check if we're online (only in browser)
      if (
        typeof window !== "undefined" &&
        typeof navigator !== "undefined" &&
        !navigator.onLine
      ) {
        throw createApiError(new Error("No internet connection"), undefined, {
          endpoint,
          ...context,
        });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const apiError = createApiError(
          new Error(
            errorData.message || `HTTP error! status: ${response.status}`
          ),
          response.status,
          { endpoint, ...context, errorData }
        );

        logError(apiError);
        throw apiError;
      }

      return await response.json();
    } catch (error) {
      // If it's already an ApiError, just re-throw
      if (error && typeof error === "object" && "type" in error) {
        throw error;
      }

      // Create and log new ApiError
      const apiError = createApiError(error, undefined, {
        endpoint,
        ...context,
      });

      logError(apiError);
      throw apiError;
    }
  }

  // Posts API
  async getPosts(params?: {
    limit?: number;
    offset?: number;
    category?: string;
    popular?: boolean;
    search?: string;
  }): Promise<PaginatedResponse<Post>> {
    const searchParams = new URLSearchParams();

    if (params?.limit) searchParams.append("limit", params.limit.toString());
    if (params?.offset) searchParams.append("offset", params.offset.toString());
    if (params?.category) searchParams.append("category", params.category);
    if (params?.popular) searchParams.append("popular", "true");
    if (params?.search) searchParams.append("search", params.search);

    const queryString = searchParams.toString();
    const endpoint = `/posts${queryString ? `?${queryString}` : ""}`;

    return this.request<PaginatedResponse<Post>>(
      endpoint,
      {},
      { resource: "posts", action: "fetch" }
    );
  }

  async getPostById(id: number): Promise<ApiResponse<Post>> {
    return this.request<ApiResponse<Post>>(
      `/posts/${id}`,
      {},
      { resource: "posts", action: "fetch" }
    );
  }

  async createPost(data: {
    title: string;
    content: string;
    excerpt?: string;
    type?: "post" | "course";
    status?: "draft" | "published" | "archived";
    isPinned?: boolean;
    tags?: string[];
  }): Promise<ApiResponse<Post>> {
    return this.request<ApiResponse<Post>>(
      `/posts`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      { resource: "posts", action: "create" }
    );
  }

  async updatePost(
    id: string,
    data: {
      title?: string;
      content?: string;
      excerpt?: string;
      type?: "post" | "course";
      status?: "draft" | "published" | "archived";
      isPinned?: boolean;
      tags?: string[];
    }
  ): Promise<ApiResponse<Post>> {
    return this.request<ApiResponse<Post>>(
      `/posts/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
      { resource: "posts", action: "update" }
    );
  }

  // Closet API
  async getClosetItems(params?: {
    limit?: number;
    offset?: number;
    season?: string;
    style?: string;
    search?: string;
  }): Promise<PaginatedResponse<ClosetItem>> {
    const searchParams = new URLSearchParams();

    if (params?.limit) searchParams.append("limit", params.limit.toString());
    if (params?.offset) searchParams.append("offset", params.offset.toString());
    if (params?.season) searchParams.append("season", params.season);
    if (params?.style) searchParams.append("style", params.style);
    if (params?.search) searchParams.append("search", params.search);

    const queryString = searchParams.toString();
    const endpoint = `/closet${queryString ? `?${queryString}` : ""}`;

    return this.request<PaginatedResponse<ClosetItem>>(
      endpoint,
      {},
      { resource: "closet", action: "fetch" }
    );
  }

  async getClosetItemById(id: number): Promise<ApiResponse<ClosetItem>> {
    return this.request<ApiResponse<ClosetItem>>(
      `/closet/${id}`,
      {},
      { resource: "closet", action: "fetch" }
    );
  }

  // Announcements API
  async getAnnouncements(params?: {
    limit?: number;
    offset?: number;
    prioritizeRecency?: boolean;
  }): Promise<PaginatedResponse<Announcement>> {
    const searchParams = new URLSearchParams();

    if (params?.limit) searchParams.append("limit", params.limit.toString());
    if (params?.offset) searchParams.append("offset", params.offset.toString());
    if (params?.prioritizeRecency)
      searchParams.append("prioritizeRecency", "true");

    const queryString = searchParams.toString();
    const endpoint = `/announcements${queryString ? `?${queryString}` : ""}`;

    return this.request<PaginatedResponse<Announcement>>(
      endpoint,
      {},
      { resource: "announcements", action: "fetch" }
    );
  }

  async createAnnouncement(data: {
    title: string;
    content: string;
    isPinned: boolean;
  }): Promise<ApiResponse<Announcement>> {
    return this.request<ApiResponse<Announcement>>(
      `/announcements`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      { resource: "announcements", action: "create" }
    );
  }

  async updateAnnouncement(
    id: number,
    data: {
      title?: string;
      content?: string;
      isPinned?: boolean;
    }
  ): Promise<ApiResponse<Announcement>> {
    return this.request<ApiResponse<Announcement>>(
      `/announcements/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
      { resource: "announcements", action: "update" }
    );
  }

  // Courses API
  async getCourses(params?: {
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Course>> {
    const searchParams = new URLSearchParams();

    if (params?.limit) searchParams.append("limit", params.limit.toString());
    if (params?.offset) searchParams.append("offset", params.offset.toString());

    const queryString = searchParams.toString();
    const endpoint = `/courses${queryString ? `?${queryString}` : ""}`;

    return this.request<PaginatedResponse<Course>>(
      endpoint,
      {},
      { resource: "courses", action: "fetch" }
    );
  }

  // Admin API
  async getReports(params?: {
    limit?: number;
    offset?: number;
    status?: "pending" | "reviewing" | "resolved" | "dismissed";
    targetType?: "post" | "closet_item" | "comment" | "user";
  }): Promise<PaginatedResponse<any>> {
    const searchParams = new URLSearchParams();

    if (params?.limit) searchParams.append("limit", params.limit.toString());
    if (params?.offset) searchParams.append("offset", params.offset.toString());
    if (params?.status) searchParams.append("status", params.status);
    if (params?.targetType)
      searchParams.append("targetType", params.targetType);

    const queryString = searchParams.toString();
    const endpoint = `/admin/reports${queryString ? `?${queryString}` : ""}`;

    return this.request<PaginatedResponse<any>>(
      endpoint,
      {},
      { resource: "admin", action: "fetch" }
    );
  }

  async getAnalytics(): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>(
      `/admin/analytics`,
      {},
      { resource: "admin", action: "fetch" }
    );
  }

  // Comments API
  async getComments(params: {
    postId?: string;
    closetItemId?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Comment>> {
    const searchParams = new URLSearchParams();

    if (params.postId) searchParams.append("postId", params.postId);
    if (params.closetItemId)
      searchParams.append("closetItemId", params.closetItemId);
    if (params.limit) searchParams.append("limit", params.limit.toString());
    if (params.offset) searchParams.append("offset", params.offset.toString());

    const queryString = searchParams.toString();
    const endpoint = `/comments${queryString ? `?${queryString}` : ""}`;

    return this.request<PaginatedResponse<Comment>>(
      endpoint,
      {},
      { resource: "comments", action: "fetch" }
    );
  }

  async createComment(data: {
    content: string;
    postId?: string;
    closetItemId?: string;
    parentCommentId?: string;
  }): Promise<ApiResponse<Comment>> {
    return this.request<ApiResponse<Comment>>(
      `/comments`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      { resource: "comments", action: "create" }
    );
  }

  async updateComment(
    id: string,
    data: {
      content: string;
    }
  ): Promise<ApiResponse<Comment>> {
    return this.request<ApiResponse<Comment>>(
      `/comments/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
      { resource: "comments", action: "update" }
    );
  }

  async deleteComment(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(
      `/comments/${id}`,
      {
        method: "DELETE",
      },
      { resource: "comments", action: "delete" }
    );
  }

  async likeComment(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(
      `/comments/${id}/like`,
      {
        method: "POST",
      },
      { resource: "comments", action: "like" }
    );
  }

  async unlikeComment(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(
      `/comments/${id}/like`,
      {
        method: "DELETE",
      },
      { resource: "comments", action: "unlike" }
    );
  }

  // Settings API
  async getSettings(): Promise<ApiResponse<Record<string, any>>> {
    return this.request<ApiResponse<Record<string, any>>>(
      `/settings`,
      {},
      { resource: "settings", action: "fetch" }
    );
  }

  async updateSettings(
    settings: Record<string, any>
  ): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>(
      `/settings`,
      {
        method: "PUT",
        body: JSON.stringify({ settings }),
      },
      { resource: "settings", action: "update" }
    );
  }
}

export const apiClient = new ApiClient();
