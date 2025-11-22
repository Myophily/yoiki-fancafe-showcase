'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/sonner';
import type { Notification, NotificationType } from '@/types';

interface NotificationContextType {
  // State
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  isLoading: boolean;
  preferences: Record<NotificationType, { enabled: boolean; inApp: boolean; email: boolean }>;
  
  // Actions
  fetchNotifications: (options?: { limit?: number; offset?: number; isRead?: boolean }) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  deleteAllNotifications: () => Promise<void>;
  fetchPreferences: () => Promise<void>;
  updatePreferences: (preferences: Record<NotificationType, { enabled: boolean; inApp: boolean; email: boolean }>) => Promise<void>;
  
  // SSE management
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isSignedIn, user } = useAuth();
  
  // State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [preferences, setPreferences] = useState<Record<NotificationType, { enabled: boolean; inApp: boolean; email: boolean }>>({} as any);
  
  // SSE connection management
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const baseReconnectDelay = 1000; // 1 second

  // Cleanup function
  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    setIsConnected(false);
  }, []);

  // Use ref to store preferences to avoid dependency issues
  const preferencesRef = useRef(preferences);
  
  // Update preferences ref when preferences change
  useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);

  // SSE Connection
  const connect = useCallback(() => {
    if (!isSignedIn || !user?.id || eventSourceRef.current) return;
    
    try {
      const eventSource = new EventSource('/api/notifications/sse');
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setIsConnected(true);
        reconnectAttempts.current = 0;
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'connected':
              break;
              
            case 'heartbeat':
              // Silent heartbeat handling
              break;
              
            case 'notification':
              const notification = data.data;
              
              // Add to notifications list
              setNotifications(prev => [notification, ...prev]);
              setUnreadCount(prev => prev + 1);
              
              // Show toast if preference allows (use ref to avoid dependency)
              const currentPreferences = preferencesRef.current;
              if (currentPreferences[notification.type]?.inApp !== false) {
                toast.success(notification.title, {
                  description: notification.message,
                  action: notification.actionUrl ? {
                    label: '보기',
                    onClick: () => {
                      if (notification.actionUrl) {
                        router.push(notification.actionUrl);
                      }
                    }
                  } : undefined,
                });
              }
              break;
              
            default:
              break;
          }
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ Error parsing SSE message:', error);
          }
        }
      };

      eventSource.onerror = (error) => {
        setIsConnected(false);
        
        // Attempt reconnection with exponential backoff
        if (reconnectAttempts.current < maxReconnectAttempts) {
          const delay = baseReconnectDelay * Math.pow(2, reconnectAttempts.current);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttempts.current++;
            cleanup();
            connect();
          }, delay);
        } else {
          cleanup();
        }
      };
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to create SSE connection:', error);
      }
      setIsConnected(false);
    }
  }, [isSignedIn, user?.id, cleanup, router]);

  // Disconnect SSE
  const disconnect = useCallback(() => {
    cleanup();
  }, [cleanup]);

  // Force reconnection
  const reconnect = useCallback(() => {
    cleanup();
    reconnectAttempts.current = 0;
    setTimeout(connect, 1000);
  }, [cleanup, connect]);

  // Fetch notifications from API
  const fetchNotifications = useCallback(async (options?: { limit?: number; offset?: number; isRead?: boolean }) => {
    if (!isSignedIn) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (options?.limit) params.append('limit', options.limit.toString());
      if (options?.offset) params.append('offset', options.offset.toString());
      if (options?.isRead !== undefined) params.append('isRead', options.isRead.toString());

      const response = await fetch(`/api/notifications?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch notifications');

      const data = await response.json();
      if (data.success) {
        setNotifications(data.data.notifications);
        setUnreadCount(data.data.unreadCount);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to fetch notifications:', error);
      }
      toast.error('알림을 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  }, [isSignedIn]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'markAsRead', notificationId }),
      });

      if (!response.ok) throw new Error('Failed to mark as read');

      const data = await response.json();
      if (data.success) {
        setNotifications(prev => 
          prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to mark notification as read:', error);
      }
      toast.error('알림 읽음 처리에 실패했습니다');
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!user?.id) return;

    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'markAllAsRead', userId: user.id }),
      });

      if (!response.ok) throw new Error('Failed to mark all as read');

      const data = await response.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
        toast.success('모든 알림을 읽음으로 표시했습니다');
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to mark all notifications as read:', error);
      }
      toast.error('알림 읽음 처리에 실패했습니다');
    }
  }, [user?.id]);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications?notificationId=${notificationId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete notification');

      const data = await response.json();
      if (data.success) {
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        // Only decrease unread count if the deleted notification was unread
        const deletedNotification = notifications.find(n => n.id === notificationId);
        if (deletedNotification && !deletedNotification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        toast.success('알림이 삭제되었습니다');
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to delete notification:', error);
      }
      toast.error('알림 삭제에 실패했습니다');
    }
  }, [notifications]);

  // Delete all notifications
  const deleteAllNotifications = useCallback(async () => {
    if (!user?.id) return;

    try {
      const response = await fetch('/api/notifications', {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete all notifications');

      const data = await response.json();
      if (data.success) {
        setNotifications([]);
        setUnreadCount(0);
        toast.success('모든 알림이 삭제되었습니다');
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to delete all notifications:', error);
      }
      toast.error('모든 알림 삭제에 실패했습니다');
    }
  }, [user?.id]);

  // Fetch notification preferences
  const fetchPreferences = useCallback(async () => {
    if (!isSignedIn) return;

    try {
      const response = await fetch('/api/notifications/preferences');
      if (!response.ok) throw new Error('Failed to fetch preferences');

      const data = await response.json();
      if (data.success) {
        setPreferences(data.data.preferences);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to fetch notification preferences:', error);
      }
    }
  }, [isSignedIn]);

  // Update notification preferences
  const updatePreferences = useCallback(async (newPreferences: Record<NotificationType, { enabled: boolean; inApp: boolean; email: boolean }>) => {
    const originalPreferences = preferences;
    setPreferences(newPreferences); // Optimistic update

    try {
      const preferencesArray = Object.entries(newPreferences).map(([type, settings]) => ({
        type: type as NotificationType,
        ...settings,
      }));

      const response = await fetch('/api/notifications/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences: preferencesArray }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update preferences');
      }

      const data = await response.json();
      if (data.success) {
        // Update with final data from server to ensure consistency
        setPreferences(data.data.preferences);
        toast.success('알림 설정이 업데이트되었습니다');
      } else {
        throw new Error(data.message || 'Failed to update preferences');
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Failed to update notification preferences:', error);
      }
      toast.error('알림 설정 업데이트에 실패했습니다');
      setPreferences(originalPreferences); // Rollback on error
      throw error; // Re-throw the error to be caught by the caller
    }
  }, [preferences]);

  // Stable reference for initialization effect
  const initializationRef = useRef<{ lastUserId?: string; hasInitialized: boolean }>({ hasInitialized: false });

  // Initialize on sign in
  useEffect(() => {
    const currentUserId = user?.id;
    const { lastUserId, hasInitialized } = initializationRef.current;
    
    if (isSignedIn && currentUserId) {
      // Only initialize if user changed or first time
      if (!hasInitialized || lastUserId !== currentUserId) {
        fetchNotifications();
        fetchPreferences();
        connect();
        
        initializationRef.current = {
          lastUserId: currentUserId,
          hasInitialized: true
        };
      }
    } else {
      // Clear state when not signed in
      setNotifications([]);
      setUnreadCount(0);
      setPreferences({} as any);
      disconnect();
      
      initializationRef.current = { hasInitialized: false };
    }

    return () => {
      cleanup();
    };
  }, [isSignedIn, user?.id, fetchNotifications, fetchPreferences, connect, disconnect, cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    isConnected,
    isLoading,
    preferences,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    fetchPreferences,
    updatePreferences,
    connect,
    disconnect,
    reconnect,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
