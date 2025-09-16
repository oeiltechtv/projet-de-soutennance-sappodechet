import { Outlet } from 'react-router-dom';
import { Suspense } from 'react';
import NavigationTailwind from './components/NavigationTailwind';
import FooterTailwind from './components/FooterTailwind';

export default function App() {

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavigationTailwind />
      
      <Suspense fallback={
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '60vh',
          flexDirection: 'column'
        }}>
          <div style={{
            width: '3rem',
            height: '3rem',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #059669',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Chargement...</p>
        </div>
      }>
        <main style={{ flex: 1 }}>
          <Outlet />
        </main>
      </Suspense>

      <FooterTailwind />
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}