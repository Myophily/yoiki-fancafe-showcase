import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface PostCardSkeletonProps {
  showImage?: boolean;
  compact?: boolean;
}

const PostCardSkeleton: React.FC<PostCardSkeletonProps> = ({ 
  showImage = true, 
  compact = false 
}) => {
  return (
    <Card className="hover-lift cozy-shadow border-peach-100 bg-white/80">
      <CardContent className={compact ? "p-4" : "p-6"}>
        <div className="space-y-3">
          {/* Title */}
          <Skeleton className="h-5 w-3/4 bg-peach-100" />
          
          {/* Subtitle/excerpt */}
          {!compact && (
            <>
              <Skeleton className="h-4 w-full bg-peach-50" />
              <Skeleton className="h-4 w-2/3 bg-peach-50" />
            </>
          )}
          
          {/* Image placeholder */}
          {showImage && (
            <div className="mt-4">
              <Skeleton className="h-48 w-full rounded-lg bg-gradient-to-r from-peach-100 to-cream-100" />
            </div>
          )}
          
          {/* Footer info */}
          <div className="flex items-center justify-between pt-3">
            <div className="flex items-center space-x-2">
              {/* Avatar */}
              <Skeleton className="h-6 w-6 rounded-full bg-peach-100" />
              {/* Author name */}
              <Skeleton className="h-4 w-16 bg-peach-50" />
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Stats */}
              <Skeleton className="h-4 w-12 bg-peach-50" />
              <Skeleton className="h-4 w-12 bg-peach-50" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PostCardSkeleton;