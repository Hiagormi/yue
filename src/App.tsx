import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import ImageUpload from './components/ImageUpload';
import ImagePreview from './components/ImagePreview';
import ParamsPanel from './components/ParamsPanel';
import ProcessingStatus from './components/ProcessingStatus';
import ResultsDisplay from './components/ResultsDisplay';
import ErrorBoundary from './components/ErrorBoundary';
import { useImageProcessor } from './hooks/useImageProcessor';
import { ImageFile, SliceParams, DEFAULT_PARAMS } from './types';
import { saveParams, loadParams, clearParams } from './utils/storage';
import { downloadSingle, downloadAsZip, generateZipFileName, checkDownloadSupport, checkZipSupport } from './utils/downloader';

function App() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [params, setParams] = useState<SliceParams>(DEFAULT_PARAMS);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const {
    status,
    results,
    error,
    startProcessing,
    cancelProcessing,
    clearResults,
    clearError,
    isProcessing
  } = useImageProcessor();

  // 加载保存的参数
  useEffect(() => {
    const savedParams = loadParams();
    setParams(savedParams);
  }, []);

  // 检查浏览器兼容性
  useEffect(() => {
    if (!checkDownloadSupport()) {
      alert('您的浏览器不支持文件下载功能，请升级到最新版本的 Chrome、Firefox 或 Edge');
    }
    if (!checkZipSupport()) {
      console.warn('ZIP功能可能不可用');
    }
  }, []);

  // 添加图片
  const handleImagesAdd = useCallback((newImages: ImageFile[]) => {
    setImages(prev => [...prev, ...newImages]);
    clearError();
  }, [clearError]);

  // 移除图片
  const handleImageRemove = useCallback((id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  }, []);

  // 参数变更
  const handleParamsChange = useCallback((newParams: SliceParams) => {
    setParams(newParams);
    saveParams(newParams);
  }, []);

  // 重置参数
  const handleParamsReset = useCallback(() => {
    setParams(DEFAULT_PARAMS);
    clearParams();
  }, []);

  // 开始处理
  const handleStartProcessing = useCallback(async () => {
    if (images.length === 0) {
      alert('请先添加图片');
      return;
    }

    try {
      await startProcessing(images, params);
    } catch (err) {
      console.error('处理失败:', err);
    }
  }, [images, params, startProcessing]);

  // 下载单个文件
  const handleDownloadSingle = useCallback((result: any) => {
    try {
      downloadSingle(result);
    } catch (err) {
      console.error('下载失败:', err);
      alert('下载失败，请重试');
    }
  }, []);

  // 下载全部文件
  const handleDownloadAll = useCallback(async () => {
    if (results.length === 0) return;

    setDownloadingZip(true);
    try {
      const zipFileName = generateZipFileName(results);
      await downloadAsZip(results, zipFileName, (current, total, message) => {
        // 可以在这里显示ZIP生成进度
        console.log(`ZIP进度: ${current}/${total} - ${message}`);
      });
    } catch (err) {
      console.error('批量下载失败:', err);
      alert('批量下载失败，请重试');
    } finally {
      setDownloadingZip(false);
    }
  }, [results]);

  // 清空所有数据
  const handleClearAll = useCallback(() => {
    setImages([]);
    clearResults();
    clearError();
  }, [clearResults, clearError]);

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Header />
        
        <div className="container">
          {/* 错误提示 */}
          {error && (
            <div style={{
              background: '#f8d7da',
              border: '1px solid #f5c6cb',
              color: '#721c24',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>❌ {error}</span>
              <button
                onClick={clearError}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#721c24',
                  cursor: 'pointer',
                  fontSize: '18px',
                  padding: '0 4px'
                }}
              >
                ×
              </button>
            </div>
          )}

          {/* 图片上传 */}
          <ImageUpload
            onImagesAdd={handleImagesAdd}
            disabled={isProcessing}
          />

          {/* 图片预览 */}
          {images.length > 0 && (
            <ImagePreview
              images={images}
              params={params}
              onRemoveImage={handleImageRemove}
            />
          )}

          {/* 参数设置 */}
          <ParamsPanel
            params={params}
            onChange={handleParamsChange}
            onReset={handleParamsReset}
            disabled={isProcessing}
          />

          {/* 操作按钮 */}
          <div className="card">
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                onClick={handleStartProcessing}
                disabled={isProcessing || images.length === 0}
                style={{ fontSize: '16px', padding: '12px 32px' }}
              >
                {isProcessing ? (
                  <>
                    <div className="loading" style={{ marginRight: '8px' }}></div>
                    处理中...
                  </>
                ) : (
                  <>
                    ✂️ 开始切割
                  </>
                )}
              </button>

              {results.length > 0 && (
                <button
                  className="btn btn-success"
                  onClick={handleDownloadAll}
                  disabled={downloadingZip}
                  style={{ fontSize: '16px', padding: '12px 32px' }}
                >
                  {downloadingZip ? (
                    <>
                      <div className="loading" style={{ marginRight: '8px' }}></div>
                      打包中...
                    </>
                  ) : (
                    <>
                      📦 下载全部
                    </>
                  )}
                </button>
              )}

              <button
                className="btn btn-secondary"
                onClick={handleClearAll}
                disabled={isProcessing}
              >
                🗑️ 清空全部
              </button>
            </div>
          </div>

          {/* 处理状态 */}
          <ProcessingStatus
            status={status}
            onCancel={cancelProcessing}
          />

          {/* 结果展示 */}
          <ResultsDisplay
            results={results}
            onDownloadSingle={handleDownloadSingle}
            onDownloadAll={handleDownloadAll}
            onClear={clearResults}
          />

          {/* 页脚说明 */}
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#666',
            fontSize: '14px'
          }}>
            <p style={{ marginBottom: '8px' }}>
              🔒 所有处理均在本地完成，不会上传任何图片数据
            </p>
            <p style={{ margin: 0 }}>
              SliceShot v1.0 - 长截图切割工具
            </p>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
