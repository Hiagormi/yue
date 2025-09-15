import { SliceParams, DEFAULT_PARAMS } from '../types';

const STORAGE_KEY = 'slice-shot-params';

export const saveParams = (params: SliceParams): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch (error) {
    console.warn('保存参数失败:', error);
  }
};

export const loadParams = (): SliceParams => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const params = JSON.parse(saved);
      // 验证参数有效性
      return {
        sliceHeight: Math.max(200, Math.min(50000, params.sliceHeight || DEFAULT_PARAMS.sliceHeight)),
        overlapHeight: Math.max(0, Math.min(1000, params.overlapHeight || DEFAULT_PARAMS.overlapHeight)),
        startOffset: Math.max(0, Math.min(5000, params.startOffset || DEFAULT_PARAMS.startOffset)),
        outputFormat: ['png', 'jpeg', 'webp'].includes(params.outputFormat) ? params.outputFormat : DEFAULT_PARAMS.outputFormat,
        jpegQuality: Math.max(0.3, Math.min(0.95, params.jpegQuality || DEFAULT_PARAMS.jpegQuality)),
        backgroundColor: params.backgroundColor || DEFAULT_PARAMS.backgroundColor
      };
    }
  } catch (error) {
    console.warn('加载参数失败:', error);
  }
  return { ...DEFAULT_PARAMS };
};

export const clearParams = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('清除参数失败:', error);
  }
};
