'use client';

import { useState } from 'react';
import { MoreHorizontal, Edit, Trash2, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { canEditContent, canDeleteContent } from '@/lib/auth';
import { UserRole } from '@/types';
import ReportDialog from './ReportDialog';

interface ContentActionsProps {
  contentType: 'post' | 'comment' | 'closet' | 'closet_item_detail' | 'similar_item' | 'announcement';
  contentId: string;
  contentAuthorId: string;
  currentUserId?: string;
  currentUserRole?: UserRole;
  onEdit?: () => void;
  onDelete?: () => Promise<void>;
  className?: string;
}

export function ContentActions({
  contentType,
  contentId,
  contentAuthorId,
  currentUserId,
  currentUserRole = 'general',
  onEdit,
  onDelete,
  className
}: ContentActionsProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Check if user has permission to edit or delete
  const canEdit = currentUserId && canEditContent(
    currentUserRole,
    currentUserId,
    contentAuthorId,
    contentType
  );

  const canDelete = currentUserId && canDeleteContent(
    currentUserRole,
    currentUserId,
    contentAuthorId,
    contentType
  );

  // Check if user can report (logged in and not the author, but not for closet items, closet item details, similar items, or announcements)
  const canReport = currentUserId && currentUserId !== contentAuthorId && contentType !== 'closet' && contentType !== 'closet_item_detail' && contentType !== 'similar_item' && contentType !== 'announcement';

  // Don't render if user has no permissions
  if (!canEdit && !canDelete && !canReport) {
    return null;
  }

  const handleDelete = async () => {
    if (!onDelete) return;
    
    setIsDeleting(true);
    try {
      await onDelete();
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getContentTypeLabel = () => {
    switch (contentType) {
      case 'post': return '게시글';
      case 'comment': return '댓글';
      case 'closet': return '옷장 아이템';
      case 'closet_item_detail': return '착용 아이템';
      case 'similar_item': return '유사 아이템';
      case 'announcement': return '공지사항';
      default: return '콘텐츠';
    }
  };

  const getReportTargetType = (): 'post' | 'closet_item' | 'comment' | 'user' => {
    switch (contentType) {
      case 'post': return 'post';
      case 'comment': return 'comment';
      case 'closet': return 'closet_item';
      case 'closet_item_detail': return 'closet_item'; // Treat closet item details as closet items for reporting
      case 'similar_item': return 'closet_item'; // Treat similar items as closet items for reporting
      case 'announcement': return 'post'; // Treat announcements as posts for reporting
      default: return 'post';
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`h-8 w-8 p-0 ${className}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canEdit && onEdit && (
            <DropdownMenuItem onClick={onEdit}>
              <Edit className="mr-2 h-4 w-4" />
              수정
            </DropdownMenuItem>
          )}
          {canDelete && onDelete && (
            <DropdownMenuItem 
              onClick={() => setIsDeleteDialogOpen(true)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              삭제
            </DropdownMenuItem>
          )}
          {canReport && (
            <ReportDialog
              type="report"
              targetId={contentId}
              targetType={getReportTargetType()}
            >
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Flag className="mr-2 h-4 w-4" />
                신고
              </DropdownMenuItem>
            </ReportDialog>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {getContentTypeLabel()} 삭제
            </AlertDialogTitle>
            <AlertDialogDescription>
              이 {getContentTypeLabel().toLowerCase()}을(를) 삭제하시겠습니까? 
              이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              취소
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? '삭제 중...' : '삭제'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}