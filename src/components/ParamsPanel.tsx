import React from 'react';
import { SliceParams } from '../types';

interface ParamsPanelProps {
  params: SliceParams;
  onChange: (params: SliceParams) => void;
  onReset: () => void;
  disabled?: boolean;
}

const ParamsPanel: React.FC<ParamsPanelProps> = ({ 
  params, 
  onChange, 
  onReset, 
  disabled = false 
}) => {
  const handleChange = (key: keyof SliceParams, value: any) => {
    onChange({
      ...params,
      [key]: value
    });
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
          切割参数
        </h2>
        <button
          className="btn btn-secondary"
          onClick={onReset}
          disabled={disabled}
          style={{ fontSize: '12px', padding: '6px 12px' }}
        >
          恢复默认
        </button>
      </div>

      <div className="params-grid">
        {/* 切割长度 */}
        <div className="form-group">
          <label className="form-label tooltip" data-tooltip="每张输出图片的高度">
            切割长度 (px) *
          </label>
          <input
            type="number"
            className="form-input"
            value={params.sliceHeight}
            onChange={(e) => handleChange('sliceHeight', Math.max(200, Math.min(50000, parseInt(e.target.value) || 200)))}
            min={200}
            max={50000}
            disabled={disabled}
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            范围: 200-50000px
          </small>
        </div>

        {/* 重叠高度 */}
        <div className="form-group">
          <label className="form-label tooltip" data-tooltip="相邻图片之间的重叠区域">
            重叠高度 (px)
          </label>
          <input
            type="number"
            className="form-input"
            value={params.overlapHeight}
            onChange={(e) => handleChange('overlapHeight', Math.max(0, Math.min(1000, parseInt(e.target.value) || 0)))}
            min={0}
            max={1000}
            disabled={disabled}
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            范围: 0-1000px
          </small>
        </div>

        {/* 起始偏移 */}
        <div className="form-group">
          <label className="form-label tooltip" data-tooltip="从原图顶部向下跳过的高度">
            起始偏移 (px)
          </label>
          <input
            type="number"
            className="form-input"
            value={params.startOffset}
            onChange={(e) => handleChange('startOffset', Math.max(0, Math.min(5000, parseInt(e.target.value) || 0)))}
            min={0}
            max={5000}
            disabled={disabled}
          />
          <small style={{ color: '#666', fontSize: '12px' }}>
            范围: 0-5000px
          </small>
        </div>

        {/* 输出格式 */}
        <div className="form-group">
          <label className="form-label">
            输出格式
          </label>
          <select
            className="form-select"
            value={params.outputFormat}
            onChange={(e) => handleChange('outputFormat', e.target.value as 'png' | 'jpeg' | 'webp')}
            disabled={disabled}
          >
            <option value="png">PNG (无损)</option>
            <option value="jpeg">JPEG (有损)</option>
            <option value="webp">WebP (现代格式)</option>
          </select>
        </div>

        {/* JPEG质量 */}
        {params.outputFormat === 'jpeg' && (
          <div className="form-group">
            <label className="form-label">
              JPEG 质量 ({Math.round(params.jpegQuality * 100)}%)
            </label>
            <input
              type="range"
              className="form-input"
              value={params.jpegQuality}
              onChange={(e) => handleChange('jpegQuality', parseFloat(e.target.value))}
              min={0.3}
              max={0.95}
              step={0.05}
              disabled={disabled}
              style={{ 
                background: `linear-gradient(to right, #dc3545 0%, #ffc107 50%, #28a745 100%)`,
                height: '6px'
              }}
            />
            <small style={{ color: '#666', fontSize: '12px' }}>
              范围: 30%-95%
            </small>
          </div>
        )}

        {/* 背景色 */}
        {params.outputFormat === 'jpeg' && (
          <div className="form-group">
            <label className="form-label tooltip" data-tooltip="透明图片转JPEG时的填充背景色">
              背景色
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="color"
                value={params.backgroundColor}
                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                disabled={disabled}
                style={{
                  width: '40px',
                  height: '40px',
                  border: '2px solid #e1e5e9',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              />
              <input
                type="text"
                className="form-input"
                value={params.backgroundColor}
                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                placeholder="#ffffff"
                disabled={disabled}
                style={{ flex: 1 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 参数说明 */}
      <div style={{ 
        marginTop: '20px', 
        padding: '16px', 
        background: '#f8f9fa', 
        borderRadius: '8px',
        fontSize: '14px',
        color: '#666'
      }}>
        <h4 style={{ margin: '0 0 8px 0', color: '#333', fontSize: '14px' }}>参数说明:</h4>
        <ul style={{ margin: 0, paddingLeft: '16px' }}>
          <li>切割长度：每张输出图片的高度，最后一张可能小于此值</li>
          <li>重叠高度：相邻图片重叠的像素数，用于保持内容连续性</li>
          <li>起始偏移：跳过原图顶部的像素数，用于去除不需要的部分</li>
          <li>PNG格式无损但文件较大，JPEG有损但文件较小</li>
        </ul>
      </div>
    </div>
  );
};

export default ParamsPanel;
