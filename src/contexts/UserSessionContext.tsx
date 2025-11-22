"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { useUser } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useUserSync } from "@/hooks/useUserSync";
import { useProfileSync } from "@/hooks/useProfileSync";
import type { UserRole } from "@/types";

interface UserSession {
  // Authentication state
  isAuthenticated: boolean;
  isLoading: boolean;

  // User data
  userId?: string;
  email?: string;
  username?: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  role: UserRole;

  // Session state
  isOnline: boolean;
  lastSeen: Date;
  sessionId: string;

  // Sync state
  isSyncing: boolean;
  needsSync: boolean;
  syncError?: string;
  lastSyncTime?: Date;

  // Cached data
  cachedUserData?: any;
  cacheExpiry?: Date;
}

interface UserSessionContextType {
  session: UserSession;

  // Actions
  refreshSession: () => Promise<void>;
  clearSession: () => void;
  updateSessionData: (data: Partial<UserSession>) => void;

  // Sync actions
  forceSync: () => Promise<void>;

  // Utilities
  isSessionValid: () => boolean;
  getSessionAge: () => number;
}

const UserSessionContext = createContext<UserSessionContextType | null>(null);

// Session configuration
const SESSION_CONFIG = {
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
  syncInterval: 10 * 60 * 1000, // 10 minutes
  maxSessionAge: 24 * 60 * 60 * 1000, // 24 hours
  offlineTimeout: 30 * 1000, // 30 seconds
};

