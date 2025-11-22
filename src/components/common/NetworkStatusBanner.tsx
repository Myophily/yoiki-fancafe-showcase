'use client';

import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { useNetworkStatusMessage } from '@/hooks/useNetworkStatus';

const NetworkStatusBanner: React.FC = () => {
  const { message, statusType, isOnline } = useNetworkStatusMessage();

  if (!message) return null;

  const getIcon = () => {
    switch (statusType) {
      case 'offline':
        return <WifiOff className="w-4 h-4" />;
      case 'slow':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Wifi className="w-4 h-4" />;
    }
  };

  const getAlertClass = () => {
    switch (statusType) {
      case 'offline':
        return 'border-red-200 bg-red-50 text-red-800';
      case 'slow':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      default:
        return 'border-green-200 bg-green-50 text-green-800';
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 p-2">
      <Alert className={`max-w-sm mx-auto ${getAlertClass()}`}>
        <div className="flex items-center space-x-2">
          {getIcon()}
          <AlertDescription className="text-sm font-medium">
            {message}
          </AlertDescription>
        </div>
      </Alert>
    </div>
  );
};

export default NetworkStatusBanner;