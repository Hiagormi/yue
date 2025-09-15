import React from 'react';
import { ProcessingStatus as Status } from '../types';

interface ProcessingStatusProps {
  status: Status;
  onCancel?: () => void;
}

const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ status, onCancel }) => {
  if (!status.isProcessing) {
    return null;
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
          处理进度
        </h2>
        {onCancel && (
          <button className="btn btn-danger" onClick={onCancel}>
            取消
          </button>
        )}
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', color: '#666' }}>
            {status.message}
          </span>
          <span style={{ fontSize: '14px', fontWeight: '500' }}>
            {Math.round(status.progress)}%
          </span>
        </div>
        
        <div className="progress">
          <div 
            className="progress-bar" 
            style={{ width: `${status.progress}%` }}
          />
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
        gap: '12px',
        fontSize: '14px'
      }}>
        <div style={{ textAlign: 'center', padding: '8px', background: '#f8f9fa', borderRadius: '6px' }}>
          <div style={{ color: '#666', marginBottom: '2px' }}>当前图片</div>
          <div style={{ fontWeight: '500' }}>{status.currentImage} / {status.totalImages}</div>
        </div>
        
        <div style={{ textAlign: 'center', padding: '8px', background: '#f8f9fa', borderRadius: '6px' }}>
          <div style={{ color: '#666', marginBottom: '2px' }}>当前切片</div>
          <div style={{ fontWeight: '500' }}>{status.currentSlice} / {status.totalSlices}</div>
        </div>
      </div>

      {/* 处理提示 */}
      <div style={{ 
        marginTop: '16px', 
        padding: '12px', 
        background: '#e3f2fd', 
        borderRadius: '6px',
        fontSize: '13px',
        color: '#1565c0',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <div className="loading" style={{ width: '16px', height: '16px' }}></div>
        <span>正在处理中，请稍候...</span>
      </div>
    </div>
  );
};

export default ProcessingStatus;
