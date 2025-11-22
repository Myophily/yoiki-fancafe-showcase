import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface CourseCardSkeletonProps {
  count?: number;
}

const CourseCardSkeleton: React.FC<CourseCardSkeletonProps> = ({ 
  count = 6 
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="hover-lift cozy-shadow border-peach-100 bg-white/80">
          <CardContent className="p-0">
            {/* Image placeholder */}
            <div className="relative overflow-hidden rounded-t-lg">
              <Skeleton className="h-36 w-full bg-gradient-to-br from-peach-100 via-cream-100 to-rose-100" />
              
              {/* Duration badge */}
              <div className="absolute top-2 right-2">
                <Skeleton className="h-5 w-12 rounded-full bg-white/70" />
              </div>
            </div>
            
            {/* Content */}
            <div className="p-4 space-y-3">
              {/* Title */}
              <Skeleton className="h-4 w-3/4 bg-peach-100" />
              
              {/* Description */}
              <div className="space-y-1">
                <Skeleton className="h-3 w-full bg-peach-50" />
                <Skeleton className="h-3 w-2/3 bg-peach-50" />
              </div>
              
              {/* Footer */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-2">
                  <Skeleton className="h-4 w-4 bg-cream-100" />
                  <Skeleton className="h-3 w-12 bg-cream-100" />
                </div>
                
                <Skeleton className="h-3 w-16 bg-peach-50" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CourseCardSkeleton;