"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import {
  Bell,
  MessageCircle,
  Megaphone,
  AlertTriangle,
  Shield,
  ShoppingBag,
  Flag,
  ExternalLink,
  Check,
  Eye,
  Trash2,
} from "lucide-react";
import { LikeIcon } from "@/components/ui/like-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  Notification,
  NotificationItemProps,
  NotificationType,
} from "@/types";

// Notification type configuration
const getNotificationConfig = (type: NotificationType) => {
  const configMap = {
    POST_LIKE: {
      icon: ({ className }: { className: string }) => (
        <LikeIcon className={className} state="notification-red" />
      ),
      color: "text-red-500",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      label: "게시물 믓찌네",
    },
    POST_COMMENT: {
      icon: MessageCircle,
      color: "text-blue-500",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      label: "게시물 댓글",
    },
    COMMENT_REPLY: {
      icon: MessageCircle,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      label: "댓글 답변",
    },
    CLOSET_LIKE: {
      icon: ({ className }: { className: string }) => (
        <LikeIcon className={className} state="notification-pink" />
      ),
      color: "text-pink-500",
      bgColor: "bg-pink-50",
      borderColor: "border-pink-200",
      label: "옷장 좋아요",
    },
    CLOSET_COMMENT: {
      icon: MessageCircle,
      color: "text-purple-500",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      label: "옷장 댓글",
    },
    WARDROBE_NEW: {
      icon: ShoppingBag,
      color: "text-indigo-500",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-200",
      label: "새 옷장 아이템",
    },
    ANNOUNCEMENT: {
      icon: Megaphone,
      color: "text-orange-500",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      label: "공지사항",
    },
    SYSTEM_ALERT: {
      icon: AlertTriangle,
      color: "text-yellow-500",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      label: "시스템 알림",
    },
    MODERATION_ACTION: {
      icon: Shield,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-300",
      label: "관리 조치",
    },
    AFFILIATE_RESPONSE: {
      icon: ShoppingBag,
      color: "text-green-500",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      label: "구매링크 답변",
    },
    REPORT_STATUS_UPDATE: {
      icon: Flag,
      color: "text-gray-500",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      label: "신고 처리",
    },
  };
  return (
    configMap[type] || {
      icon: Bell,
      color: "text-gray-500",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      label: "알림",
    }
  );
};

const NotificationItem: React.FC<
  NotificationItemProps & {
    onDelete?: (notificationId: string) => void;
    showActions?: boolean;
    compact?: boolean;
  }
> = ({
  notification,
  onMarkAsRead,
  onAction,
  onDelete,
  showActions = true,
  compact = false,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const config = getNotificationConfig(notification.type);
  const IconComponent = config.icon;

  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
    locale: ko,
  });

  const fullDate = new Date(notification.createdAt).toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleMarkAsRead = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (notification.isRead || !onMarkAsRead) return;

    setIsLoading(true);
    try {
      await onMarkAsRead(notification.id);
    } catch (error) {
      console.error("Failed to mark as read:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (notification.actionUrl) {
      onAction?.(notification.actionUrl);
    }
  };

  const handleCardClick = async () => {
    try {
      // First, mark as read if the notification is unread
      if (!notification.isRead && onMarkAsRead) {
        setIsLoading(true);
        await onMarkAsRead(notification.id);
      }

      // Then navigate to the action URL if it exists
      if (notification.actionUrl) {
        handleAction();
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      // Still allow navigation even if marking as read fails
      if (notification.actionUrl) {
        handleAction();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!onDelete) return;

    setIsLoading(true);
    try {
      await onDelete(notification.id);
    } catch (error) {
      console.error("Failed to delete notification:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Parse additional data if available
  const additionalData = notification.data
    ? typeof notification.data === "string"
      ? JSON.parse(notification.data)
      : notification.data
    : null;

  return (
    <Card
      className={cn(
        "group relative transition-all duration-200 hover:shadow-md cursor-pointer",
        !notification.isRead &&
          "bg-gradient-to-r from-peach-25 to-cream-25 border-peach-200",
        notification.isRead && "bg-white border-gray-200",
        compact ? "p-2 sm:p-3" : "p-3 sm:p-4"
      )}
      onClick={handleCardClick}
    >
      <CardContent className="p-0">
        <div className="flex items-start gap-2 sm:gap-4">
          {/* Notification Icon */}
          <div
            className={cn(
              "flex-shrink-0 rounded-full flex items-center justify-center border-2",
              compact ? "w-8 h-8 sm:w-10 sm:h-10" : "w-10 h-10 sm:w-12 sm:h-12",
              config.bgColor,
              config.borderColor,
              !notification.isRead && "ring-2 ring-peach-200"
            )}
          >
            <IconComponent
              className={cn(
                config.color,
                compact ? "w-4 h-4 sm:w-5 sm:h-5" : "w-5 h-5 sm:w-6 sm:h-6"
              )}
            />
          </div>

          {/* Notification Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                {/* Header */}
                <div className="flex items-center gap-2 mb-1">
                  <Badge
                    variant="secondary"
                    className={cn(
                      "text-xs",
                      config.bgColor,
                      config.color,
                      "border-0"
                    )}
                  >
                    {config.label}
                  </Badge>
                  {!notification.isRead && (
                    <Badge className="text-xs bg-gradient-to-r from-peach-500 to-rose-500 text-white">
                      새로운 알림
                    </Badge>
                  )}
                </div>

                {/* Title */}
                <h3
                  className={cn(
                    "font-medium text-gray-900 line-clamp-2",
                    !notification.isRead && "font-semibold",
                    compact ? "text-sm" : "text-base"
                  )}
                >
                  {notification.title}
                </h3>

                {/* Message */}
                <p
                  className={cn(
                    "text-gray-600 mt-1",
                    compact ? "text-sm line-clamp-2" : "text-sm line-clamp-3"
                  )}
                >
                  {notification.message}
                </p>

                {/* Time */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500" title={fullDate}>
                    {timeAgo}
                  </span>
                  {notification.isRead && (
                    <Badge
                      variant="outline"
                      className="text-xs text-gray-500 border-gray-300"
                    >
                      <Check className="w-3 h-3 mr-1" />
                      읽음
                    </Badge>
                  )}
                </div>
              </div>

              {/* Actions */}
              {showActions && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {/* Quick Actions */}
                  {!notification.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleMarkAsRead(e)}
                      disabled={isLoading}
                      className="text-xs text-peach-600 hover:text-peach-700 hover:bg-peach-50"
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                  )}

                  {notification.actionUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleAction(e)}
                      className="text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  )}

                  {/* Delete Button */}
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleDelete(e)}
                      disabled={isLoading}
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Button for Compact Mode */}
        {compact && notification.actionUrl && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => handleAction(e)}
              className="w-full text-sm border-peach-200 text-peach-600 hover:bg-peach-50"
            >
              <ExternalLink className="w-3 h-3 mr-2" />
              확인하기
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export { NotificationItem };
