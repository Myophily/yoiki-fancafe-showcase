import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ClosetCardSkeletonProps {
  variant?: 'grid' | 'list';
}

const ClosetCardSkeleton: React.FC<ClosetCardSkeletonProps> = ({ 
  variant = 'grid' 
}) => {
  if (variant === 'list') {
    return (
      <Card className="hover-lift cozy-shadow border-peach-100 bg-white/80">
        <CardContent className="p-4">
          <div className="flex space-x-4">
            {/* Image */}
            <Skeleton className="h-20 w-20 rounded-lg bg-gradient-to-r from-peach-100 to-rose-100 flex-shrink-0" />
            
            {/* Content */}
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4 bg-peach-100" />
              <Skeleton className="h-3 w-1/2 bg-peach-50" />
              <div className="flex items-center space-x-2">
                <Skeleton className="h-3 w-12 bg-cream-100" />
                <Skeleton className="h-3 w-12 bg-cream-100" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover-lift cozy-shadow border-peach-100 bg-white/80 group">
      <CardContent className="p-0">
        {/* Image placeholder */}
        <div className="relative overflow-hidden rounded-t-lg">
          <Skeleton className="h-48 w-full bg-gradient-to-br from-peach-100 via-cream-100 to-rose-100" />
          
          {/* Overlay elements */}
          <div className="absolute top-2 right-2 flex space-x-1">
            <Skeleton className="h-6 w-6 rounded-full bg-white/50" />
            <Skeleton className="h-6 w-6 rounded-full bg-white/50" />
          </div>
          
          {/* Season tag */}
          <div className="absolute top-2 left-2">
            <Skeleton className="h-5 w-12 rounded-full bg-white/70" />
          </div>
        </div>
        
        {/* Content */}
        <div className="p-4 space-y-2">
          {/* Title */}
          <Skeleton className="h-4 w-3/4 bg-peach-100" />
          
          {/* Description */}
          <Skeleton className="h-3 w-full bg-peach-50" />
          <Skeleton className="h-3 w-2/3 bg-peach-50" />
          
          {/* Footer */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-1">
              <Skeleton className="h-4 w-4 rounded-full bg-cream-100" />
              <Skeleton className="h-3 w-8 bg-cream-100" />
            </div>
            
            <Skeleton className="h-3 w-12 bg-peach-50" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ClosetCardSkeleton;