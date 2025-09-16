import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SafeHeatMap from '../../components/SafeHeatMap';

export default function AdminDashboardTailwind() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const cards = [
    {
      title: 'Gestion des utilisateurs',
      description: 'Gérez les comptes des citoyens et des agents',
      icon: '👥',
      path: '/admin/utilisateurs',
      color: '#3b82f6',
      bgColor: '#eff6ff'
    },
    {
      title: 'Signalements',
      description: 'Consultez et gérez tous les signalements',
      icon: '📋',
      path: '/admin/signalements',
      color: '#8b5cf6',
      bgColor: '#f3e8ff'
    },
    {
      title: 'Statistiques',
      description: 'Visualisez les statistiques des signalements',
      icon: '📊',
      path: '/admin/statistiques',
      color: '#10b981',
      bgColor: '#f0fdf4'
    },
    {
      title: 'Carte interactive',
      description: 'Visualisez les signalements sur la carte',
      icon: '🗺️',
      path: '/admin/carte',
      color: '#f59e0b',
      bgColor: '#fffbeb'
    }
  ];

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ 
            fontSize: 'clamp(2rem, 4vw, 3rem)', 
            fontWeight: '800', 
            color: '#111827',
            marginBottom: '0.5rem'
          }}>
            👑 Tableau de bord administrateur
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
            Bonjour {user?.nomComplet}, bienvenue dans votre espace d'administration
          </p>
        </div>

        {/* Carte de chaleur */}
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
          padding: '2rem',
          marginBottom: '3rem'
        }}>
          <h2 style={{ 
            fontSize: '1.5rem', 
            fontWeight: '700', 
            color: '#111827', 
            marginBottom: '1.5rem' 
          }}>
            🗺️ Carte des signalements
          </h2>
          <div style={{ borderRadius: '1rem', overflow: 'hidden' }}>
            <SafeHeatMap height="400px" />
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
          gap: '2rem'
        }}>
          {cards.map((card, index) => (
            <div 
              key={index}
              style={{
                background: 'white',
                borderRadius: '1.5rem',
                padding: '2rem',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div style={{
                width: '5rem',
                height: '5rem',
                background: card.bgColor,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto',
                fontSize: '2rem'
              }}>
                {card.icon}
              </div>
              <h3 style={{ 
                fontSize: '1.25rem', 
                fontWeight: '700', 
                color: '#111827', 
                marginBottom: '1rem' 
              }}>
                {card.title}
              </h3>
              <p style={{ 
                color: '#6b7280', 
                marginBottom: '2rem', 
                lineHeight: '1.6' 
              }}>
                {card.description}
              </p>
              <button
                onClick={() => navigate(card.path)}
                style={{
                  background: card.color,
                  color: 'white',
                  fontWeight: '600',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                🚀 Accéder
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}