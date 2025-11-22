// Error handling utilities for Yoiki Fancafe

export enum ErrorType {
  NETWORK = 'network',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  VALIDATION = 'validation',
  SERVER = 'server',
  NOT_FOUND = 'not_found',
  RATE_LIMIT = 'rate_limit',
  UNKNOWN = 'unknown'
}

export interface ApiError {
  type: ErrorType;
  message: string;
  originalError?: Error;
  statusCode?: number;
  timestamp: Date;
  context?: Record<string, unknown>;
}

// Korean error messages mapping
const ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.NETWORK]: '네트워크 연결을 확인해주세요',
  [ErrorType.AUTHENTICATION]: '로그인이 필요합니다',
  [ErrorType.AUTHORIZATION]: '접근 권한이 없습니다',
  [ErrorType.VALIDATION]: '입력 정보를 다시 확인해주세요',
  [ErrorType.SERVER]: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요',
  [ErrorType.NOT_FOUND]: '요청한 정보를 찾을 수 없습니다',
  [ErrorType.RATE_LIMIT]: '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요',
  [ErrorType.UNKNOWN]: '알 수 없는 오류가 발생했습니다'
};

// Status code to error type mapping
const STATUS_CODE_MAP: Record<number, ErrorType> = {
  400: ErrorType.VALIDATION,
  401: ErrorType.AUTHENTICATION,
  403: ErrorType.AUTHORIZATION,
  404: ErrorType.NOT_FOUND,
  429: ErrorType.RATE_LIMIT,
  500: ErrorType.SERVER,
  502: ErrorType.SERVER,
  503: ErrorType.SERVER,
  504: ErrorType.SERVER
};

/**
 * Classify an error based on various conditions
 */
export function classifyError(error: unknown, statusCode?: number): ErrorType {
  // Check if it's a network error
  if (error instanceof Error) {
    if (error.message.includes('fetch') || error.message.includes('Network')) {
      return ErrorType.NETWORK;
    }
  }

  // Check status code
  if (statusCode && STATUS_CODE_MAP[statusCode]) {
    return STATUS_CODE_MAP[statusCode];
  }

  // Default to unknown
  return ErrorType.UNKNOWN;
}

/**
 * Create a standardized API error object
 */
export function createApiError(
  error: unknown,
  statusCode?: number,
  context?: Record<string, unknown>
): ApiError {
  const errorType = classifyError(error, statusCode);
  
  return {
    type: errorType,
    message: ERROR_MESSAGES[errorType],
    originalError: error instanceof Error ? error : undefined,
    statusCode,
    timestamp: new Date(),
    context
  };
}

/**
 * Get user-friendly error message in Korean
 */
export function getErrorMessage(error: ApiError | ErrorType): string {
  if (typeof error === 'string') {
    return ERROR_MESSAGES[error] || ERROR_MESSAGES[ErrorType.UNKNOWN];
  }
  return error.message;
}

/**
 * Check if error should trigger a retry
 */
export function shouldRetry(error: ApiError): boolean {
  // Don't retry authentication/authorization errors
  if (error.type === ErrorType.AUTHENTICATION || error.type === ErrorType.AUTHORIZATION) {
    return false;
  }
  
  // Don't retry validation errors
  if (error.type === ErrorType.VALIDATION) {
    return false;
  }
  
  // Don't retry not found errors
  if (error.type === ErrorType.NOT_FOUND) {
    return false;
  }
  
  // Retry network, server, and rate limit errors
  return [ErrorType.NETWORK, ErrorType.SERVER, ErrorType.RATE_LIMIT, ErrorType.UNKNOWN].includes(error.type);
}

/**
 * Get retry delay in milliseconds based on attempt count
 */
export function getRetryDelay(attemptCount: number): number {
  // Exponential backoff: 1s, 2s, 4s, 8s, etc.
  return Math.min(1000 * Math.pow(2, attemptCount), 30000); // Cap at 30 seconds
}

/**
 * Log error for monitoring/debugging
 */
export function logError(error: ApiError): void {
  console.error('[API Error]', {
    type: error.type,
    message: error.message,
    statusCode: error.statusCode,
    timestamp: error.timestamp,
    originalError: error.originalError,
    context: error.context
  });
}

/**
 * Context-specific error messages
 */
export const CONTEXT_ERROR_MESSAGES = {
  posts: {
    fetch: '게시물을 불러오는데 실패했습니다',
    create: '게시물 작성에 실패했습니다',
    update: '게시물 수정에 실패했습니다',
    delete: '게시물 삭제에 실패했습니다'
  },
  closet: {
    fetch: '옷장 아이템을 불러오는데 실패했습니다',
    create: '옷장 아이템 등록에 실패했습니다',
    update: '옷장 아이템 수정에 실패했습니다',
    delete: '옷장 아이템 삭제에 실패했습니다'
  },
  announcements: {
    fetch: '공지사항을 불러오는데 실패했습니다',
    create: '공지사항 작성에 실패했습니다'
  },
  courses: {
    fetch: '코스 정보를 불러오는데 실패했습니다'
  },
  comments: {
    fetch: '댓글을 불러오는데 실패했습니다',
    create: '댓글 작성에 실패했습니다',
    update: '댓글 수정에 실패했습니다',
    delete: '댓글 삭제에 실패했습니다'
  },
  auth: {
    login: '로그인에 실패했습니다',
    logout: '로그아웃에 실패했습니다',
    profile: '프로필 정보를 불러오는데 실패했습니다'
  },
  settings: {
    fetch: '설정을 불러오는데 실패했습니다',
    update: '설정 저장에 실패했습니다'
  }
};

/**
 * Get context-specific error message
 */
export function getContextErrorMessage(
  context: keyof typeof CONTEXT_ERROR_MESSAGES,
  action: string,
  fallback?: string
): string {
  const contextMessages = CONTEXT_ERROR_MESSAGES[context];
  if (contextMessages && action in contextMessages) {
    return (contextMessages as any)[action];
  }
  return fallback || ERROR_MESSAGES[ErrorType.UNKNOWN];
}