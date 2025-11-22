"use client";

import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Pin, Calendar, Loader2 } from "lucide-react";
import { useAnnouncements } from "@/hooks/api";
import ErrorRetryButton from "@/components/common/ErrorRetryButton";
import { ContentActions } from "@/components/common/ContentActions";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import AnnouncementEditModal from "@/components/modals/AnnouncementEditModal";

export default function Announcements() {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<any>(null);
  const { user, userRole } = useAuth();
  
  const {
    data: announcementsData,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useAnnouncements({});
  const announcements = announcementsData?.data || [];

  const pinnedAnnouncements = announcements.filter((ann) => ann.isPinned);
  const regularAnnouncements = announcements.filter((ann) => !ann.isPinned);

  const handleEdit = (announcement: any) => {
    setEditingAnnouncement(announcement);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (announcementId: string) => {
    try {
      const response = await fetch(`/api/announcements/${announcementId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete announcement');
      }

      toast.success('공지사항이 삭제되었습니다');
      refetch(); // Refresh the announcements list
    } catch (error) {
      console.error('Failed to delete announcement:', error);
      toast.error('공지사항 삭제에 실패했습니다');
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <Layout>
        <div className="animate-fade-in">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              공지사항
            </h1>
            <p className="text-muted-foreground">
              가요이 팬카페의 소식을 확인하세요
            </p>
          </div>

          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-peach-500" />
            <span className="ml-2 text-muted-foreground">
              공지사항을 불러오는 중...
            </span>
          </div>
        </div>
      </Layout>
    );
  }

  // Error state
  if (error) {
    return (
      <Layout>
        <div className="animate-fade-in">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              공지사항
            </h1>
            <p className="text-muted-foreground">
              가요이 팬카페의 소식을 확인하세요
            </p>
          </div>

          <Card className="border-red-100 bg-red-50/50">
            <CardContent className="p-6">
              <ErrorRetryButton
                error={error}
                onRetry={async () => {
                  await refetch();
                }}
                isRetrying={isRefetching}
                showErrorMessage={true}
              />
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-fade-in">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">공지사항</h1>
          <p className="text-muted-foreground">
            가요이 팬카페의 소식을 확인하세요
          </p>
        </div>

        {/* Pinned Announcements */}
        {pinnedAnnouncements.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center">
              <Pin className="w-5 h-5 mr-2 text-peach-500" />
              고정 공지
            </h2>
            <div className="space-y-4">
              {pinnedAnnouncements.map((announcement) => (
                <Card
                  key={announcement.id}
                  className="cozy-shadow border-peach-200 bg-gradient-to-r from-peach-50 to-rose-50 relative group"
                >
                  <CardContent className="p-6">
                    <div className="absolute top-2 right-2 z-10">
                      <ContentActions
                        contentType="announcement"
                        contentId={announcement.id.toString()}
                        contentAuthorId=""  // Announcements don't have explicit authors
                        currentUserId={user?.id}
                        currentUserRole={userRole}
                        onEdit={() => handleEdit(announcement)}
                        onDelete={() => handleDelete(announcement.id.toString())}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-lg text-foreground pr-8">
                        {announcement.title}
                      </h3>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(announcement.updatedAt).toLocaleDateString(
                          "ko-KR"
                        )}
                      </div>
                    </div>
                    <div
                      className="text-foreground leading-relaxed whitespace-pre-line"
                      style={{ whiteSpace: "pre-wrap" }}
                    >
                      {announcement.content || ""}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Regular Announcements */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">
            일반 공지
          </h2>
          {regularAnnouncements.length > 0 ? (
            <div className="space-y-4">
              {regularAnnouncements.map((announcement) => (
                <Card
                  key={announcement.id}
                  className="cozy-shadow border-peach-100 bg-white/80 hover-lift cursor-pointer relative group"
                >
                  <CardContent className="p-6">
                    <div className="absolute top-2 right-2 z-10">
                      <ContentActions
                        contentType="announcement"
                        contentId={announcement.id.toString()}
                        contentAuthorId=""  // Announcements don't have explicit authors
                        currentUserId={user?.id}
                        currentUserRole={userRole}
                        onEdit={() => handleEdit(announcement)}
                        onDelete={() => handleDelete(announcement.id.toString())}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-medium text-lg text-foreground pr-8">
                        {announcement.title}
                      </h3>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(announcement.updatedAt).toLocaleDateString(
                          "ko-KR"
                        )}
                      </div>
                    </div>
                    <div
                      className="text-foreground leading-relaxed whitespace-pre-line"
                      style={{ whiteSpace: "pre-wrap" }}
                    >
                      {announcement.content || ""}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            pinnedAnnouncements.length === 0 && (
              <Card className="border-peach-100 bg-white/80">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    현재 공지사항이 없습니다.
                  </p>
                </CardContent>
              </Card>
            )
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <AnnouncementEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        announcementId={editingAnnouncement?.id.toString() || ''}
        initialData={editingAnnouncement ? {
          title: editingAnnouncement.title,
          content: editingAnnouncement.content,
          isPinned: editingAnnouncement.isPinned
        } : undefined}
        onSuccess={() => {
          setIsEditModalOpen(false);
          refetch();
        }}
      />
    </Layout>
  );
}
