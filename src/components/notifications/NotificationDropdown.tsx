"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import {
  Bell,
  CheckCheck,
  ExternalLink,
  MessageCircle,
  Megaphone,
  AlertTriangle,
  Shield,
  ShoppingBag,
  Flag,
  ChevronRight,
} from "lucide-react";
import { LikeIcon } from "@/components/ui/like-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  Notification,
  NotificationDropdownProps,
  NotificationType,
} from "@/types";

// Notification type icons and colors
const getNotificationIcon = (type: NotificationType) => {
  const iconMap = {
    POST_LIKE: { icon: ({ className }: { className?: string }) => <LikeIcon className={className} state="notification-red" />, color: "text-red-500" },
    POST_COMMENT: { icon: MessageCircle, color: "text-blue-500" },
    COMMENT_REPLY: { icon: MessageCircle, color: "text-blue-600" },
    CLOSET_LIKE: { icon: ({ className }: { className?: string }) => <LikeIcon className={className} state="notification-pink" />, color: "text-pink-500" },
    CLOSET_COMMENT: { icon: MessageCircle, color: "text-purple-500" },
    WARDROBE_NEW: { icon: ShoppingBag, color: "text-indigo-500" },
    ANNOUNCEMENT: { icon: Megaphone, color: "text-orange-500" },
    SYSTEM_ALERT: { icon: AlertTriangle, color: "text-yellow-500" },
    MODERATION_ACTION: { icon: Shield, color: "text-red-600" },
    AFFILIATE_RESPONSE: { icon: ShoppingBag, color: "text-green-500" },
    REPORT_STATUS_UPDATE: { icon: Flag, color: "text-gray-500" },
  };
  return iconMap[type] || { icon: Bell, color: "text-gray-500" };
};

// Individual notification item component
const NotificationItem: React.FC<{
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onAction?: (actionUrl: string) => void;
}> = ({ notification, onMarkAsRead, onAction }) => {
  const { icon: IconComponent, color } = getNotificationIcon(notification.type);

  const handleClick = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
    if (notification.actionUrl) {
      onAction?.(notification.actionUrl);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
    locale: ko,
  });

  return (
    <div
      className={cn(
        "group relative p-3 rounded-lg transition-all duration-200 cursor-pointer",
        "hover:bg-gradient-to-r hover:from-peach-50 hover:to-rose-50",
        "border border-transparent hover:border-peach-200",
        !notification.isRead &&
          "bg-gradient-to-r from-peach-25 to-cream-25 border-peach-100"
      )}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        {/* Notification Icon */}
        <div
          className={cn(
            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
            "bg-gradient-to-br from-white to-gray-50 border shadow-sm",
            !notification.isRead && "ring-2 ring-peach-200"
          )}
        >
          <IconComponent className={cn("w-4 h-4", color)} />
        </div>

        {/* Notification Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h4
                className={cn(
                  "text-sm font-medium text-gray-900 line-clamp-1",
                  !notification.isRead && "font-semibold"
                )}
              >
                {notification.title}
              </h4>
              <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                {notification.message}
              </p>
            </div>

            {/* Action Icon */}
            {notification.actionUrl && (
              <ExternalLink className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </div>

          {/* Time and Read Status */}
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500">{timeAgo}</span>
            {!notification.isRead && (
              <Badge
                variant="secondary"
                className="text-xs bg-peach-100 text-peach-700"
              >
                새로운 알림
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications,
  isOpen,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
}) => {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Adjust position based on viewport to prevent cutoff
  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      // Small delay to ensure DOM is fully rendered
      setTimeout(() => {
        if (dropdownRef.current) {
          const dropdown = dropdownRef.current;
          const rect = dropdown.getBoundingClientRect();
          const viewportWidth = window.innerWidth;

          // Calculate how much the dropdown would overflow on both sides
          const leftOverflow = Math.max(0, -rect.left + 8); // 8px padding from left edge
          const rightOverflow = Math.max(0, rect.right - viewportWidth + 8); // 8px padding from right edge

          if (rightOverflow > 0) {
            // Shift left to prevent right overflow
            dropdown.style.transform = `translateX(-${rightOverflow}px)`;
          } else if (leftOverflow > 0) {
            // Shift right to prevent left overflow
            dropdown.style.transform = `translateX(${leftOverflow}px)`;
          } else {
            dropdown.style.transform = "";
          }
        }
      }, 10);
    }
  }, [isOpen]);

  // Handle action (navigation)
  const handleAction = (actionUrl: string) => {
    router.push(actionUrl);
    onClose();
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="
        absolute top-full mt-2 
        w-[min(320px,calc(100vw-1rem))]
        z-50
        animate-fade-in
        transition-transform duration-200
        right-0
        origin-top-right
      "
    >
      <Card className="shadow-xl border-peach-100 bg-white/95 backdrop-blur-sm">
        {/* Header */}
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Bell className="w-5 h-5 text-peach-500" />
              알림
              {unreadCount > 0 && (
                <Badge className="p-0 bg-transparent text-peach-600">
                  {unreadCount}
                </Badge>
              )}
            </CardTitle>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAllAsRead}
                  className="text-xs text-peach-600 hover:text-peach-700 hover:bg-peach-50"
                >
                  <CheckCheck className="w-3 h-3 mr-1" />
                  모두 읽음
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                asChild
                className="text-xs text-gray-600 hover:text-gray-700 hover:bg-gray-50"
              >
                <Link href="/notifications">
                  더보기
                  <ChevronRight className="w-3 h-3 mr-1" />
                </Link>
              </Button>
            </div>
          </div>
        </CardHeader>

        <Separator />

        {/* Notifications List */}
        <CardContent className="p-0">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">새로운 알림이 없습니다</p>
            </div>
          ) : (
            <ScrollArea className="max-h-96">
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={onMarkAsRead}
                    onAction={handleAction}
                  />
                ))}
              </div>
            </ScrollArea>
          )}

          {/* Footer */}
          {notifications.length > 0 && (
            <>
              <Separator />
              <div className="p-3 text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="text-sm text-peach-600 hover:text-peach-700 hover:bg-peach-50 w-full"
                >
                  <Link href="/notifications">
                    모든 알림 보기
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export { NotificationDropdown };
