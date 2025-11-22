'use client';

import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { ImageCompressionOptions } from '@/lib/image-utils';
import { useImageCache } from '@/hooks/useImageCache';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Settings, 
  Image, 
  Zap, 
  HardDrive, 
  Clock,
  RotateCcw,
  Info,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ImageOptimizationSettingsProps {
  defaultOptions?: ImageCompressionOptions;
  onOptionsChange?: (options: ImageCompressionOptions) => void;
  className?: string;
  showCacheSettings?: boolean;
  showAdvancedSettings?: boolean;
}

const DEFAULT_COMPRESSION_OPTIONS: Required<ImageCompressionOptions> = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1920,
  quality: 0.8,
  useWebWorker: true,
  preserveExif: false,
};

export function ImageOptimizationSettings({
  defaultOptions = DEFAULT_COMPRESSION_OPTIONS,
  onOptionsChange,
  className,
  showCacheSettings = true,
  showAdvancedSettings = false,
}: ImageOptimizationSettingsProps) {
  const [options, setOptions] = useState<ImageCompressionOptions>({
    ...DEFAULT_COMPRESSION_OPTIONS,
    ...defaultOptions,
  });
  const [showAdvanced, setShowAdvanced] = useState(showAdvancedSettings);

  const imageCache = useImageCache();
  const cacheStats = showCacheSettings ? imageCache.getCacheStats() : null;

  const updateOptions = useCallback((newOptions: Partial<ImageCompressionOptions>) => {
    const updatedOptions = { ...options, ...newOptions };
    setOptions(updatedOptions);
    onOptionsChange?.(updatedOptions);
  }, [options, onOptionsChange]);

  const resetToDefaults = useCallback(() => {
    setOptions(DEFAULT_COMPRESSION_OPTIONS);
    onOptionsChange?.(DEFAULT_COMPRESSION_OPTIONS);
  }, [onOptionsChange]);

  const getQualityLabel = (quality: number) => {
    if (quality >= 0.9) return '최고 품질';
    if (quality >= 0.8) return '고품질';
    if (quality >= 0.6) return '보통 품질';
    if (quality >= 0.4) return '저품질';
    return '최저 품질';
  };

  const getSizeLabel = (sizeMB: number) => {
    if (sizeMB >= 2) return '매우 큰 용량';
    if (sizeMB >= 1) return '큰 용량';
    if (sizeMB >= 0.5) return '보통 용량';
    if (sizeMB >= 0.2) return '작은 용량';
    return '매우 작은 용량';
  };

  const getResolutionLabel = (resolution: number) => {
    if (resolution >= 3840) return '4K Ultra HD';
    if (resolution >= 2560) return '2K QHD';
    if (resolution >= 1920) return 'Full HD';
    if (resolution >= 1280) return 'HD';
    return 'SD';
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Compression Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Image className="w-5 h-5 text-peach-600" />
            <CardTitle className="text-lg">이미지 압축 설정</CardTitle>
          </div>
          <CardDescription>
            업로드되는 이미지의 압축 품질과 크기를 조정하세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quality */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium">압축 품질</Label>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">{Math.round((options.quality || 0.8) * 100)}%</Badge>
                <Badge variant="secondary">{getQualityLabel(options.quality || 0.8)}</Badge>
              </div>
            </div>
            <Slider
              value={[options.quality || 0.8]}
              onValueChange={([value]) => updateOptions({ quality: value })}
              min={0.1}
              max={1}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>빠른 압축</span>
              <span>고품질</span>
            </div>
          </div>

          {/* Max Size */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium">최대 파일 크기</Label>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">{options.maxSizeMB || 0.5}MB</Badge>
                <Badge variant="secondary">{getSizeLabel(options.maxSizeMB || 0.5)}</Badge>
              </div>
            </div>
            <Slider
              value={[options.maxSizeMB || 0.5]}
              onValueChange={([value]) => updateOptions({ maxSizeMB: value })}
              min={0.1}
              max={5}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>0.1MB</span>
              <span>5MB</span>
            </div>
          </div>

          {/* Max Resolution */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-sm font-medium">최대 해상도</Label>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">{options.maxWidthOrHeight || 1920}px</Badge>
                <Badge variant="secondary">{getResolutionLabel(options.maxWidthOrHeight || 1920)}</Badge>
              </div>
            </div>
            <Slider
              value={[options.maxWidthOrHeight || 1920]}
              onValueChange={([value]) => updateOptions({ maxWidthOrHeight: value })}
              min={640}
              max={3840}
              step={80}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>640px</span>
              <span>3840px</span>
            </div>
          </div>

          {/* Performance Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium flex items-center space-x-2">
                  <Zap className="w-4 h-4" />
                  <span>웹 워커 사용</span>
                </Label>
                <p className="text-xs text-gray-500">
                  별도 스레드에서 압축하여 UI 차단을 방지합니다.
                </p>
              </div>
              <Switch
                checked={options.useWebWorker ?? true}
                onCheckedChange={(checked) => updateOptions({ useWebWorker: checked })}
              />
            </div>

            {showAdvanced && (
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium flex items-center space-x-2">
                    <Info className="w-4 h-4" />
                    <span>EXIF 데이터 보존</span>
                  </Label>
                  <p className="text-xs text-gray-500">
                    카메라 정보, 촬영 날짜 등의 메타데이터를 유지합니다.
                  </p>
                </div>
                <Switch
                  checked={options.preserveExif ?? false}
                  onCheckedChange={(checked) => updateOptions({ preserveExif: checked })}
                />
              </div>
            )}
          </div>

          {/* Advanced Settings Toggle */}
          <div className="pt-4 border-t">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full"
            >
              <Settings className="w-4 h-4 mr-2" />
              {showAdvanced ? '고급 설정 숨기기' : '고급 설정 보기'}
            </Button>
          </div>

          {/* Reset Button */}
          <div className="flex justify-end">
            <Button variant="outline" onClick={resetToDefaults}>
              <RotateCcw className="w-4 h-4 mr-2" />
              기본값으로 재설정
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Performance Impact Warning */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          {options.quality && options.quality > 0.9 ? (
            <span className="text-yellow-600">
              <strong>주의:</strong> 높은 품질 설정은 압축 시간이 길어지고 파일 크기가 클 수 있습니다.
            </span>
          ) : options.maxSizeMB && options.maxSizeMB < 0.2 ? (
            <span className="text-orange-600">
              <strong>경고:</strong> 매우 작은 파일 크기 설정은 이미지 품질을 크게 저하시킬 수 있습니다.
            </span>
          ) : (
            <span className="text-green-600">
              <CheckCircle className="w-4 h-4 inline mr-1" />
              현재 설정은 품질과 성능의 균형이 좋습니다.
            </span>
          )}
        </AlertDescription>
      </Alert>

      {/* Cache Settings */}
      {showCacheSettings && cacheStats && (
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <HardDrive className="w-5 h-5 text-peach-600" />
              <CardTitle className="text-lg">캐시 관리</CardTitle>
            </div>
            <CardDescription>
              이미지 캐시 상태와 메모리 사용량을 확인하세요.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cache Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">캐시된 이미지</p>
                <p className="text-2xl font-bold text-peach-600">
                  {cacheStats.totalEntries}개
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-600">캐시 적중률</p>
                <p className="text-2xl font-bold text-green-600">
                  {cacheStats.hitRate}%
                </p>
              </div>
            </div>

            {/* Memory Usage */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium">메모리 사용량</Label>
                <span className="text-sm text-gray-600">
                  {(cacheStats.totalSize / (1024 * 1024)).toFixed(1)}MB / {(cacheStats.maxSize / (1024 * 1024)).toFixed(0)}MB
                </span>
              </div>
              <Progress 
                value={(cacheStats.totalSize / cacheStats.maxSize) * 100} 
                className="h-2"
              />
            </div>

            {/* Cache Actions */}
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => imageCache.clearCache()}
                className="flex-1"
              >
                <HardDrive className="w-4 h-4 mr-2" />
                캐시 비우기
              </Button>
            </div>

            {/* Cache Warning */}
            {cacheStats.totalSize / cacheStats.maxSize > 0.8 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  캐시 메모리 사용량이 높습니다. 성능 저하를 방지하려면 캐시를 비워주세요.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Compression Preview */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-peach-600" />
            <CardTitle className="text-lg">예상 압축 효과</CardTitle>
          </div>
          <CardDescription>
            현재 설정에서 예상되는 압축 결과입니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">예상 파일 크기</p>
              <p className="text-lg font-bold text-peach-600">
                {options.maxSizeMB}MB 이하
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">압축 속도</p>
              <p className="text-lg font-bold text-blue-600">
                {options.useWebWorker ? '빠름' : '보통'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">이미지 품질</p>
              <p className="text-lg font-bold text-green-600">
                {getQualityLabel(options.quality || 0.8)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}