export function UserSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isSignedIn, isLoaded } = useUser();
  const {
    databaseUser,
    isSyncing,
    needsSync,
    syncError,
    manualSync,
    userData,
  } = useUserSync();
  const { isSyncing: isProfileSyncing } = useProfileSync();
  const queryClient = useQueryClient();

  // Session state
  const [session, setSession] = useState<UserSession>(() => {
    // Try to restore session from sessionStorage
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("user-session");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          return {
            ...parsed,
            lastSeen: new Date(parsed.lastSeen),
            cacheExpiry: parsed.cacheExpiry
              ? new Date(parsed.cacheExpiry)
              : undefined,
            isLoading: true, // Always start as loading
          };
        } catch {
          // Invalid stored session, create new one
        }
      }
    }

    return {
      isAuthenticated: false,
      isLoading: true,
      role: "general" as UserRole,
      isOnline:
        typeof window !== "undefined" && typeof navigator !== "undefined"
          ? navigator.onLine
          : true,
      lastSeen: new Date(),
      sessionId: generateSessionId(),
      isSyncing: false,
      needsSync: false,
    };
  });

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => {
      setSession((prev) => ({ ...prev, isOnline: true }));
      // Note: Manual sync will be triggered by other mechanisms when online
    };

    const handleOffline = () => {
      setSession((prev) => ({ ...prev, isOnline: false }));
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []); // Empty dependencies to prevent re-registration

  // Use refs to store values that don't need to trigger re-renders
  const lastUpdateRef = useRef<{
    userId?: string;
    email?: string;
    username?: string;
    displayName?: string;
    avatar?: string;
    bio?: string;
    role?: string;
    updatedAt?: any; // Can be Date, number, string, or undefined
  }>({});

  // Stabilize complex dependencies to prevent unnecessary re-renders
  const stableUserData = useMemo(
    () => ({
      email: userData?.email,
      username: userData?.username,
      displayName: userData?.displayName,
      profileImage: userData?.profileImage,
    }),
    [
      userData?.email,
      userData?.username,
      userData?.displayName,
      userData?.profileImage,
    ]
  );

  const stableDatabaseUser = useMemo(
    () => ({
      bio: databaseUser?.bio,
      role: databaseUser?.role,
      updatedAt: databaseUser?.updatedAt,
    }),
    [databaseUser?.bio, databaseUser?.role, databaseUser?.updatedAt]
  );

  // Update session when authentication state changes - with stabilized dependencies
  useEffect(() => {
    if (!isLoaded) return;

    // Check if core authentication state actually changed
    const currentUserId = user?.id;
    const currentEmail =
      stableUserData.email || user?.primaryEmailAddress?.emailAddress;
    const currentUsername = stableUserData.username || user?.username;
    const currentDisplayName = stableUserData.displayName || user?.fullName;
    const currentAvatar = stableUserData.profileImage || user?.imageUrl;
    const currentBio = stableDatabaseUser.bio;
    const currentRole = stableDatabaseUser.role;
    const currentUpdatedAt = stableDatabaseUser.updatedAt;

    // Helper function to safely get timestamp from date-like value
    const getTimestamp = (dateValue: any): number | undefined => {
      if (!dateValue) return undefined;

      try {
        if (typeof dateValue === "number") {
          // SQLite timestamps are in seconds, convert to milliseconds if needed
          return dateValue > 1e10 ? dateValue : dateValue * 1000;
        }
        if (typeof dateValue === "string") {
          const parsed = parseInt(dateValue, 10);
          if (isNaN(parsed)) return undefined;
          // SQLite timestamps are in seconds, convert to milliseconds if needed
          return parsed > 1e10 ? parsed : parsed * 1000;
        }
        if (dateValue instanceof Date && !isNaN(dateValue.getTime())) {
          return dateValue.getTime();
        }
      } catch (error) {
        console.warn("Error converting date value:", error);
      }

      return undefined;
    };

    // Only update if core values actually changed
    const hasChanged =
      lastUpdateRef.current.userId !== currentUserId ||
      lastUpdateRef.current.email !== currentEmail ||
      lastUpdateRef.current.username !== currentUsername ||
      lastUpdateRef.current.displayName !== currentDisplayName ||
      lastUpdateRef.current.avatar !== currentAvatar ||
      lastUpdateRef.current.bio !== currentBio ||
      lastUpdateRef.current.role !== currentRole ||
      getTimestamp(lastUpdateRef.current.updatedAt) !==
        getTimestamp(currentUpdatedAt);

    if (!hasChanged && session.isAuthenticated === (isSignedIn && !!user)) {
      // No core changes detected and authentication state is stable - skip update
      return;
    }

    // Update ref with current values
    lastUpdateRef.current = {
      userId: currentUserId,
      email: currentEmail,
      username: currentUsername,
      displayName: currentDisplayName,
      avatar: currentAvatar,
      bio: currentBio,
      role: currentRole,
      updatedAt: currentUpdatedAt,
    };

    setSession((prevSession) => {
      const newSession: UserSession = {
        isAuthenticated: isSignedIn && !!user,
        isLoading: !isLoaded || isSyncing || isProfileSyncing,
        userId: currentUserId,
        email: currentEmail,
        username: currentUsername,
        displayName: currentDisplayName,
        avatar: currentAvatar,
        bio: currentBio,
        role:
          (currentRole === "user" ? "general" : (currentRole as UserRole)) ||
          "general",
        isOnline: prevSession.isOnline,
        lastSeen: new Date(),
        sessionId: prevSession.sessionId,
        isSyncing: isSyncing || isProfileSyncing,
        needsSync,
        syncError,
        lastSyncTime: (() => {
          const timestamp = getTimestamp(currentUpdatedAt);
          return timestamp ? new Date(timestamp) : undefined;
        })(),
        cachedUserData: userData,
        cacheExpiry: new Date(Date.now() + SESSION_CONFIG.cacheTimeout),
      };

      // Persist to sessionStorage
      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem(
            "user-session",
            JSON.stringify({
              ...newSession,
              // Don't persist functions or complex objects
              cachedUserData: undefined,
            })
          );
        } catch (error) {
          console.warn("Failed to persist session to storage:", error);
        }
      }

      return newSession;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isLoaded,
    isSignedIn,
    user?.id,
    user?.primaryEmailAddress?.emailAddress,
    user?.username,
    user?.fullName,
    user?.imageUrl,
    stableUserData,
    stableDatabaseUser,
    isSyncing,
    isProfileSyncing,
    needsSync,
    syncError,
    // Removed session.isAuthenticated and replaced userData/databaseUser with stable versions
  ]);

  // Separate useEffect for loading state management
  useEffect(() => {
    if (!isLoaded) return;

    // Only update loading states without changing core session data
    setSession((prevSession) => {
      const newIsLoading = !isLoaded || isSyncing || isProfileSyncing;
      const newIsSyncing = isSyncing || isProfileSyncing;

      // Only update if loading states actually changed
      if (
        prevSession.isLoading === newIsLoading &&
        prevSession.isSyncing === newIsSyncing &&
        prevSession.needsSync === needsSync &&
        prevSession.syncError === syncError
      ) {
        return prevSession; // No change needed
      }

      return {
        ...prevSession,
        isLoading: newIsLoading,
        isSyncing: newIsSyncing,
        needsSync,
        syncError,
      };
    });
  }, [isLoaded, isSyncing, isProfileSyncing, needsSync, syncError]);

  // Auto-refresh session periodically
  useEffect(() => {
    if (!session.isAuthenticated) return undefined;

    const interval = setInterval(() => {
      setSession((prev) => ({
        ...prev,
        lastSeen: new Date(),
      }));
    }, SESSION_CONFIG.syncInterval);

    return () => clearInterval(interval);
  }, [session.isAuthenticated]);

  // Session management functions
  const refreshSession = useCallback(async () => {
    if (!user?.id) return;

    try {
      // Force refresh user data
      queryClient.invalidateQueries({ queryKey: ["user", "profile", user.id] });

      // Trigger sync if needed (but only if not already syncing)
      if (needsSync && !isSyncing && !isProfileSyncing) {
        await manualSync();
      }

      setSession((prev) => ({
        ...prev,
        lastSeen: new Date(),
        cacheExpiry: new Date(Date.now() + SESSION_CONFIG.cacheTimeout),
      }));
    } catch (error) {
      console.error("Session refresh failed:", error);
    }
  }, [
    user?.id,
    queryClient,
    needsSync,
    manualSync,
    isSyncing,
    isProfileSyncing,
  ]);

  const clearSession = useCallback(() => {
    setSession((prevSession) => {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("user-session");
        localStorage.removeItem(`clerk-profile-${prevSession.userId}`);
      }

      return {
        isAuthenticated: false,
        isLoading: false,
        role: "general",
        isOnline:
          typeof window !== "undefined" && typeof navigator !== "undefined"
            ? navigator.onLine
            : true,
        lastSeen: new Date(),
        sessionId: generateSessionId(),
        isSyncing: false,
        needsSync: false,
      };
    });

    // Clear all user-related cache
    queryClient.removeQueries({ queryKey: ["user"] });
  }, [queryClient]);

  const updateSessionData = useCallback((data: Partial<UserSession>) => {
    setSession((prev) => ({ ...prev, ...data }));
  }, []);

  const forceSync = useCallback(async () => {
    try {
      await manualSync();
    } catch (error) {
      console.error("Force sync failed:", error);
    }
  }, [manualSync]);

  // Utility functions
  const isSessionValid = useCallback(() => {
    if (!session.isAuthenticated) return false;

    try {
      const lastSeenTime =
        session.lastSeen instanceof Date
          ? session.lastSeen.getTime()
          : Date.now();
      const sessionAge = Date.now() - lastSeenTime;
      return sessionAge < SESSION_CONFIG.maxSessionAge;
    } catch (error) {
      console.warn("Error validating session:", error);
      return false;
    }
  }, [session.isAuthenticated, session.lastSeen]);

  const getSessionAge = useCallback(() => {
    try {
      const lastSeenTime =
        session.lastSeen instanceof Date
          ? session.lastSeen.getTime()
          : Date.now();
      return Date.now() - lastSeenTime;
    } catch (error) {
      console.warn("Error getting session age:", error);
      return 0;
    }
  }, [session.lastSeen]);

  // Auto-clear invalid sessions
  useEffect(() => {
    if (session.isAuthenticated && !isSessionValid()) {
      clearSession();
    }
  }, [session.isAuthenticated, isSessionValid, clearSession]);

  const contextValue: UserSessionContextType = {
    session,
    refreshSession,
    clearSession,
    updateSessionData,
    forceSync,
    isSessionValid,
    getSessionAge,
  };

  return (
    <UserSessionContext.Provider value={contextValue}>
      {children}
    </UserSessionContext.Provider>
  );
}

export function useUserSession() {
  const context = useContext(UserSessionContext);
  if (!context) {
    throw new Error("useUserSession must be used within a UserSessionProvider");
  }
  return context;
}

// Utility function to generate session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
