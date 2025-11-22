'use client';

import { useState, useEffect } from 'react';

export interface NetworkStatus {
  isOnline: boolean;
  isSlowConnection: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
}

/**
 * Hook to monitor network status and connection quality
 */
export function useNetworkStatus(): NetworkStatus {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: typeof window !== 'undefined' && typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSlowConnection: false
  });

  useEffect(() => {
    if (typeof window === 'undefined') return () => {};

    const updateNetworkStatus = () => {
      const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
      let isSlowConnection = false;
      let effectiveType: string | undefined;
      let downlink: number | undefined;
      let rtt: number | undefined;

      // Check for Network Information API support
      if ('connection' in navigator) {
        const connection = (navigator as any).connection;
        effectiveType = connection.effectiveType;
        downlink = connection.downlink;
        rtt = connection.rtt;
        
        // Consider connection slow if effective type is '2g' or 'slow-2g'
        // or if downlink is less than 1 Mbps or RTT is greater than 1000ms
        isSlowConnection = 
          effectiveType === '2g' || 
          effectiveType === 'slow-2g' ||
          (downlink !== undefined && downlink < 1) ||
          (rtt !== undefined && rtt > 1000);
      }

      setNetworkStatus({
        isOnline,
        isSlowConnection,
        effectiveType,
        downlink,
        rtt
      });
    };

    // Initial check
    updateNetworkStatus();

    // Listen for online/offline events
    const handleOnline = () => updateNetworkStatus();
    const handleOffline = () => updateNetworkStatus();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for connection changes if supported
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      connection.addEventListener('change', updateNetworkStatus);
      
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        connection.removeEventListener('change', updateNetworkStatus);
      };
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return networkStatus;
}

/**
 * Hook that provides network status with user-friendly messages in Korean
 */
export function useNetworkStatusMessage() {
  const networkStatus = useNetworkStatus();

  const getMessage = (): string | null => {
    if (!networkStatus.isOnline) {
      return '인터넷 연결이 끊어졌습니다';
    }
    
    if (networkStatus.isSlowConnection) {
      if (networkStatus.effectiveType === '2g' || networkStatus.effectiveType === 'slow-2g') {
        return '네트워크 연결이 느립니다 (2G)';
      }
      return '네트워크 연결이 느립니다';
    }
    
    return null;
  };

  const getStatusType = (): 'offline' | 'slow' | 'online' => {
    if (!networkStatus.isOnline) return 'offline';
    if (networkStatus.isSlowConnection) return 'slow';
    return 'online';
  };

  return {
    ...networkStatus,
    message: getMessage(),
    statusType: getStatusType()
  };
}