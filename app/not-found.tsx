'use client';

import React from 'react';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

  return (
    <Layout>
      <div className="animate-fade-in min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="mb-8">
            <div className="text-9xl font-bold text-peach-300 mb-4">404</div>
            <h1 className="text-2xl font-bold text-foreground mb-2">페이지를 찾을 수 없어요</h1>
            <p className="text-muted-foreground">
              요청하신 페이지가 존재하지 않거나 이동되었을 수 있어요.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild className="bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white">
              <Link href="/">
                <Home className="w-4 h-4 mr-2" />
                홈으로 가기
              </Link>
            </Button>
            <Button 
              variant="outline" 
              className="border-peach-200 text-peach-600 hover:bg-peach-50"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              이전 페이지로
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}