import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AccueilTailwind() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)' }}>
      {/* Hero Section */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '4rem 1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ 
              fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
              fontWeight: '800', 
              color: '#111827', 
              marginBottom: '1.5rem',
              lineHeight: '1.1'
            }}>
              <span style={{ 
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>SappoDéchet</span>
              <br />
              <span style={{ 
                fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', 
                fontWeight: '600', 
                color: '#4b5563' 
              }}>
                Ensemble pour un environnement plus propre
              </span>
            </h1>
            <p style={{ 
              fontSize: '1.25rem', 
              color: '#6b7280', 
              marginBottom: '2rem', 
              maxWidth: '48rem', 
              margin: '0 auto 2rem auto',
              lineHeight: '1.6'
            }}>
              🌍 Plateforme citoyenne de gestion des déchets en Guinée. 
              Signalez, suivez et contribuez à la propreté de votre quartier.
            </p>
            
            {!isAuthenticated ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
                  <button
                    onClick={() => navigate('/inscription')}
                    style={{
                      background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                      color: 'white',
                      fontWeight: '600',
                      padding: '1rem 2rem',
                      borderRadius: '1rem',
                      fontSize: '1.125rem',
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: '0 10px 25px rgba(5, 150, 105, 0.3)',
                      transition: 'all 0.3s ease',
                      transform: 'translateY(0)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 15px 35px rgba(5, 150, 105, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 10px 25px rgba(5, 150, 105, 0.3)';
                    }}
                  >
                    🚀 Commencer maintenant
                  </button>
                  <button
                    onClick={() => navigate('/connexion')}
                    style={{
                      background: 'white',
                      color: '#059669',
                      fontWeight: '600',
                      padding: '1rem 2rem',
                      borderRadius: '1rem',
                      fontSize: '1.125rem',
                      border: '2px solid #059669',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f0fdf4';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'white';
                    }}
                  >
                    🔑 Se connecter
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (user?.role === 'admin') {
                    navigate('/admin');
                  } else if (user?.role === 'agent') {
                    navigate('/espace-agent');
                  } else {
                    navigate('/espace-citoyen');
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '1rem 2rem',
                  borderRadius: '1rem',
                  fontSize: '1.125rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 10px 25px rgba(5, 150, 105, 0.3)'
                }}
              >
                🏠 Accéder à mon espace
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ padding: '4rem 0', background: 'white' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ 
              fontSize: 'clamp(2rem, 4vw, 3rem)', 
              fontWeight: '800', 
              color: '#111827', 
              marginBottom: '1rem' 
            }}>
              ✨ Comment ça marche ?
            </h2>
            <p style={{ fontSize: '1.25rem', color: '#6b7280' }}>
              Trois étapes simples pour contribuer à la propreté
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '2rem' 
          }}>
            <div style={{
              textAlign: 'center',
              padding: '2rem',
              borderRadius: '1.5rem',
              background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
            }}>
              <div style={{
                width: '4rem',
                height: '4rem',
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto',
                fontSize: '1.5rem'
              }}>
                📍
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>
                1. Signalez
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
                Prenez une photo et localisez les déchets dans votre quartier
              </p>
            </div>

            <div style={{
              textAlign: 'center',
              padding: '2rem',
              borderRadius: '1.5rem',
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
            }}>
              <div style={{
                width: '4rem',
                height: '4rem',
                background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto',
                fontSize: '1.5rem'
              }}>
                🚛
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>
                2. Suivez
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
                Nos équipes interviennent et vous tiennent informé du progrès
              </p>
            </div>

            <div style={{
              textAlign: 'center',
              padding: '2rem',
              borderRadius: '1.5rem',
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
            }}>
              <div style={{
                width: '4rem',
                height: '4rem',
                background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto',
                fontSize: '1.5rem'
              }}>
                🏆
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>
                3. Gagnez
              </h3>
              <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
                Accumulez des points et participez au classement citoyen
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div style={{ 
        padding: '4rem 0', 
        background: 'linear-gradient(135deg, #059669 0%, #2563eb 100%)',
        position: 'relative'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '2rem', 
            textAlign: 'center' 
          }}>
            <div style={{ color: 'white' }}>
              <div style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '0.5rem' }}>500+</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.1rem' }}>📊 Signalements traités</div>
            </div>
            <div style={{ color: 'white' }}>
              <div style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '0.5rem' }}>50+</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.1rem' }}>🏘️ Quartiers couverts</div>
            </div>
            <div style={{ color: 'white' }}>
              <div style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '0.5rem' }}>200+</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.1rem' }}>👥 Citoyens actifs</div>
            </div>
            <div style={{ color: 'white' }}>
              <div style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '0.5rem' }}>95%</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.1rem' }}>⭐ Taux de satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div style={{ 
        padding: '4rem 0', 
        background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
        position: 'relative'
      }}>
        <div style={{ maxWidth: '64rem', margin: '0 auto', textAlign: 'center', padding: '0 1rem' }}>
          <h2 style={{ 
            fontSize: 'clamp(2rem, 4vw, 3rem)', 
            fontWeight: '800', 
            color: 'white', 
            marginBottom: '1.5rem' 
          }}>
            🌟 Prêt à faire la différence ?
          </h2>
          <p style={{ 
            fontSize: '1.25rem', 
            color: '#d1d5db', 
            marginBottom: '2rem',
            lineHeight: '1.6'
          }}>
            Rejoignez la communauté SappoDéchet et contribuez à un environnement plus propre
          </p>
          {!isAuthenticated && (
            <button
              onClick={() => navigate('/inscription')}
              style={{
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                color: 'white',
                fontWeight: '600',
                padding: '1rem 2rem',
                borderRadius: '1rem',
                fontSize: '1.125rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 10px 25px rgba(5, 150, 105, 0.3)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 15px 35px rgba(5, 150, 105, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(5, 150, 105, 0.3)';
              }}
            >
              🎆 Créer mon compte gratuitement
            </button>
          )}
        </div>
      </div>
    </div>
  );
}