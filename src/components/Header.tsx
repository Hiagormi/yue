import React from 'react';

const Header: React.FC = () => {
  return (
    <header style={{ 
      background: 'white', 
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '20px'
    }}>
      <div className="container" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        padding: '16px 20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '32px', 
            height: '32px', 
            background: 'linear-gradient(45deg, #007bff, #0056b3)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px'
          }}>
            S
          </div>
          <div>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: '600', 
              margin: 0,
              color: '#333'
            }}>
              SliceShot
            </h1>
            <p style={{ 
              fontSize: '14px', 
              color: '#666', 
              margin: 0
            }}>
              长截图切割工具
            </p>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ 
            fontSize: '14px', 
            color: '#666',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ 
              width: '8px', 
              height: '8px', 
              background: '#28a745', 
              borderRadius: '50%'
            }}></span>
            本地处理，保护隐私
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
