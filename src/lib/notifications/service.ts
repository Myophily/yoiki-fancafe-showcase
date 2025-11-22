import {
  notificationOperations,
  notificationPreferencesOperations,
  userOperations,
} from "@/lib/db/operations";
import type { NotificationType } from "@/types";

// Import SSE functions (will be available at runtime)
declare global {
  var sendNotificationToUser:
    | ((userId: string, notification: any) => void)
    | undefined;
  var broadcastNotification:
    | ((notification: any, targetUserIds?: string[]) => void)
    | undefined;
}

/**
 * Notification Service for creating and sending notifications
 */
export class NotificationService {
  /**
   * Create and send a notification to a specific user
   */
  static async createAndSendNotification({
    userId,
    type,
    title,
    message,
    data,
    actionUrl,
  }: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, any>;
    actionUrl?: string;
  }) {
    try {
      // Check if user has this notification type enabled
      const isEnabled =
        await notificationPreferencesOperations.isPreferenceEnabled(
          userId,
          type
        );
      if (!isEnabled) {
        return null;
      }

      // Create notification in database
      const notificationData = {
        userId,
        type,
        title,
        message,
        data: data ? JSON.stringify(data) : null,
        actionUrl: actionUrl || null,
        isRead: false,
      };

      const notification = await notificationOperations.createNotification(
        notificationData
      );

      // Clean up old notifications to keep only the most recent 30
      try {
        await notificationOperations.cleanupUserNotifications(userId, 30);
      } catch (cleanupError) {
        // Don't fail notification creation if cleanup fails
      }

      // Send via SSE if user is connected
      try {
        // Use global sendNotificationToUser function if available
        if (typeof globalThis.sendNotificationToUser === "function") {
          globalThis.sendNotificationToUser(userId, {
            id: notification.id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            data: notification.data ? JSON.parse(notification.data) : null,
            actionUrl: notification.actionUrl,
            isRead: notification.isRead,
            createdAt: notification.createdAt,
          });
        }
      } catch (sseError) {
        // Not a critical error - notification is still saved in database
      }

      return notification;
    } catch (error) {
      console.error("❌ Failed to create notification:", error);
      throw error;
    }
  }

  /**
   * Create and broadcast notification to multiple users
   */
  static async createAndBroadcastNotification({
    userIds,
    type,
    title,
    message,
    data,
    actionUrl,
  }: {
    userIds: string[];
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, any>;
    actionUrl?: string;
  }) {
    try {
      const results = [];

      for (const userId of userIds) {
        const notification = await this.createAndSendNotification({
          userId,
          type,
          title,
          message,
          data,
          actionUrl,
        });
        if (notification) {
          results.push(notification);
        }
      }

      return results;
    } catch (error) {
      console.error("❌ Failed to broadcast notification:", error);
      throw error;
    }
  }

  /**
   * Send notification for post likes
   */
  static async sendPostLikeNotification(
    postId: string,
    postTitle: string,
    postAuthorId: string,
    likerDisplayName: string
  ) {
    return this.createAndSendNotification({
      userId: postAuthorId,
      type: "POST_LIKE",
      title: "게시물 믓찌네",
      message: `${likerDisplayName}님: "${postTitle}" 믓찌네~!`,
      data: { postId, likerDisplayName },
      actionUrl: `/community/${postId}`,
    });
  }

  /**
   * Send notification for post comments
   */
  static async sendPostCommentNotification(
    postId: string,
    postTitle: string,
    postAuthorId: string,
    commenterDisplayName: string
  ) {
    return this.createAndSendNotification({
      userId: postAuthorId,
      type: "POST_COMMENT",
      title: "새 댓글",
      message: `${commenterDisplayName}님이 "${postTitle}" 게시물에 댓글을 달았습니다`,
      data: { postId, commenterDisplayName },
      actionUrl: `/community/${postId}`,
    });
  }

  /**
   * Send notification for comment replies
   */
  static async sendCommentReplyNotification(
    postId: string,
    postTitle: string,
    originalCommentAuthorId: string,
    replierDisplayName: string
  ) {
    return this.createAndSendNotification({
      userId: originalCommentAuthorId,
      type: "COMMENT_REPLY",
      title: "댓글 답변",
      message: `${replierDisplayName}님이 "${postTitle}" 게시물에서 회원님의 댓글에 답변했습니다`,
      data: { postId, replierDisplayName },
      actionUrl: `/community/${postId}`,
    });
  }

  /**
   * Send notification for closet item likes - DISABLED
   * Closet like notifications have been removed per requirements
   */
  static async sendClosetLikeNotification(
    closetItemId: string,
    closetItemTitle: string,
    likerDisplayName: string
  ) {
    return null;
  }

  /**
   * Send notification for closet item comments - DISABLED
   * Closet comment notifications have been removed per requirements
   */
  static async sendClosetCommentNotification(
    closetItemId: string,
    closetItemTitle: string,
    commenterDisplayName: string
  ) {
    return null;
  }

  /**
   * Send new wardrobe item notification to all users
   */
  static async sendWardrobeNewNotification(
    wardrobeItemId: string,
    wardrobeItemTitle: string,
    userIds: string[]
  ) {
    return this.createAndBroadcastNotification({
      userIds,
      type: "WARDROBE_NEW",
      title: "새 옷장 아이템",
      message: `새 옷장 아이템이 추가되었습니다: ${wardrobeItemTitle}`,
      data: { wardrobeItemId },
      actionUrl: `/closet/${wardrobeItemId}`,
    });
  }

  /**
   * Send announcement notification to all users
   */
  static async sendAnnouncementNotification(
    announcementId: string,
    announcementTitle: string,
    userIds: string[]
  ) {
    return this.createAndBroadcastNotification({
      userIds,
      type: "ANNOUNCEMENT",
      title: "새 공지사항",
      message: `새 공지사항이 등록되었습니다: ${announcementTitle}`,
      data: { announcementId },
      actionUrl: `/announcements`,
    });
  }

  /**
   * Send system alert notification
   */
  static async sendSystemAlertNotification(
    userId: string,
    alertTitle: string,
    alertMessage: string,
    actionUrl?: string
  ) {
    return this.createAndSendNotification({
      userId,
      type: "SYSTEM_ALERT",
      title: alertTitle,
      message: alertMessage,
      actionUrl,
    });
  }

  /**
   * Send moderation action notification
   */
  static async sendModerationActionNotification(
    userId: string,
    action: string,
    reason: string,
    contentType: string,
    contentId: string
  ) {
    return this.createAndSendNotification({
      userId,
      type: "MODERATION_ACTION",
      title: "관리 조치 알림",
      message: `귀하의 ${contentType}에 대해 ${action} 조치가 취해졌습니다. 사유: ${reason}`,
      data: { action, reason, contentType, contentId },
    });
  }

  /**
   * Send affiliate inquiry response notification
   */
  static async sendAffiliateResponseNotification(
    userId: string,
    itemName: string,
    inquiryId: string
  ) {
    return this.createAndSendNotification({
      userId,
      type: "AFFILIATE_RESPONSE",
      title: "구매링크 문의 답변",
      message: `"${itemName}" 아이템에 대한 구매링크 문의에 답변이 등록되었습니다`,
      data: { itemName, inquiryId },
      actionUrl: `/affiliate-inquiries/${inquiryId}`,
    });
  }

  /**
   * Send report status update notification
   */
  static async sendReportStatusUpdateNotification(
    userId: string,
    reportId: string,
    status: string,
    reviewNotes?: string
  ) {
    return this.createAndSendNotification({
      userId,
      type: "REPORT_STATUS_UPDATE",
      title: "신고 처리 결과",
      message: `귀하의 신고가 ${status} 처리되었습니다${
        reviewNotes ? `. ${reviewNotes}` : ""
      }`,
      data: { reportId, status, reviewNotes },
    });
  }

  /**
   * Send new report notification to moderators and admins
   */
  static async sendNewReportNotification(
    reportId: string,
    reportType: string,
    reportReason: string,
    reportedContentTitle?: string
  ) {
    try {
      // Get moderators and admins
      const moderatorsAndAdmins = await userOperations.getUsersByRoles([
        "admin",
        "moderator",
      ]);

      if (moderatorsAndAdmins.length === 0) {
        return [];
      }

      const userIds = moderatorsAndAdmins.map((user) => user.id);
      const contentTitle = reportedContentTitle || "콘텐츠";

      return this.createAndBroadcastNotification({
        userIds,
        type: "SYSTEM_ALERT",
        title: "새 신고 접수",
        message: `새 신고가 접수되었습니다: ${contentTitle} (${reportReason})`,
        data: { reportId, reportType, reportReason, reportedContentTitle },
        actionUrl: "/admin?tab=reports",
      });
    } catch (error) {
      console.error("❌ Failed to send new report notification:", error);
      throw error;
    }
  }

  /**
   * Send new affiliate inquiry notification to admins only
   */
  static async sendNewAffiliateInquiryNotification(
    inquiryId: string,
    itemName: string,
    inquirerDisplayName: string
  ) {
    try {
      // Get admins only
      const admins = await userOperations.getUsersByRole("admin");

      if (admins.length === 0) {
        return [];
      }

      const userIds = admins.map((user) => user.id);

      return this.createAndBroadcastNotification({
        userIds,
        type: "SYSTEM_ALERT",
        title: "새 제휴 문의",
        message: `${inquirerDisplayName}님이 "${itemName}" 아이템에 대한 제휴 문의를 보냈습니다`,
        data: { inquiryId, itemName, inquirerDisplayName },
        actionUrl: "/admin?tab=affiliate",
      });
    } catch (error) {
      console.error(
        "❌ Failed to send new affiliate inquiry notification:",
        error
      );
      throw error;
    }
  }

  /**
   * Get notification statistics
   */
  static async getNotificationStats(userId: string) {
    try {
      const unreadCount = await notificationOperations.getUnreadCount(userId);
      const preferences =
        await notificationPreferencesOperations.getUserPreferences(userId);

      return {
        unreadCount,
        totalPreferences: preferences.length,
        enabledPreferences: preferences.filter((p) => p.enabled).length,
      };
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("❌ Failed to get notification stats:", error);
      }
      return { unreadCount: 0, totalPreferences: 0, enabledPreferences: 0 };
    }
  }
}
