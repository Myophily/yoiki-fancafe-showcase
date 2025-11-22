'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { getErrorMessage, ApiError } from '@/lib/errors';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

interface ErrorRetryButtonProps {
  error: unknown;
  onRetry: () => void | Promise<void>;
  isRetrying?: boolean;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  className?: string;
  showErrorMessage?: boolean;
  retryText?: string;
}

const ErrorRetryButton: React.FC<ErrorRetryButtonProps> = ({
  error,
  onRetry,
  isRetrying = false,
  size = 'sm',
  variant = 'outline',
  className = '',
  showErrorMessage = true,
  retryText = '다시 시도'
}) => {
  const [isLocalRetrying, setIsLocalRetrying] = useState(false);
  const { isOnline, isSlowConnection } = useNetworkStatus();
  
  const errorMessage = getErrorMessage(error as ApiError);
  const isNetworkError = !isOnline || (error as ApiError)?.type === 'network';

  const handleRetry = async () => {
    if (isRetrying || isLocalRetrying) return;
    
    setIsLocalRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsLocalRetrying(false);
    }
  };

  const getRetryText = () => {
    if (isRetrying || isLocalRetrying) {
      return '재시도 중...';
    }
    
    if (isNetworkError && !isOnline) {
      return '연결 재시도';
    }
    
    if (isSlowConnection) {
      return '다시 시도 (느린 연결)';
    }
    
    return retryText;
  };

  const isDisabled = (isRetrying || isLocalRetrying) || (isNetworkError && !isOnline);

  return (
    <div className="space-y-2">
      {showErrorMessage && (
        <div className="flex items-start space-x-2 text-sm">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-medium">오류가 발생했습니다</p>
            <p className="text-red-600 text-xs">{errorMessage}</p>
            {isNetworkError && !isOnline && (
              <p className="text-red-600 text-xs mt-1">
                인터넷 연결을 확인한 후 다시 시도해주세요
              </p>
            )}
          </div>
        </div>
      )}
      
      <Button
        size={size}
        variant={variant}
        onClick={handleRetry}
        disabled={isDisabled}
        className={`${className} ${
          variant === 'outline' 
            ? 'border-red-200 text-red-700 hover:bg-red-50 disabled:text-red-400' 
            : ''
        }`}
      >
        <RefreshCw 
          className={`w-3 h-3 mr-1 ${(isRetrying || isLocalRetrying) ? 'animate-spin' : ''}`} 
        />
        {getRetryText()}
      </Button>
    </div>
  );
};

export default ErrorRetryButton;