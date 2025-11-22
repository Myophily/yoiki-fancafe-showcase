import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, MessageSquare, Image } from 'lucide-react';
import { LikeIcon } from '@/components/ui/like-icon';
import { formatListTime } from '@/lib/time';
import { ContentActions } from '@/components/common/ContentActions';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import PostEditModal from '@/components/modals/PostEditModal';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/api';

interface PostCardProps {
  post: {
    id: string | number;
    title: string;
    images?: string[];
    author?: { 
      id?: string;
      displayName?: string; 
      username?: string; 
    };
    authorId?: string;
    createdAt?: string | Date;
    timeAgo?: string;
    viewCount?: number;
    likeCount?: number;
    commentCount?: number;
  };
  index: number;
  totalCount: number;
  href: string;
  onPostUpdate?: () => void;
}

const PostCard = ({ post, index, totalCount, href, onPostUpdate }: PostCardProps) => {
  const { user, userRole } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete post');
      }

      toast.success('게시글이 삭제되었습니다');
      onPostUpdate?.();
    } catch (error) {
      console.error('Failed to delete post:', error);
      toast.error('게시글 삭제에 실패했습니다');
    }
  };

  const authorId = post.authorId || post.author?.id;

  return (
    <div className={`relative p-3 sm:p-4 hover:bg-peach-50/50 transition-colors ${index < totalCount - 1 ? 'border-b border-peach-100' : ''}`}>
      {/* Content Actions - positioned absolutely in top right */}
      <div className="absolute top-2 right-2 z-10">
        <ContentActions
          contentType="post"
          contentId={post.id.toString()}
          contentAuthorId={authorId || ''}
          currentUserId={user?.id}
          currentUserRole={userRole}
          onEdit={handleEdit}
          onDelete={handleDelete}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        />
      </div>

      {/* Main Content - wrapped in Link */}
      <Link 
        href={href}
        className="block group"
      >
        <div className="flex gap-3 sm:gap-4">
          {/* Image Thumbnail */}
          <div className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20">
            {post.images && post.images.length > 0 ? (
              <img
                src={post.images[0]}
                alt={post.title}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-peach-100 to-rose-100 rounded-lg flex items-center justify-center">
                <Image className="w-4 h-4 sm:w-6 sm:h-6 text-peach-400" />
              </div>
            )}
          </div>
          
          {/* Content Area */}
          <div className="flex-1 min-w-0 pr-8">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1 mb-2 sm:mb-0">
                <h3 className="font-medium text-sm sm:text-base text-foreground mb-2 leading-tight hover:text-peach-600 transition-colors truncate">
                  {post.title}
                </h3>
                <div className="flex items-center space-x-3 sm:space-x-4 text-xs text-muted-foreground">
                  <span className="truncate">
                    {post.author?.displayName || post.author?.username || 'Unknown'}
                  </span>
                  <span className="flex-shrink-0">
                    {post.createdAt ? formatListTime(post.createdAt) : (post.timeAgo || '시간 정보 없음')}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-3 sm:space-x-3 text-xs text-muted-foreground sm:ml-4">
                <div className="flex items-center">
                  <Eye className="w-3 h-3 mr-1" />
                  {post.viewCount || 0}
                </div>
                <div className="flex items-center">
                  <LikeIcon className="mr-1" size="sm" state="default" />
                  {post.likeCount || 0}
                </div>
                <div className="flex items-center">
                  <MessageSquare className="w-3 h-3 mr-1" />
                  {post.commentCount || 0}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>

      {/* Edit Modal */}
      <PostEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        postId={post.id.toString()}
        onSuccess={() => {
          setIsEditModalOpen(false);
          // Invalidate both the specific post and the posts list
          queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(parseInt(post.id.toString())) });
          queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
          onPostUpdate?.();
        }}
      />
    </div>
  );
};

export default PostCard;