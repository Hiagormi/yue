import JSZip from 'jszip';
import { SliceResult } from '../types';

/**
 * 下载单个文件
 */
export function downloadSingle(result: SliceResult): void {
  const url = URL.createObjectURL(result.blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = result.filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // 清理URL
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * 批量下载为ZIP文件
 */
export async function downloadAsZip(
  results: SliceResult[],
  zipFileName: string = 'sliced_images.zip',
  onProgress?: (current: number, total: number, message: string) => void
): Promise<void> {
  if (results.length === 0) {
    throw new Error('没有可下载的文件');
  }

  const zip = new JSZip();
  
  // 按原图分组，避免文件名冲突
  const groups = new Map<string, SliceResult[]>();
  results.forEach(result => {
    const baseName = result.filename.replace(/_part_\d+\.[^.]+$/, '');
    if (!groups.has(baseName)) {
      groups.set(baseName, []);
    }
    groups.get(baseName)!.push(result);
  });

  let processedCount = 0;
  const totalCount = results.length;

  // 添加文件到ZIP
  for (const [groupName, groupResults] of groups.entries()) {
    // 如果有多个组，创建子文件夹
    const folder = groups.size > 1 ? zip.folder(groupName) : zip;
    
    for (const result of groupResults) {
      onProgress?.(
        processedCount + 1,
        totalCount,
        `添加文件: ${result.filename}`
      );

      const fileName = groups.size > 1 
        ? result.filename.replace(`${groupName}_`, '') 
        : result.filename;
        
      folder!.file(fileName, result.blob);
      processedCount++;
    }
  }

  onProgress?.(totalCount, totalCount, '生成ZIP文件...');

  // 生成ZIP文件
  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: {
      level: 6
    }
  }, (metadata) => {
    const progress = Math.round(metadata.percent);
    onProgress?.(totalCount, totalCount, `压缩中: ${progress}%`);
  });

  // 下载ZIP文件
  const url = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = zipFileName;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // 清理URL
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * 生成下载文件名
 */
export function generateZipFileName(results: SliceResult[]): string {
  if (results.length === 0) {
    return 'sliced_images.zip';
  }

  // 提取所有原始文件名
  const originalNames = new Set<string>();
  results.forEach(result => {
    const baseName = result.filename.replace(/_part_\d+\.[^.]+$/, '');
    originalNames.add(baseName);
  });

  const names = Array.from(originalNames);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];

  if (names.length === 1) {
    return `${names[0]}_sliced_${timestamp}.zip`;
  } else {
    return `sliced_images_${names.length}files_${timestamp}.zip`;
  }
}

/**
 * 估算ZIP文件大小
 */
export function estimateZipSize(results: SliceResult[]): number {
  const totalSize = results.reduce((sum, result) => sum + result.blob.size, 0);
  // ZIP压缩率大约70-80%，这里估算为75%
  return Math.round(totalSize * 0.75);
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 检查浏览器下载支持
 */
export function checkDownloadSupport(): boolean {
  // 检查必要的API支持
  return !!(
    typeof URL !== 'undefined' &&
    URL.createObjectURL &&
    URL.revokeObjectURL &&
    document.createElement &&
    typeof Blob !== 'undefined'
  );
}

/**
 * 检查ZIP支持
 */
export function checkZipSupport(): boolean {
  try {
    new JSZip();
    return true;
  } catch {
    return false;
  }
}
