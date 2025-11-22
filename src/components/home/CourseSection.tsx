import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Construction,ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const CourseSection = () => {
  return (
    <section className="mb-6 sm:mb-8" aria-labelledby="course-heading">
      <header className="flex items-center justify-between mb-3 sm:mb-4">
        <h2 id="course-heading" className="text-lg sm:text-xl font-bold text-foreground flex items-center">
          <span className="w-2 h-5 sm:h-6 bg-gradient-to-b from-peach-400 to-rose-400 rounded-full mr-2 sm:mr-3" aria-hidden="true"></span>
          가요이 여행 코스
        </h2>
        <Link href="/course" aria-label="모든 여행 코스 보기">
          <Button variant="ghost" className="text-peach-500 hover:text-peach-600 text-xs sm:text-sm">
            전체보기 <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" aria-hidden="true" />
          </Button>
        </Link>
      </header>
      <Card className="border-blue-100 bg-blue-50/50">
        <CardContent className="p-6 text-center">
          <Construction className="w-12 h-12 text-blue-500 mx-auto mb-4" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-blue-800">준비중입니다</h3>
          <p className="text-sm text-blue-600 mt-2">
            더 좋은 컨텐츠를 위해 열심히 준비하고 있어요. 조금만 기다려주세요!
          </p>
        </CardContent>
      </Card>
    </section>
  );
};

export default CourseSection;