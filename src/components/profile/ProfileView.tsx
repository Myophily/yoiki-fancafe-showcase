"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  User,
  Settings,
  Edit,
  MessageSquare,
  FileText,
  Shield,
  Bell,
  Megaphone,
  ShoppingBag,
} from "lucide-react";
import { LikeIcon } from "@/components/ui/like-icon";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/contexts/NotificationContext";
import { toast } from "sonner";
import { manualLogout } from "@/lib/logout";
import type { NotificationType } from "@/types";

function formatJoinDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return "알 수 없음";
    }
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch (error) {
    return "알 수 없음";
  }
}

interface ProfileUser {
  id: string;
  displayName: string;
  email?: string;
  avatar?: string;
  username?: string;
  bio?: string;
  createdAt?: string;
  role?: "admin" | "moderator" | "user";
}

interface ProfileViewProps {
  user: ProfileUser;
  isOwnProfile: boolean;
  myPosts?: Array<{
    id: number;
    title: string;
    timeAgo: string;
    views: number;
    likes: number;
    comments: number;
  }>;
  myComments?: Array<{
    id: number;
    postTitle: string;
    comment: string;
    timeAgo: string;
  }>;
}

export default function ProfileView({
  user,
  isOwnProfile,
  myPosts = [],
  myComments = [],
}: ProfileViewProps) {
  const router = useRouter();
  const isAdmin = user.role === "admin";
  const isModerator = user.role === "moderator";
  const { preferences, updatePreferences, isLoading } = useNotifications();

  // Notification type configurations with Korean labels
  const notificationTypes: Array<{
    type: NotificationType;
    label: string;
    icon: React.ComponentType<any>;
  }> = [
    {
      type: "POST_LIKE",
      label: "게시물 믓찌네",
      icon: (props: any) => <LikeIcon {...props} state="notification-red" />,
    },
    {
      type: "POST_COMMENT",
      label: "게시물 댓글",
      icon: MessageSquare,
    },
    {
      type: "COMMENT_REPLY",
      label: "댓글 답변",
      icon: MessageSquare,
    },
    {
      type: "WARDROBE_NEW",
      label: "새 옷장 아이템",
      icon: ShoppingBag,
    },
    {
      type: "ANNOUNCEMENT",
      label: "공지사항",
      icon: Megaphone,
    },
  ];

  const handleNotificationToggle = async (
    type: NotificationType,
    value: boolean
  ) => {
    try {
      // Ensure we have a base object for the preference, even if it's not yet in the state
      const currentSettings = preferences[type] || {
        enabled: true,
        inApp: true,
        email: false,
      };

      const updatedPreferences = {
        ...preferences,
        [type]: {
          enabled: value,
          inApp: value, // Keep inApp synced with enabled
          email: currentSettings.email, // Explicitly use the existing email value
        },
      };
      await updatePreferences(updatedPreferences);
    } catch (error) {
      console.error("Failed to update notification preference:", error);
      // The context will handle the rollback, so we just need to inform the user.
      toast.error("알림 설정 업데이트에 실패했습니다.");
    }
  };


  return (
    <div className="animate-fade-in max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Profile Header */}
      <Card className="cozy-shadow border-peach-100 bg-white/80 mb-6">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.displayName}
                className="w-20 h-20 mx-auto sm:mx-0 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 mx-auto sm:mx-0 bg-gradient-to-br from-peach-200 to-rose-200 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-peach-600" />
              </div>
            )}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                  {user.displayName}
                </h1>
                {(isAdmin || isModerator) && (
                  <Badge
                    variant={isAdmin ? "destructive" : "secondary"}
                    className="text-xs mx-auto sm:mx-0 w-fit"
                  >
                    <Shield className="w-3 h-3 mr-1" />
                    {isAdmin ? "관리자" : "운영자"}
                  </Badge>
                )}
              </div>
              {isOwnProfile && user.email && (
                <p className="text-muted-foreground text-sm sm:text-base">
                  {user.email}
                </p>
              )}
              {user.bio && (
                <p className="text-muted-foreground text-sm mt-2">{user.bio}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                가입일:{" "}
                {user.createdAt ? formatJoinDate(user.createdAt) : "알 수 없음"}
              </p>
            </div>
            {isOwnProfile && (
              <Button
                variant="outline"
                onClick={() => router.push("/user-profile")}
                className="border-peach-200 text-peach-600 hover:bg-peach-50 w-full sm:w-auto"
              >
                <Edit className="w-4 h-4 mr-2" />
                프로필 편집
              </Button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 sm:flex sm:space-x-8 text-sm">
            <div className="text-center">
              <div className="font-bold text-lg text-foreground">
                {myPosts.length}
              </div>
              <div className="text-muted-foreground">게시물</div>
            </div>
            {isOwnProfile && (
              <div className="text-center">
                <div className="font-bold text-lg text-foreground">
                  {myComments.length}
                </div>
                <div className="text-muted-foreground">댓글</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Content Tabs */}
      <Tabs defaultValue="posts" className="w-full">
        <TabsList
          className={`grid w-full ${
            isOwnProfile ? "grid-cols-3" : "grid-cols-1"
          } mb-6`}
        >
          <TabsTrigger value="posts" className="flex items-center">
            <FileText className="w-4 h-4 mr-2" />
            {isOwnProfile ? "내 게시물" : "게시물"}
          </TabsTrigger>
          {isOwnProfile && (
            <>
              <TabsTrigger value="comments" className="flex items-center">
                <MessageSquare className="w-4 h-4 mr-2" />내 댓글
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                설정
              </TabsTrigger>
            </>
          )}
        </TabsList>

        {/* Posts */}
        <TabsContent value="posts">
          {myPosts.length > 0 ? (
            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-0">
                {myPosts.map((post, index) => (
                  <div
                    key={post.id}
                    className={`relative p-3 sm:p-4 hover:bg-peach-50/50 transition-colors cursor-pointer ${
                      index < myPosts.length - 1
                        ? "border-b border-peach-100"
                        : ""
                    }`}
                  >
                    <div className="flex flex-col">
                      <h3 className="font-medium text-sm sm:text-base text-foreground mb-2 leading-tight hover:text-peach-600 transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{post.timeAgo}</span>
                        <div className="flex items-center space-x-3 sm:space-x-4">
                          <span>조회 {post.views}</span>
                          <span>좋아요 {post.likes}</span>
                          <span>댓글 {post.comments}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">
                  아직 작성한 게시물이 없습니다.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* My Comments (Only for own profile) */}
        {isOwnProfile && (
          <TabsContent value="comments">
            {myComments.length > 0 ? (
              <Card className="cozy-shadow border-peach-100 bg-white/80">
                <CardContent className="p-0">
                  {myComments.map((comment, index) => (
                    <div
                      key={comment.id}
                      className={`relative p-3 sm:p-4 hover:bg-peach-50/50 transition-colors cursor-pointer ${
                        index < myComments.length - 1
                          ? "border-b border-peach-100"
                          : ""
                      }`}
                    >
                      <div className="flex flex-col">
                        <div className="text-xs sm:text-sm text-muted-foreground mb-1">
                          {comment.postTitle}
                        </div>
                        <p className="text-sm sm:text-base text-foreground mb-2 line-clamp-2">
                          {comment.comment}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          {comment.timeAgo}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : (
              <Card className="cozy-shadow border-peach-100 bg-white/80">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    아직 작성한 댓글이 없습니다.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        )}

        {/* Settings (Only for own profile) */}
        {isOwnProfile && (
          <TabsContent value="settings" className="space-y-4">
            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Bell className="w-5 h-5 text-peach-500" />
                  <h3 className="font-medium text-foreground">알림 설정</h3>
                </div>
                <div className="space-y-6">
                  {notificationTypes.map((notificationType) => {
                    const IconComponent = notificationType.icon;
                    const preference = preferences[notificationType.type] || {
                      enabled: true,
                      inApp: true,
                      email: false,
                    };

                    return (
                      <div key={notificationType.type} className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <IconComponent className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm font-medium text-foreground">
                                  {notificationType.label}
                                </h4>
                                <Switch
                                  checked={preference.enabled}
                                  onCheckedChange={(checked) =>
                                    handleNotificationToggle(
                                      notificationType.type,
                                      checked
                                    )
                                  }
                                  disabled={isLoading}
                                  className="data-[state=checked]:bg-peach-500"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="cozy-shadow border-peach-100 bg-white/80">
              <CardContent className="p-6">
                <h3 className="font-medium text-foreground mb-4">계정 관리</h3>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full border-peach-200 text-peach-600 hover:bg-peach-50"
                    onClick={() => router.push("/user-profile")}
                  >
                    계정 정보 관리
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-gray-200 text-gray-600 hover:bg-gray-50"
                    onClick={() => manualLogout("/")}
                    type="button"
                  >
                    로그아웃
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
