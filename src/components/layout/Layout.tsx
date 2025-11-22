
import React from 'react';
import Header from './Header';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 via-peach-50 to-rose-50">
      <Header />
      <main 
        id="main-content" 
        className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-7xl"
        role="main"
        aria-label="메인 콘텐츠"
      >
        {children}
      </main>
    </div>
  );
};

export default Layout;
