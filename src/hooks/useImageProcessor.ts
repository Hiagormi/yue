import { useState, useCallback, useRef } from 'react';
import { ImageFile, SliceParams, SliceResult, ProcessingStatus, DEFAULT_STATUS } from '../types';
import { processImages, cleanupPreviews } from '../utils/imageProcessor';

export function useImageProcessor() {
  const [status, setStatus] = useState<ProcessingStatus>(DEFAULT_STATUS);
  const [results, setResults] = useState<SliceResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const startProcessing = useCallback(async (
    images: ImageFile[],
    params: SliceParams
  ): Promise<void> => {
    if (images.length === 0) {
      throw new Error('没有图片需要处理');
    }

    // 清理之前的结果
    if (results.length > 0) {
      cleanupPreviews(results);
      setResults([]);
    }

    setError(null);
    setStatus({
      isProcessing: true,
      currentImage: 0,
      totalImages: images.length,
      currentSlice: 0,
      totalSlices: 0,
      progress: 0,
      message: '开始处理...'
    });

    // 创建中断控制器
    abortControllerRef.current = new AbortController();

    try {
      const processedResults = await processImages(
        images,
        params,
        (currentImage, totalImages, currentSlice, totalSlices, message) => {
          // 检查是否被中断
          if (abortControllerRef.current?.signal.aborted) {
            throw new Error('处理已被取消');
          }

          // 计算总体进度
          const imageProgress = (currentImage - 1) / totalImages;
          const sliceProgress = totalSlices > 0 ? currentSlice / totalSlices : 0;
          const totalProgress = (imageProgress + sliceProgress / totalImages) * 100;

          setStatus({
            isProcessing: true,
            currentImage,
            totalImages,
            currentSlice,
            totalSlices,
            progress: Math.min(100, totalProgress),
            message
          });
        }
      );

      if (!abortControllerRef.current?.signal.aborted) {
        setResults(processedResults);
        setStatus({
          ...DEFAULT_STATUS,
          message: `处理完成！生成了 ${processedResults.length} 张图片`
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '处理过程中出现未知错误';
      setError(errorMessage);
      setStatus({
        ...DEFAULT_STATUS,
        message: `处理失败: ${errorMessage}`
      });
      console.error('图片处理失败:', err);
    } finally {
      abortControllerRef.current = null;
    }
  }, [results]);

  const cancelProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setStatus({
        ...DEFAULT_STATUS,
        message: '处理已取消'
      });
    }
  }, []);

  const clearResults = useCallback(() => {
    if (results.length > 0) {
      cleanupPreviews(results);
      setResults([]);
    }
    setError(null);
    setStatus(DEFAULT_STATUS);
  }, [results]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    status,
    results,
    error,
    startProcessing,
    cancelProcessing,
    clearResults,
    clearError,
    isProcessing: status.isProcessing
  };
}
