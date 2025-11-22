'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

const Breadcrumb = ({ items, className }: BreadcrumbProps) => {
  return (
    <nav 
      aria-label="페이지 경로" 
      className={cn("mb-4 sm:mb-6", className)}
      role="navigation"
    >
      <ol className="flex items-center space-x-1 sm:space-x-2 text-sm text-muted-foreground">
        {/* Home link */}
        <li>
          <Link
            href="/"
            className="flex items-center hover:text-peach-500 transition-colors duration-200"
            aria-label="홈으로 이동"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">홈</span>
          </Link>
        </li>
        
        {items.length > 0 && (
          <li>
            <ChevronRight className="w-4 h-4 text-muted-foreground/50" aria-hidden="true" />
          </li>
        )}
        
        {items.map((item, index) => (
          <React.Fragment key={index}>
            <li>
              {item.href && index < items.length - 1 ? (
                <Link
                  href={item.href}
                  className="hover:text-peach-500 transition-colors duration-200"
                  aria-label={`${item.label}로 이동`}
                >
                  {item.label}
                </Link>
              ) : (
                <span 
                  className="text-foreground font-medium"
                  aria-current={index === items.length - 1 ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
            
            {index < items.length - 1 && (
              <li>
                <ChevronRight className="w-4 h-4 text-muted-foreground/50" aria-hidden="true" />
              </li>
            )}
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;