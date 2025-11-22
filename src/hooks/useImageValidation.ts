import { useState, useCallback } from 'react';
import { validateImageFile, validateBase64Image, ValidationResult } from '@/lib/image-utils';

interface ValidationState {
  isValidating: boolean;
  errors: string[];
  warnings: string[];
}

interface UseImageValidationReturn {
  validationState: ValidationState;
  validateFile: (file: File) => ValidationResult;
  validateBase64: (base64String: string) => ValidationResult;
  validateFiles: (files: File[]) => ValidationResult[];
  clearErrors: () => void;
  addCustomError: (error: string) => void;
  addCustomWarning: (warning: string) => void;
}

export const useImageValidation = (): UseImageValidationReturn => {
  const [validationState, setValidationState] = useState<ValidationState>({
    isValidating: false,
    errors: [],
    warnings: [],
  });

  const updateValidationState = useCallback((updates: Partial<ValidationState>) => {
    setValidationState(prev => ({ ...prev, ...updates }));
  }, []);

  const validateFile = useCallback((file: File): ValidationResult => {
    updateValidationState({ isValidating: true });
    
    try {
      const result = validateImageFile(file);
      
      if (!result.isValid && result.error) {
        updateValidationState({ 
          errors: [result.error],
          isValidating: false 
        });
      } else {
        updateValidationState({ 
          errors: [],
          isValidating: false 
        });
        
        if (file.size > 1024 * 1024) {
          updateValidationState({
            warnings: ['파일 크기가 1MB를 초과합니다. 압축을 권장합니다.']
          });
        }
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 검증 오류가 발생했습니다.';
      updateValidationState({
        errors: [errorMessage],
        isValidating: false
      });
      
      return { isValid: false, error: errorMessage };
    }
  }, [updateValidationState]);

  const validateBase64 = useCallback((base64String: string): ValidationResult => {
    updateValidationState({ isValidating: true });
    
    try {
      const result = validateBase64Image(base64String);
      
      if (!result.isValid && result.error) {
        updateValidationState({ 
          errors: [result.error],
          isValidating: false 
        });
      } else {
        updateValidationState({ 
          errors: [],
          isValidating: false 
        });
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 검증 오류가 발생했습니다.';
      updateValidationState({
        errors: [errorMessage],
        isValidating: false
      });
      
      return { isValid: false, error: errorMessage };
    }
  }, [updateValidationState]);

  const validateFiles = useCallback((files: File[]): ValidationResult[] => {
    updateValidationState({ isValidating: true, errors: [], warnings: [] });
    
    if (files.length === 0) {
      const error = '선택된 파일이 없습니다.';
      updateValidationState({ 
        errors: [error],
        isValidating: false 
      });
      return [{ isValid: false, error }];
    }

    const results: ValidationResult[] = [];
    const errors: string[] = [];
    const warnings: string[] = [];
    let totalSize = 0;

    files.forEach((file, index) => {
      const result = validateImageFile(file);
      results.push(result);
      
      if (!result.isValid && result.error) {
        errors.push(`파일 ${index + 1}: ${result.error}`);
      }
      
      totalSize += file.size;
      
      if (file.size > 1024 * 1024) {
        warnings.push(`파일 ${index + 1} (${file.name}): 크기가 1MB를 초과합니다.`);
      }
    });

    if (files.length > 10) {
      warnings.push('한 번에 10개 이상의 파일을 업로드하는 것은 권장하지 않습니다.');
    }

    const totalSizeMB = totalSize / (1024 * 1024);
    if (totalSizeMB > 20) {
      warnings.push(`총 파일 크기가 ${totalSizeMB.toFixed(2)}MB입니다. 성능에 영향을 줄 수 있습니다.`);
    }

    updateValidationState({
      errors,
      warnings,
      isValidating: false
    });

    return results;
  }, [updateValidationState]);

  const clearErrors = useCallback(() => {
    updateValidationState({
      errors: [],
      warnings: [],
      isValidating: false
    });
  }, [updateValidationState]);

  const addCustomError = useCallback((error: string) => {
    updateValidationState({
      errors: [...validationState.errors, error]
    });
  }, [updateValidationState, validationState.errors]);

  const addCustomWarning = useCallback((warning: string) => {
    updateValidationState({
      warnings: [...validationState.warnings, warning]
    });
  }, [updateValidationState, validationState.warnings]);

  return {
    validationState,
    validateFile,
    validateBase64,
    validateFiles,
    clearErrors,
    addCustomError,
    addCustomWarning,
  };
};