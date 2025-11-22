'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { isDevelopment, getExternalServicesConfig } from '@/lib/env';

declare global {
  interface Window {
    gtag: (
      command: string,
      targetId: string,
      config?: Record<string, any>
    ) => void;
  }
}

export default function GoogleAnalytics() {
  const { analytics } = getExternalServicesConfig();
  const measurementId = analytics.measurementId;

  useEffect(() => {
    // Only run on client-side in production
    if (typeof window === 'undefined' || !analytics.enabled || !measurementId) {
      return;
    }

    // Don't initialize in development
    if (process.env.NODE_ENV === 'development') {
      return;
    }

    // Initialize gtag with config
    if (window.gtag) {
      window.gtag('config', measurementId, {
        // Privacy settings for Korean compliance
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        // Performance settings
        send_page_view: true,
        // Custom dimensions for fan cafe analytics
        custom_map: {
          custom_dimension_1: 'user_role',
          custom_dimension_2: 'content_type',
          custom_dimension_3: 'community_section',
        },
      });
    }
  }, [measurementId, analytics.enabled]);

  // Don't render if analytics is disabled or measurement ID is missing
  if (!analytics.enabled || !measurementId) {
    return null;
  }

  return (
    <>
      {/* Google Analytics - Only in production */}
      {process.env.NODE_ENV === 'production' && (
        <>
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
            id="google-analytics-script"
          />
          <Script
            id="google-analytics-config"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                
                // Configure Google Analytics with privacy settings
                gtag('config', '${measurementId}', {
                  // Privacy compliance for Korean users
                  anonymize_ip: true,
                  allow_google_signals: false,
                  allow_ad_personalization_signals: false,
                  
                  // Performance settings
                  send_page_view: true,
                  cookie_expires: 63072000, // 2 years
                  
                  // Custom settings for fan community
                  site_speed_sample_rate: 10,
                  custom_map: {
                    'custom_dimension_1': 'user_role',
                    'custom_dimension_2': 'content_type', 
                    'custom_dimension_3': 'community_section'
                  }
                });
                
                // Set default user properties for fan cafe
                gtag('config', '${measurementId}', {
                  user_properties: {
                    'user_type': 'fan_community_member',
                    'platform': 'yoiki_fancafe',
                    'language': 'ko'
                  }
                });
              `,
            }}
          />
        </>
      )}
    </>
  );
}