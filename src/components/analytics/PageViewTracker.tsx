'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView } from '@/lib/analytics';

// Map routes to community sections for analytics
function getPageSection(pathname: string): 'community' | 'closet' | 'course' | 'profile' | 'admin' | 'home' {
  if (pathname.startsWith('/community')) return 'community';
  if (pathname.startsWith('/closet')) return 'closet';
  if (pathname.startsWith('/course')) return 'course';
  if (pathname.startsWith('/profile')) return 'profile';
  if (pathname.startsWith('/admin')) return 'admin';
  return 'home';
}

// Generate page title from pathname
function getPageTitle(pathname: string, searchParams: URLSearchParams): string {
  const section = getPageSection(pathname);
  const baseDomain = '가요이 팬카페 - Yoiki Fancafe';
  
  // Handle dynamic routes and specific pages
  if (pathname === '/') return `${baseDomain} | 홈`;
  if (pathname === '/community') return `커뮤니티 | ${baseDomain}`;
  if (pathname === '/closet') return `옷장 (Closet) | ${baseDomain}`;
  if (pathname === '/course') return `코스 | ${baseDomain}`;
  if (pathname === '/announcements') return `공지사항 | ${baseDomain}`;
  if (pathname === '/search') {
    const query = searchParams.get('q');
    return query ? `검색: ${query} | ${baseDomain}` : `검색 | ${baseDomain}`;
  }
  if (pathname === '/write') return `글쓰기 | ${baseDomain}`;
  if (pathname === '/saved') return `저장된 글 | ${baseDomain}`;
  if (pathname === '/saved/closet') return `저장된 옷장 | ${baseDomain}`;
  if (pathname === '/profile') return `프로필 | ${baseDomain}`;
  if (pathname === '/admin') return `관리자 | ${baseDomain}`;
  if (pathname === '/sign-in') return `로그인 | ${baseDomain}`;
  if (pathname === '/sign-up') return `회원가입 | ${baseDomain}`;
  
  // Handle dynamic routes
  if (pathname.match(/^\/community\/[^/]+$/)) return `커뮤니티 글 | ${baseDomain}`;
  if (pathname.match(/^\/closet\/[^/]+$/)) return `옷장 아이템 | ${baseDomain}`;
  if (pathname.match(/^\/profile\/[^/]+$/)) return `사용자 프로필 | ${baseDomain}`;
  
  // Fallback
  const sectionName = {
    community: '커뮤니티',
    closet: '옷장',
    course: '코스',
    profile: '프로필',
    admin: '관리자',
    home: '홈',
  }[section];
  
  return `${sectionName} | ${baseDomain}`;
}

export default function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Track page view when route changes
    const section = getPageSection(pathname);
    const pageTitle = getPageTitle(pathname, searchParams);
    const pageLocation = `${window.location.origin}${pathname}${
      searchParams.toString() ? `?${searchParams.toString()}` : ''
    }`;

    // Add a small delay to ensure the page has loaded
    const timer = setTimeout(() => {
      trackPageView({
        action: 'navigate',
        page_location: pageLocation,
        page_title: pageTitle,
        section: section,
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  // This component doesn't render anything
  return null;
}