import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function NavigationTailwind() {
  const { user, deconnexion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    deconnexion();
    navigate('/');
    setUserMenuOpen(false);
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getNavItems = () => {
    if (!user) {
      return [
        { label: 'Accueil', path: '/', icon: '🏠' },
        { label: 'Plannings', path: '/plannings', icon: '📅' },
        { label: 'Classement', path: '/classement', icon: '🏆' }
      ];
    }

    const baseItems = [
      { label: 'Accueil', path: '/', icon: '🏠' },
      { label: 'Plannings', path: '/plannings', icon: '📅' },
      { label: 'Classement', path: '/classement', icon: '🏆' }
    ];

    if (user.role === 'admin') {
      return [
        ...baseItems,
        { label: 'Administration', path: '/admin', icon: '👑' }
      ];
    }

    if (user.role === 'agent') {
      return [
        ...baseItems,
        { label: 'Espace Agent', path: '/espace-agent', icon: '🛠️' }
      ];
    }

    return [
      ...baseItems,
      { label: 'Mon Espace', path: '/espace-citoyen', icon: '👤' }
    ];
  };

  const navItems = getNavItems();

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      borderBottom: '3px solid #059669'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '4.5rem' }}>
          {/* Logo */}
          <div 
            onClick={() => navigate('/')}
            style={{ 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              transition: 'all 0.2s ease',
              padding: '0.75rem 1.25rem',
              borderRadius: '15px',
              background: 'rgba(5, 150, 105, 0.05)'
            }}
          >
            <div style={{
              width: '50px',
              height: '50px',
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(5, 150, 105, 0.4)',
              border: '2px solid rgba(255, 255, 255, 0.2)'
            }}>
              <span style={{ fontSize: '24px', color: 'white' }}>🌱</span>
            </div>
            <div>
              <div style={{ 
                fontSize: '28px', 
                fontWeight: '800',
                color: '#059669',
                letterSpacing: '-1px',
                lineHeight: '1'
              }}>
                SappoDéchet
              </div>
              <div style={{
                fontSize: '12px',
                color: '#059669',
                fontWeight: '600',
                opacity: 0.8,
                marginTop: '2px'
              }}>
                🌍 Environnement Propre
              </div>
            </div>
          </div>

          {/* Navigation Desktop */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  style={{
                    background: isActive(item.path) 
                      ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' 
                      : 'rgba(255, 255, 255, 0.8)',
                    border: '2px solid ' + (isActive(item.path) ? '#059669' : '#e5e7eb'),
                    padding: '12px 20px',
                    borderRadius: '25px',
                    cursor: 'pointer',
                    fontWeight: '700',
                    fontSize: '14px',
                    color: isActive(item.path) ? 'white' : '#374151',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: isActive(item.path) 
                      ? '0 8px 20px rgba(5, 150, 105, 0.3)' 
                      : '0 4px 10px rgba(0, 0, 0, 0.1)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  <span style={{ fontSize: '16px' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Notifications */}
            {user && <NotificationBell />}

            {/* User Menu */}
            {user ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    border: '2px solid #059669',
                    borderRadius: '25px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 6px 20px rgba(5, 150, 105, 0.2)'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: user.photoProfil ? 'transparent' : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '16px',
                    fontWeight: '800',
                    overflow: 'hidden'
                  }}>
                    {user.photoProfil ? (
                      <img 
                        src={`http://localhost:5000/uploads/${user.photoProfil}`}
                        alt={user.nomComplet}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.parentElement!.innerHTML = user.nomComplet.charAt(0).toUpperCase();
                          e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #059669 0%, #10b981 100%)';
                        }}
                      />
                    ) : (
                      user.nomComplet.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#059669' }}>
                      {user.nomComplet.split(' ')[0]}
                    </div>
                    <div style={{ fontSize: '12px', color: '#059669', fontWeight: '600', opacity: 0.8 }}>
                      {user.role === 'admin' ? '👑 Admin' : user.role === 'agent' ? '🛠️ Agent' : '👤 Citoyen'}
                    </div>
                  </div>
                </button>
                
                {userMenuOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '10px',
                    background: 'white',
                    borderRadius: '20px',
                    boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)',
                    border: '2px solid #059669',
                    minWidth: '220px',
                    overflow: 'hidden',
                    zIndex: 100
                  }}>
                    <div style={{ padding: '20px', borderBottom: '2px solid #f0fdf4' }}>
                      <div style={{ fontSize: '16px', fontWeight: '700', color: '#059669' }}>
                        {user.nomComplet}
                      </div>
                      <div style={{ fontSize: '12px', color: '#059669', opacity: 0.8 }}>
                        {user.email}
                      </div>
                    </div>
                    <div style={{ padding: '10px' }}>
                      <button
                        onClick={() => {
                          if (user.role === 'admin') navigate('/admin');
                          else if (user.role === 'agent') navigate('/espace-agent');
                          else navigate('/espace-citoyen');
                          setUserMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '15px 20px',
                          background: 'rgba(5, 150, 105, 0.1)',
                          border: '1px solid #059669',
                          borderRadius: '15px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '14px',
                          color: '#059669',
                          fontWeight: '700',
                          marginBottom: '8px'
                        }}
                      >
                        🏠 Mon Tableau de Bord
                      </button>
                      <button
                        onClick={handleLogout}
                        style={{
                          width: '100%',
                          padding: '15px 20px',
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid #ef4444',
                          borderRadius: '15px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '14px',
                          color: '#ef4444',
                          fontWeight: '700'
                        }}
                      >
                        🚪 Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => navigate('/connexion')}
                  style={{
                    background: 'rgba(255, 255, 255, 0.9)',
                    color: '#059669',
                    border: '2px solid #059669',
                    padding: '12px 20px',
                    borderRadius: '25px',
                    cursor: 'pointer',
                    fontWeight: '700',
                    fontSize: '14px'
                  }}
                >
                  🔑 Connexion
                </button>
                <button
                  onClick={() => navigate('/inscription')}
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                    color: 'white',
                    border: '2px solid #059669',
                    padding: '12px 20px',
                    borderRadius: '25px',
                    cursor: 'pointer',
                    fontWeight: '700',
                    fontSize: '14px'
                  }}
                >
                  📝 Inscription
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {userMenuOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50
          }}
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </nav>
  );
}