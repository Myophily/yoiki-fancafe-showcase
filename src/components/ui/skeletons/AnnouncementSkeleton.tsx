import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AnnouncementSkeletonProps {
  count?: number;
}

const AnnouncementSkeleton: React.FC<AnnouncementSkeletonProps> = ({ 
  count = 3 
}) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="hover-lift cozy-shadow border-peach-100 bg-white/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-2">
                {/* Title */}
                <Skeleton className="h-4 w-2/3 bg-peach-100" />
                
                {/* Date */}
                <Skeleton className="h-3 w-20 bg-peach-50" />
              </div>
              
              {/* Expand icon */}
              <Skeleton className="h-4 w-4 bg-peach-100 flex-shrink-0 ml-4" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default AnnouncementSkeleton;