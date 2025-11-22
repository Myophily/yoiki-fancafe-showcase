'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Bell, 
  CheckCheck, 
  Settings, 
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Archive
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useNotifications } from '@/contexts/NotificationContext';
import { NotificationItem } from './NotificationItem';
import { cn } from '@/lib/utils';
import type { Notification, NotificationType } from '@/types';

const ITEMS_PER_PAGE = 20;

const NotificationsList: React.FC = () => {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    isLoading,
    isConnected,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    reconnect
  } = useNotifications();

  // Local state for pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Sort notifications by newest first
  const sortedNotifications = [...notifications].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return dateB - dateA;
  });

  // Pagination
  const totalPages = Math.ceil(sortedNotifications.length / ITEMS_PER_PAGE);
  const paginatedNotifications = sortedNotifications.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Handle refresh
  const handleRefresh = () => {
    fetchNotifications();
  };

  // Handle delete all
  const handleDeleteAll = async () => {
    if (window.confirm('모든 알림을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      await deleteAllNotifications();
    }
  };


  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <Card key={index} className="p-4">
          <div className="flex items-start gap-4">
            <Skeleton className="w-12 h-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2 sm:gap-3">
            <Bell className="w-6 h-6 sm:w-7 sm:h-7 text-peach-500" />
            알림 센터
            {unreadCount > 0 && (
              <Badge className="bg-gradient-to-r from-peach-500 to-rose-500 text-white">
                {unreadCount}개 읽지 않음
              </Badge>
            )}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            실시간으로 받은 알림을 확인하고 관리하세요
            {!isConnected && (
              <span className="text-red-500 font-medium ml-2">
                (연결 끊어짐)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
          {/* Refresh Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="border-peach-200 text-peach-600 hover:bg-peach-50 text-xs sm:text-sm"
          >
            <RefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">새로고침</span>
          </Button>

          {/* Delete All Button */}
          {notifications.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteAll}
              disabled={isLoading}
              className="border-red-200 text-red-600 hover:bg-red-50 text-xs sm:text-sm"
            >
              <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">모두 삭제</span>
            </Button>
          )}

          {/* Reconnect if disconnected */}
          {!isConnected && (
            <Button
              variant="outline"
              size="sm"
              onClick={reconnect}
              className="border-red-200 text-red-600 hover:bg-red-50 text-xs sm:text-sm"
            >
              <span className="hidden sm:inline">다시 연결</span>
              <span className="sm:hidden">연결</span>
            </Button>
          )}

          {/* Settings */}
          <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm">
            <Link href="/profile">
              <Settings className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">설정</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      {unreadCount > 0 && (
        <Card className="mb-4 sm:mb-6">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-gray-600">
                {unreadCount}개의 읽지 않은 알림이 있습니다
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                className="text-peach-600 border-peach-200 hover:bg-peach-50 text-xs sm:text-sm w-full sm:w-auto"
              >
                <CheckCheck className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">모두 읽음으로 표시</span>
                <span className="sm:hidden">모두 읽음</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4 gap-2">
        <p className="text-xs sm:text-sm text-gray-600">
          {sortedNotifications.length}개의 알림
        </p>
        
        {/* Pagination Info */}
        {totalPages > 1 && (
          <p className="text-xs sm:text-sm text-gray-600">
            페이지 {currentPage} / {totalPages}
          </p>
        )}
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : sortedNotifications.length === 0 ? (
        <Card className="p-6 sm:p-12 text-center">
          <Bell className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
            알림이 없습니다
          </h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4">
            새로운 알림이 도착하면 여기에 표시됩니다
          </p>
        </Card>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {paginatedNotifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={markAsRead}
              onAction={(url) => router.push(url)}
              onDelete={deleteNotification}
              showActions={true}
              compact={false}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 sm:gap-2 mt-6 sm:mt-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="text-xs sm:text-sm px-2 sm:px-3"
          >
            <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline ml-1">이전</span>
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(3, totalPages) }).map((_, index) => {
              const pageNumber = Math.max(1, Math.min(totalPages - 2, currentPage - 1)) + index;
              if (pageNumber > totalPages) return null;
              
              return (
                <Button
                  key={pageNumber}
                  variant={currentPage === pageNumber ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(pageNumber)}
                  className={cn(
                    "text-xs sm:text-sm px-2 sm:px-3 min-w-8 sm:min-w-10",
                    currentPage === pageNumber 
                      ? "bg-gradient-to-r from-peach-500 to-rose-500" 
                      : ""
                  )}
                >
                  {pageNumber}
                </Button>
              );
            })}
            
            {/* Show more pages on larger screens */}
            <div className="hidden sm:flex items-center gap-1">
              {Array.from({ length: Math.min(2, Math.max(0, totalPages - 3)) }).map((_, index) => {
                const startPage = Math.max(1, Math.min(totalPages - 4, currentPage - 2));
                const pageNumber = startPage + 3 + index;
                if (pageNumber > totalPages || pageNumber <= 3) return null;
                
                return (
                  <Button
                    key={pageNumber}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNumber)}
                    className={cn(
                      "text-xs sm:text-sm px-2 sm:px-3 min-w-8 sm:min-w-10",
                      currentPage === pageNumber 
                        ? "bg-gradient-to-r from-peach-500 to-rose-500" 
                        : ""
                    )}
                  >
                    {pageNumber}
                  </Button>
                );
              })}
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="text-xs sm:text-sm px-2 sm:px-3"
          >
            <span className="hidden sm:inline mr-1">다음</span>
            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export { NotificationsList };