import React from 'react';
import { ImageFile, SliceParams } from '../types';

interface ImagePreviewProps {
  images: ImageFile[];
  params: SliceParams;
  onRemoveImage: (id: string) => void;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ images, params, onRemoveImage }) => {
  if (images.length === 0) {
    return null;
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const calculateSlices = (height: number): number => {
    const { sliceHeight, startOffset } = params;
    const effectiveHeight = Math.max(0, height - startOffset);
    return Math.ceil(effectiveHeight / sliceHeight);
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
          图片预览 ({images.length})
        </h2>
        <button
          className="btn btn-secondary"
          onClick={() => images.forEach(img => onRemoveImage(img.id))}
          style={{ fontSize: '12px', padding: '6px 12px' }}
        >
          清空全部
        </button>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
        gap: '16px' 
      }}>
        {images.map((image) => {
          const sliceCount = calculateSlices(image.height);
          
          return (
            <div
              key={image.id}
              style={{
                border: '1px solid #e1e5e9',
                borderRadius: '8px',
                padding: '12px',
                background: 'white'
              }}
            >
              <div style={{ position: 'relative', marginBottom: '12px' }}>
                <img
                  src={image.preview}
                  alt={image.name}
                  style={{
                    width: '100%',
                    maxHeight: '200px',
                    objectFit: 'contain',
                    borderRadius: '4px',
                    background: '#f8f9fa'
                  }}
                />
                
                {/* 切割线预览 */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  pointerEvents: 'none'
                }}>
                  {Array.from({ length: sliceCount - 1 }, (_, i) => {
                    const { sliceHeight, startOffset } = params;
                    const linePosition = ((startOffset + (i + 1) * sliceHeight) / image.height) * 100;
                    
                    if (linePosition > 100) return null;
                    
                    return (
                      <div
                        key={i}
                        style={{
                          position: 'absolute',
                          top: `${linePosition}%`,
                          left: 0,
                          right: 0,
                          height: '2px',
                          background: '#007bff',
                          opacity: 0.8,
                          borderTop: '1px dashed white'
                        }}
                      />
                    );
                  })}
                </div>

                <button
                  className="btn btn-danger"
                  onClick={() => onRemoveImage(image.id)}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    padding: '4px 8px',
                    fontSize: '12px',
                    minWidth: 'auto'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{ fontSize: '14px' }}>
                <div style={{ fontWeight: '500', marginBottom: '4px', wordBreak: 'break-all' }}>
                  {image.name}
                </div>
                <div style={{ color: '#666', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{image.width} × {image.height}</span>
                  <span>{formatFileSize(image.size)}</span>
                </div>
                <div style={{ 
                  color: '#007bff', 
                  fontWeight: '500', 
                  marginTop: '8px',
                  padding: '4px 8px',
                  background: '#e3f2fd',
                  borderRadius: '4px',
                  textAlign: 'center'
                }}>
                  将切割为 {sliceCount} 张图片
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ImagePreview;
