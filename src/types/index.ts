// 图片处理相关类型定义
export interface ImageFile {
  id: string;
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  preview: string;
}

export interface SliceParams {
  sliceHeight: number;      // 切割长度
  overlapHeight: number;    // 重叠高度
  startOffset: number;      // 起始偏移
  outputFormat: 'png' | 'jpeg' | 'webp';
  jpegQuality: number;      // JPEG质量 0.3-0.95
  backgroundColor: string;  // 背景色（用于透明图转JPEG）
}

export interface SliceResult {
  id: string;
  blob: Blob;
  filename: string;
  width: number;
  height: number;
  index: number;
  preview: string;
}

export interface ProcessingStatus {
  isProcessing: boolean;
  currentImage: number;
  totalImages: number;
  currentSlice: number;
  totalSlices: number;
  progress: number;
  message: string;
}

export interface AppState {
  images: ImageFile[];
  params: SliceParams;
  results: SliceResult[];
  status: ProcessingStatus;
  error: string | null;
}

// 默认参数
export const DEFAULT_PARAMS: SliceParams = {
  sliceHeight: 1500,
  overlapHeight: 0,
  startOffset: 0,
  outputFormat: 'png',
  jpegQuality: 0.6,
  backgroundColor: '#ffffff'
};

export const DEFAULT_STATUS: ProcessingStatus = {
  isProcessing: false,
  currentImage: 0,
  totalImages: 0,
  currentSlice: 0,
  totalSlices: 0,
  progress: 0,
  message: ''
};
