import React, { useCallback, useState } from 'react';
import { ImageFile } from '../types';

interface ImageUploadProps {
  onImagesAdd: (images: ImageFile[]) => void;
  disabled?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImagesAdd, disabled = false }) => {
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    setLoading(true);
    const imageFiles: ImageFile[] = [];
    
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          continue;
        }
        
        // 检查文件大小限制 (30MB)
        if (file.size > 30 * 1024 * 1024) {
          alert(`文件 ${file.name} 超过30MB限制，已跳过`);
          continue;
        }

        // 创建图片预览
        const preview = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        // 获取图片尺寸
        const { width, height } = await new Promise<{ width: number; height: number }>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve({ width: img.width, height: img.height });
          img.onerror = reject;
          img.src = preview;
        });

        // 检查像素总数限制 (100MP)
        const totalPixels = width * height;
        if (totalPixels > 100 * 1024 * 1024) {
          alert(`图片 ${file.name} 像素数超过100MP限制，已跳过`);
          continue;
        }

        imageFiles.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          name: file.name,
          size: file.size,
          width,
          height,
          preview
        });
      }

      if (imageFiles.length > 0) {
        onImagesAdd(imageFiles);
      }
    } catch (error) {
      console.error('处理文件失败:', error);
      alert('处理文件时出错，请重试');
    } finally {
      setLoading(false);
    }
  }, [onImagesAdd]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    if (disabled || loading) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFiles(files);
    }
  }, [disabled, loading, processFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
    // 清空input值，允许重复选择同一文件
    e.target.value = '';
  }, [processFiles]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    if (disabled || loading) return;

    const items = e.clipboardData.items;
    const files: File[] = [];

    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          files.push(file);
        }
      }
    }

    if (files.length > 0) {
      processFiles(files);
    }
  }, [disabled, loading, processFiles]);

  return (
    <div className="card">
      <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>
        导入图片
      </h2>
      
      <div
        className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onPaste={handlePaste}
        tabIndex={0}
        style={{ 
          opacity: disabled ? 0.6 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div className="loading"></div>
            <span>处理图片中...</span>
          </div>
        ) : (
          <>
            <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>
              📷
            </div>
            <h3 style={{ marginBottom: '8px', color: '#007bff' }}>
              拖拽图片到此处
            </h3>
            <p style={{ color: '#666', marginBottom: '16px' }}>
              支持 PNG、JPEG、WebP 格式<br />
              单图最大 30MB，像素总数不超过 100MP
            </p>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleFileSelect}
              disabled={disabled || loading}
              style={{ display: 'none' }}
              id="file-input"
            />
            <label htmlFor="file-input" className="btn btn-outline">
              或点击选择文件
            </label>
            <p style={{ fontSize: '12px', color: '#999', marginTop: '12px' }}>
              提示：也可以直接粘贴剪贴板中的图片 (Ctrl+V)
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;
