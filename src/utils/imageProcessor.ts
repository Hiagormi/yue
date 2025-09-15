import { ImageFile, SliceParams, SliceResult } from '../types';
import { parse as parseExif } from 'exifr';

// EXIF方向值对应的旋转角度
const EXIF_ROTATIONS: Record<number, number> = {
  1: 0,    // 正常
  3: 180,  // 旋转180度
  6: 90,   // 顺时针90度
  8: 270   // 逆时针90度
};

/**
 * 获取图片的EXIF方向信息并返回需要旋转的角度
 */
async function getImageRotation(file: File): Promise<number> {
  try {
    const exif = await parseExif(file);
    const orientation = exif?.Orientation || 1;
    return EXIF_ROTATIONS[orientation] || 0;
  } catch (error) {
    console.warn('读取EXIF信息失败:', error);
    return 0;
  }
}

/**
 * 创建旋转后的画布
 */
function createRotatedCanvas(img: HTMLImageElement, rotation: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  if (rotation === 90 || rotation === 270) {
    // 90度或270度旋转时需要交换宽高
    canvas.width = img.height;
    canvas.height = img.width;
  } else {
    canvas.width = img.width;
    canvas.height = img.height;
  }

  // 设置旋转中心点
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);

  // 绘制图片
  ctx.drawImage(img, -img.width / 2, -img.height / 2);

  return canvas;
}

/**
 * 将画布内容转换为Blob
 */
function canvasToBlob(canvas: HTMLCanvasElement, params: SliceParams): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const { outputFormat, jpegQuality, backgroundColor } = params;

    if (outputFormat === 'jpeg') {
      // JPEG不支持透明，需要先填充背景色
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d')!;
      
      // 填充背景色
      tempCtx.fillStyle = backgroundColor;
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      
      // 绘制原图
      tempCtx.drawImage(canvas, 0, 0);
      
      tempCanvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('转换为JPEG失败'));
          }
        },
        'image/jpeg',
        jpegQuality
      );
    } else {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error(`转换为${outputFormat}失败`));
          }
        },
        `image/${outputFormat}`,
        outputFormat === 'webp' ? 0.8 : undefined
      );
    }
  });
}

/**
 * 创建预览URL
 */
function createPreviewUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

/**
 * 切割单张图片
 */
export async function sliceImage(
  imageFile: ImageFile,
  params: SliceParams,
  onProgress?: (current: number, total: number, message: string) => void
): Promise<SliceResult[]> {
  const { sliceHeight, overlapHeight, startOffset } = params;
  
  // 加载图片
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`加载图片失败: ${imageFile.name}`));
    img.src = imageFile.preview;
  });

  // 获取旋转角度
  const rotation = await getImageRotation(imageFile.file);
  
  // 创建旋转后的画布
  const sourceCanvas = createRotatedCanvas(img, rotation);
  const sourceCtx = sourceCanvas.getContext('2d')!;

  // 计算实际尺寸（考虑旋转）
  const actualWidth = sourceCanvas.width;
  const actualHeight = sourceCanvas.height;

  // 计算切割参数
  const effectiveHeight = Math.max(0, actualHeight - startOffset);
  const sliceCount = Math.ceil(effectiveHeight / sliceHeight);
  
  if (sliceCount <= 0) {
    throw new Error('起始偏移过大，没有可切割的内容');
  }

  const results: SliceResult[] = [];
  const baseFileName = imageFile.name.replace(/\.[^/.]+$/, '');
  const fileExtension = params.outputFormat === 'jpeg' ? 'jpg' : params.outputFormat;

  // 逐片切割
  for (let i = 0; i < sliceCount; i++) {
    onProgress?.(i + 1, sliceCount, `切割第 ${i + 1} 片...`);

    // 计算当前切片的位置和尺寸
    const sliceY = startOffset + i * sliceHeight - i * overlapHeight;
    const actualSliceHeight = Math.min(
      sliceHeight + overlapHeight,
      actualHeight - sliceY
    );

    if (actualSliceHeight <= 0) break;

    // 创建切片画布
    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = actualWidth;
    sliceCanvas.height = actualSliceHeight;
    const sliceCtx = sliceCanvas.getContext('2d')!;

    // 绘制切片内容
    sliceCtx.drawImage(
      sourceCanvas,
      0, sliceY,                    // 源图位置
      actualWidth, actualSliceHeight, // 源图尺寸
      0, 0,                         // 目标位置
      actualWidth, actualSliceHeight  // 目标尺寸
    );

    // 转换为Blob
    const blob = await canvasToBlob(sliceCanvas, params);
    
    // 创建预览URL
    const preview = createPreviewUrl(blob);

    // 生成文件名
    const filename = `${baseFileName}_part_${String(i + 1).padStart(2, '0')}.${fileExtension}`;

    results.push({
      id: `${imageFile.id}-slice-${i}`,
      blob,
      filename,
      width: actualWidth,
      height: actualSliceHeight,
      index: i,
      preview
    });

    // 清理临时画布
    sliceCanvas.remove();
  }

  // 清理源画布
  sourceCanvas.remove();

  return results;
}

/**
 * 批量处理多张图片
 */
export async function processImages(
  images: ImageFile[],
  params: SliceParams,
  onProgress?: (
    currentImage: number,
    totalImages: number,
    currentSlice: number,
    totalSlices: number,
    message: string
  ) => void
): Promise<SliceResult[]> {
  const allResults: SliceResult[] = [];

  for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
    const image = images[imageIndex];
    
    try {
      const imageResults = await sliceImage(
        image,
        params,
        (currentSlice, totalSlices, message) => {
          onProgress?.(
            imageIndex + 1,
            images.length,
            currentSlice,
            totalSlices,
            `处理图片 ${imageIndex + 1}/${images.length}: ${message}`
          );
        }
      );

      allResults.push(...imageResults);
    } catch (error) {
      console.error(`处理图片 ${image.name} 失败:`, error);
      // 继续处理下一张图片，不中断整个流程
      onProgress?.(
        imageIndex + 1,
        images.length,
        0,
        0,
        `跳过图片 ${image.name}: ${error instanceof Error ? error.message : '未知错误'}`
      );
    }
  }

  return allResults;
}

/**
 * 清理预览URL
 */
export function cleanupPreviews(results: SliceResult[]): void {
  results.forEach(result => {
    if (result.preview.startsWith('blob:')) {
      URL.revokeObjectURL(result.preview);
    }
  });
}
