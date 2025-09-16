import { useNavigate } from 'react-router-dom';

export default function FooterTailwind() {
  const navigate = useNavigate();

  return (
    <footer style={{
      background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
      color: 'white',
      padding: '3rem 1rem 1rem 1rem'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {/* Logo et description */}
          <div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem'
              }}>
                🌱
              </div>
              <span style={{ 
                fontSize: '1.5rem', 
                fontWeight: '800',
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                SappoDéchet
              </span>
            </div>
            <p style={{ 
              color: '#d1d5db', 
              lineHeight: '1.6',
              marginBottom: '1rem'
            }}>
              Plateforme citoyenne de gestion des déchets en Guinée. 
              Ensemble pour un environnement plus propre et durable.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(5, 150, 105, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                📧
              </div>
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(5, 150, 105, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                📱
              </div>
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(5, 150, 105, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                🌐
              </div>
            </div>
          </div>

          {/* Navigation rapide */}
          <div>
            <h3 style={{ 
              fontSize: '1.125rem', 
              fontWeight: '700', 
              marginBottom: '1rem',
              color: 'white'
            }}>
              🚀 Navigation rapide
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { label: 'Accueil', path: '/' },
                { label: 'Plannings', path: '/plannings' },
                { label: 'Classement', path: '/classement' },
                { label: 'Connexion', path: '/connexion' },
                { label: 'Inscription', path: '/inscription' }
              ].map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#d1d5db',
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '0.25rem 0',
                    transition: 'color 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#10b981';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#d1d5db';
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fonctionnalités */}
          <div>
            <h3 style={{ 
              fontSize: '1.125rem', 
              fontWeight: '700', 
              marginBottom: '1rem',
              color: 'white'
            }}>
              ✨ Fonctionnalités
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                '📍 Signalement géolocalisé',
                '📷 Capture photo intégrée',
                '🔄 Suivi en temps réel',
                '🏆 Système de points',
                '📊 Statistiques détaillées',
                '🗺️ Carte interactive'
              ].map((feature, index) => (
                <div
                  key={index}
                  style={{
                    color: '#d1d5db',
                    padding: '0.25rem 0',
                    fontSize: '0.875rem'
                  }}
                >
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 style={{ 
              fontSize: '1.125rem', 
              fontWeight: '700', 
              marginBottom: '1rem',
              color: 'white'
            }}>
              📞 Contact
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>📧</span>
                <span style={{ color: '#d1d5db', fontSize: '0.875rem' }}>
                  contact@sappodechet.gn
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>📱</span>
                <span style={{ color: '#d1d5db', fontSize: '0.875rem' }}>
                  +224 XXX XX XX XX
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>📍</span>
                <span style={{ color: '#d1d5db', fontSize: '0.875rem' }}>
                  Conakry, Guinée
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Séparateur */}
        <div style={{ 
          height: '1px', 
          background: 'rgba(255, 255, 255, 0.1)', 
          margin: '2rem 0 1rem 0' 
        }}></div>

        {/* Copyright */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
            © 2024 SappoDéchet. Tous droits réservés. 🌍 Pour un environnement plus propre.
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              style={{
                background: 'none',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer',
                fontSize: '0.875rem',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
              }}
            >
              Politique de confidentialité
            </button>
            <button
              style={{
                background: 'none',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer',
                fontSize: '0.875rem',
                transition: 'color 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
              }}
            >
              Conditions d'utilisation
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}