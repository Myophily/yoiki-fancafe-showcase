'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { updateAnalyticsConsent, initializeConsent } from '@/lib/analytics';
import { getExternalServicesConfig, isDevelopment } from '@/lib/env';
import { X, Shield, Eye, Settings } from 'lucide-react';

const CONSENT_STORAGE_KEY = 'yoiki-analytics-consent';
const CONSENT_VERSION = '1.0';

interface ConsentData {
  analytics: boolean;
  version: string;
  timestamp: number;
}

export default function ConsentBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { analytics } = getExternalServicesConfig();

  useEffect(() => {
    // Don't show banner in development or if analytics is disabled
    if (isDevelopment() || !analytics.enabled) {
      return;
    }

    // Initialize consent defaults before checking stored consent
    initializeConsent();

    // Check if consent has been given
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored) {
      try {
        const consentData: ConsentData = JSON.parse(stored);
        // Check if consent is current version
        if (consentData.version === CONSENT_VERSION) {
          updateAnalyticsConsent(consentData.analytics);
          return;
        }
      } catch (error) {
        console.error('Error parsing consent data:', error);
      }
    }

    // Show banner if no valid consent found
    setShowBanner(true);
  }, [analytics.enabled]);

  const handleConsent = (analyticsConsent: boolean) => {
    const consentData: ConsentData = {
      analytics: analyticsConsent,
      version: CONSENT_VERSION,
      timestamp: Date.now(),
    };

    // Store consent
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consentData));
    
    // Update analytics
    updateAnalyticsConsent(analyticsConsent);
    
    // Hide banner
    setShowBanner(false);
  };

  if (!showBanner || isDevelopment() || !analytics.enabled) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur-sm border-t">
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-peach-500" />
                <h3 className="font-semibold text-gray-900">
                  쿠키 및 데이터 수집 동의
                </h3>
                <Badge variant="outline" className="text-xs">
                  필수
                </Badge>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">
                가요이 팬카페는 서비스 개선을 위해 익명화된 사용 통계를 수집합니다. 
                개인 정보는 수집하지 않으며, 언제든지 설정을 변경할 수 있습니다.
              </p>

              {showDetails && (
                <div className="bg-gray-50 rounded-lg p-3 mb-3 text-xs text-gray-600">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    수집되는 정보
                  </h4>
                  <ul className="space-y-1 list-disc list-inside pl-2">
                    <li>페이지 방문 통계 (IP 주소는 익명화됨)</li>
                    <li>콘텐츠 상호작용 (좋아요, 댓글, 공유)</li>
                    <li>기술적 정보 (브라우저, 기기 유형)</li>
                    <li>오류 발생 시 디버깅 정보</li>
                  </ul>
                  <p className="mt-2 font-medium">
                    ❌ 개인 식별 정보, 이메일, 개인 메시지는 수집되지 않습니다.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  onClick={() => handleConsent(true)}
                  className="bg-peach-500 hover:bg-peach-600 text-white"
                  size="sm"
                >
                  동의함
                </Button>
                <Button
                  onClick={() => handleConsent(false)}
                  variant="outline"
                  size="sm"
                >
                  거부함
                </Button>
                <Button
                  onClick={() => setShowDetails(!showDetails)}
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  {showDetails ? '간단히 보기' : '자세히 보기'}
                </Button>
              </div>
            </div>

            <Button
              onClick={() => handleConsent(false)}
              variant="ghost"
              size="sm"
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              개인정보처리방침에 따라 수집된 데이터는 2년 후 자동 삭제됩니다. 
              대한민국 개인정보보호법 및 정보통신망법을 준수합니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}