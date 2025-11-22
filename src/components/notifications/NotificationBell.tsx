"use client";

import React, { useState } from "react";
import { Bell, BellRing, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useNotifications } from "@/contexts/NotificationContext";
import { NotificationDropdown } from "./NotificationDropdown";
import type { NotificationBellProps } from "@/types";

const NotificationBell: React.FC<NotificationBellProps> = ({
  unreadCount: propUnreadCount,
  onOpen,
}) => {
  const {
    unreadCount: contextUnreadCount,
    isConnected,
    notifications,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Use prop count if provided, otherwise use context count
  const unreadCount =
    propUnreadCount !== undefined ? propUnreadCount : contextUnreadCount;
  const hasUnread = unreadCount > 0;

  const handleBellClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
    onOpen?.();
  };

  const handleDropdownClose = () => {
    setIsDropdownOpen(false);
  };

  // Connection status tooltip
  const getConnectionStatus = () => {
    if (!isConnected) {
      return {
        text: "알림 연결이 끊어짐",
        color: "text-red-500",
        icon: BellOff,
      };
    }
    return {
      text: hasUnread ? `${unreadCount}개의 읽지 않은 알림` : "새 알림 없음",
      color: hasUnread ? "text-peach-600" : "text-gray-600",
      icon: hasUnread ? BellRing : Bell,
    };
  };

  const status = getConnectionStatus();
  const StatusIcon = status.icon;

  return (
    <div className="relative">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`
              relative hover-lift transition-all duration-200
              ${
                hasUnread
                  ? "text-peach-600 hover:text-peach-700"
                  : "text-gray-600 hover:text-gray-700"
              }
              ${!isConnected ? "text-red-500 hover:text-red-600" : ""}
            `}
            onClick={handleBellClick}
            aria-label={`알림 ${
              hasUnread ? `(${unreadCount}개 읽지 않음)` : ""
            }`}
          >
            <div className="relative">
              <StatusIcon
                className={`
                  w-5 h-5 transition-all duration-200
                  ${hasUnread ? "animate-pulse" : ""}
                `}
              />

              {/* Unread count badge */}
              {hasUnread && (
                <Badge
                  variant="destructive"
                  className="
                    absolute -top-2 -right-2 
                    min-w-[18px] h-[18px] 
                    text-xs px-1 py-0
                    flex items-center justify-center
                    bg-gradient-to-r from-peach-500 to-rose-500
                    border-2 border-white
                    shadow-sm
                    animate-scale-in
                  "
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Badge>
              )}

              {/* Connection indicator */}
              {!isConnected && (
                <div
                  className="
                  absolute -bottom-1 -right-1
                  w-3 h-3 
                  bg-red-500 
                  rounded-full 
                  border-2 border-white
                  animate-pulse
                "
                />
              )}

              {/* Active indicator when connected and has unread */}
              {isConnected && hasUnread && (
                <div
                  className="
                  absolute -bottom-1 -right-1
                  w-3 h-3 
                  bg-gradient-to-r from-peach-400 to-rose-400
                  rounded-full 
                  border-2 border-white
                  animate-pulse
                "
                />
              )}
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-sm">
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-4 h-4 ${status.color}`} />
            {status.text}
          </div>
        </TooltipContent>
      </Tooltip>

      {/* Notification Dropdown */}
      <NotificationDropdown
        notifications={notifications.slice(0, 10)} // Show latest 10 notifications
        isOpen={isDropdownOpen}
        onClose={handleDropdownClose}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
      />
    </div>
  );
};

export default NotificationBell;
