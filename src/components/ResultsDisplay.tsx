import React from 'react';
import { SliceResult } from '../types';

interface ResultsDisplayProps {
  results: SliceResult[];
  onDownloadSingle: (result: SliceResult) => void;
  onDownloadAll: () => void;
  onClear: () => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  onDownloadSingle,
  onDownloadAll,
  onClear
}) => {
  if (results.length === 0) {
    return null;
  }

  const formatFileSize = (blob: Blob): string => {
    const bytes = blob.size;
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const totalSize = results.reduce((sum, result) => sum + result.blob.size, 0);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
          切割结果 ({results.length} 张)
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn btn-success"
            onClick={onDownloadAll}
            disabled={results.length === 0}
          >
            📦 下载全部 (ZIP)
          </button>
          <button
            className="btn btn-secondary"
            onClick={onClear}
            style={{ fontSize: '12px', padding: '6px 12px' }}
          >
            清空
          </button>
        </div>
      </div>

      {/* 统计信息 */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '12px', 
        background: '#f8f9fa', 
        borderRadius: '8px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '14px'
      }}>
        <span>
          总计 <strong>{results.length}</strong> 张图片
        </span>
        <span>
          总大小 <strong>{formatFileSize({ size: totalSize } as Blob)}</strong>
        </span>
      </div>

      {/* 结果网格 */}
      <div className="results-grid">
        {results.map((result) => (
          <div key={result.id} className="result-item">
            <img
              src={result.preview}
              alt={result.filename}
              className="result-thumbnail"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                // 点击预览大图
                const modal = document.createElement('div');
                modal.style.cssText = `
                  position: fixed;
                  top: 0;
                  left: 0;
                  right: 0;
                  bottom: 0;
                  background: rgba(0,0,0,0.8);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  z-index: 1000;
                  cursor: pointer;
                `;
                
                const img = document.createElement('img');
                img.src = result.preview;
                img.style.cssText = `
                  max-width: 90%;
                  max-height: 90%;
                  object-fit: contain;
                `;
                
                modal.appendChild(img);
                modal.onclick = () => document.body.removeChild(modal);
                document.body.appendChild(modal);
              }}
            />
            
            <div style={{ fontSize: '12px', marginBottom: '8px', wordBreak: 'break-all' }}>
              <div style={{ fontWeight: '500' }}>{result.filename}</div>
              <div style={{ color: '#666' }}>
                {result.width} × {result.height}
              </div>
              <div style={{ color: '#666' }}>
                {formatFileSize(result.blob)}
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={() => onDownloadSingle(result)}
              style={{ 
                width: '100%', 
                fontSize: '12px', 
                padding: '6px 12px' 
              }}
            >
              📥 下载
            </button>
          </div>
        ))}
      </div>

      {/* 操作提示 */}
      <div style={{ 
        marginTop: '16px', 
        padding: '12px', 
        background: '#e8f5e8', 
        borderRadius: '6px',
        fontSize: '13px',
        color: '#2e7d32'
      }}>
        💡 提示：点击图片可预览大图，建议使用"下载全部"批量保存
      </div>
    </div>
  );
};

export default ResultsDisplay;
