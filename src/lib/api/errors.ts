import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Standard API Error Types
 */
export enum ApiErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR = 'NOT_FOUND_ERROR',
  CONFLICT_ERROR = 'CONFLICT_ERROR',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
}

/**
 * Custom API Error Class
 */
export class ApiError extends Error {
  public readonly type: ApiErrorType;
  public readonly statusCode: number;
  public readonly details?: any;

  constructor(
    type: ApiErrorType,
    message: string,
    statusCode: number,
    details?: any
  ) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.statusCode = statusCode;
    this.details = details;
  }

  static validation(message: string, details?: any) {
    return new ApiError(ApiErrorType.VALIDATION_ERROR, message, 400, details);
  }

  static authentication(message: string = 'Authentication required') {
    return new ApiError(ApiErrorType.AUTHENTICATION_ERROR, message, 401);
  }

  static authorization(message: string = 'Insufficient permissions') {
    return new ApiError(ApiErrorType.AUTHORIZATION_ERROR, message, 403);
  }

  static notFound(message: string = 'Resource not found') {
    return new ApiError(ApiErrorType.NOT_FOUND_ERROR, message, 404);
  }

  static conflict(message: string, details?: any) {
    return new ApiError(ApiErrorType.CONFLICT_ERROR, message, 409, details);
  }

  static rateLimit(message: string = 'Rate limit exceeded') {
    return new ApiError(ApiErrorType.RATE_LIMIT_ERROR, message, 429);
  }

  static database(message: string, details?: any) {
    return new ApiError(ApiErrorType.DATABASE_ERROR, message, 500, details);
  }

  static externalService(message: string, details?: any) {
    return new ApiError(ApiErrorType.EXTERNAL_SERVICE_ERROR, message, 502, details);
  }

  static internal(message: string = 'Internal server error', details?: any) {
    return new ApiError(ApiErrorType.INTERNAL_SERVER_ERROR, message, 500, details);
  }
}

/**
 * Standard API Response Types
 */
export interface ApiSuccessResponse<T = any> {
  success: true;
  data: T;
  message?: string;
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    type: ApiErrorType;
    message: string;
    details?: any;
  };
  meta: {
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Response Builders
 */
export class ApiResponse {
  static success<T>(
    data: T,
    message?: string,
    statusCode: number = 200,
    meta?: ApiSuccessResponse<T>['meta']
  ): NextResponse<ApiSuccessResponse<T>> {
    const response: ApiSuccessResponse<T> = {
      success: true,
      data,
      message,
      meta: {
        ...meta,
        timestamp: new Date().toISOString(),
      },
    };

    return NextResponse.json(response, { status: statusCode });
  }

  static error(
    error: ApiError | Error,
    requestId?: string
  ): NextResponse<ApiErrorResponse> {
    let apiError: ApiError;

    if (error instanceof ApiError) {
      apiError = error;
    } else if (error instanceof ZodError) {
      apiError = ApiError.validation('Validation failed', {
        fields: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        })),
      });
    } else {
      apiError = ApiError.internal(error.message);
    }

    const response: ApiErrorResponse = {
      success: false,
      error: {
        type: apiError.type,
        message: apiError.message,
        details: apiError.details,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId,
      },
    };

    // Log error for debugging (exclude validation errors from logs)
    if (apiError.type !== ApiErrorType.VALIDATION_ERROR) {
      console.error(`[API Error] ${apiError.type}: ${apiError.message}`, {
        statusCode: apiError.statusCode,
        details: apiError.details,
        stack: error.stack,
        requestId,
      });
    }

    return NextResponse.json(response, { status: apiError.statusCode });
  }

  static paginated<T>(
    data: T[],
    pagination: {
      page: number;
      limit: number;
      total: number;
    },
    message?: string
  ): NextResponse<ApiSuccessResponse<T[]>> {
    const totalPages = Math.ceil(pagination.total / pagination.limit);

    return this.success(data, message, 200, {
      pagination: {
        ...pagination,
        totalPages,
      },
      timestamp: new Date().toISOString(),
    });
  }
}

/**
 * Error Handler Middleware
 */
export function withErrorHandler<T extends any[], R>(
  handler: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R | NextResponse<ApiErrorResponse>> => {
    try {
      return await handler(...args);
    } catch (error) {
      return ApiResponse.error(error as Error);
    }
  };
}

/**
 * Database Error Handler
 */
export function handleDatabaseError(error: any): never {
  console.error('Database Error:', error);

  if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    throw ApiError.conflict('Resource already exists', {
      constraint: error.message,
    });
  }

  if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    throw ApiError.validation('Invalid reference to related resource', {
      constraint: error.message,
    });
  }

  if (error.message?.includes('no such table')) {
    throw ApiError.database('Database not properly initialized', {
      suggestion: 'Run database migrations',
    });
  }

  throw ApiError.database('Database operation failed', {
    code: error.code,
    message: error.message,
  });
}

/**
 * Request Validation Helper
 */
export function validateRequestBody<T>(
  schema: any,
  body: unknown
): T {
  try {
    return schema.parse(body) as T;
  } catch (error) {
    if (error instanceof ZodError) {
      throw ApiError.validation('Request validation failed', {
        fields: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          received: 'received' in err ? err.received : undefined,
        })),
      });
    }
    throw error;
  }
}

/**
 * Query Parameter Validation Helper
 */
export function validateQueryParams<T>(
  schema: any,
  searchParams: URLSearchParams
): T {
  const params: Record<string, any> = {};
  
  for (const [key, value] of searchParams.entries()) {
    // Handle boolean values
    if (value === 'true') params[key] = true;
    else if (value === 'false') params[key] = false;
    // Handle numeric values
    else if (/^\d+$/.test(value)) params[key] = parseInt(value, 10);
    // Handle string values
    else params[key] = value;
  }

  return validateRequestBody(schema, params);
}