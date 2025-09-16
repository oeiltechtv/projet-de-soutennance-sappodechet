import React, { useState, useEffect } from 'react';
import api from '../api/client';

interface User {
  _id: string;
  nomComplet: string;
  points: number;
  quartier?: string;
  createdAt: string;
  rank: number;
  badge?: string;
}

interface QuarterRanking {
  _id: string;
  totalPoints: number;
  userCount: number;
  avgPoints: number;
  rank: number;
  badge?: string;
}

interface QuarterStats {
  _id: string;
  totalReports: number;
  resolvedReports: number;
  resolutionRate: number;
}

interface RankingData {
  topUsers: User[];
  quarterRanking: QuarterRanking[];
  quarterStats: QuarterStats[];
  stats: {
    totalUsers: number;
    totalPoints: number;
    avgPointsPerUser: number;
  };
}

const ClassementTailwind: React.FC = () => {
  const [data, setData] = useState<RankingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  const loadRankingData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get('/api/users/ranking');
      console.log('=== DONNÉES REÇUES ===');
      console.log('Response complet:', response.data);
      setData(response.data.data);
    } catch (error) {
      console.error('Erreur chargement classement:', error);
      setError('Impossible de charger le classement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRankingData();
  }, []);

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return '#FFD700'; // Or
      case 2: return '#C0C0C0'; // Argent
      case 3: return '#CD7F32'; // Bronze
      default: return '#e5e7eb';
    }
  };

  const getProgressColor = (rate: number) => {
    if (rate >= 80) return '#10b981';
    if (rate >= 60) return '#f59e0b';
    return '#ef4444';
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        padding: '2rem'
      }}>
        <div style={{
          width: '4rem',
          height: '4rem',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #059669',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ marginTop: '1rem', color: '#6b7280' }}>
          Chargement du classement...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
        padding: '2rem 1rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
          border: '1px solid #fca5a5',
          borderRadius: '0.75rem',
          padding: '1rem',
          color: '#dc2626',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          {error || 'Erreur lors du chargement des données'}
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
          <h1 style={{ 
            fontSize: 'clamp(2rem, 4vw, 3rem)', 
            fontWeight: '800', 
            color: '#111827',
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem'
          }}>
            🏆 Classement & Gamification
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
            Découvrez les citoyens et quartiers les plus engagés
          </p>
        </div>

        {/* Statistiques globales */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '2rem',
          marginBottom: '3rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            padding: '2rem',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '4rem',
              height: '4rem',
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
              fontSize: '1.5rem'
            }}>
              ⭐
            </div>
            <h3 style={{ 
              fontSize: '2rem', 
              fontWeight: '800', 
              color: '#3b82f6', 
              marginBottom: '0.5rem' 
            }}>
              {data.stats.totalPoints.toLocaleString()}
            </h3>
            <p style={{ color: '#6b7280' }}>Points totaux</p>
          </div>
          
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            padding: '2rem',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '4rem',
              height: '4rem',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
              fontSize: '1.5rem'
            }}>
              📈
            </div>
            <h3 style={{ 
              fontSize: '2rem', 
              fontWeight: '800', 
              color: '#10b981', 
              marginBottom: '0.5rem' 
            }}>
              {data.stats.totalUsers}
            </h3>
            <p style={{ color: '#6b7280' }}>Citoyens actifs</p>
          </div>
          
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            padding: '2rem',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '4rem',
              height: '4rem',
              background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
              fontSize: '1.5rem'
            }}>
              📍
            </div>
            <h3 style={{ 
              fontSize: '2rem', 
              fontWeight: '800', 
              color: '#06b6d4', 
              marginBottom: '0.5rem' 
            }}>
              {Math.round(data.stats.avgPointsPerUser)}
            </h3>
            <p style={{ color: '#6b7280' }}>Points moyens/citoyen</p>
          </div>
        </div>

        {/* Onglets */}
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem',
          overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
            {['🏆 Top Citoyens', '🏘️ Classement Quartiers', '📊 Quartiers les plus propres'].map((label, index) => (
              <button
                key={index}
                onClick={() => setTabValue(index)}
                style={{
                  flex: 1,
                  padding: '1rem',
                  border: 'none',
                  background: tabValue === index ? '#f9fafb' : 'white',
                  color: tabValue === index ? '#059669' : '#6b7280',
                  fontWeight: tabValue === index ? '600' : '400',
                  cursor: 'pointer',
                  borderBottom: tabValue === index ? '2px solid #059669' : 'none',
                  fontSize: '1rem'
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Contenu des onglets */}
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
          padding: '2rem'
        }}>
          {tabValue === 0 && (
            <div>
              <h2 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '700', 
                marginBottom: '2rem',
                color: '#111827'
              }}>
                🥇 Top 10 des citoyens les plus engagés
              </h2>
              
              {/* Podium */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                gap: '2rem',
                marginBottom: '3rem'
              }}>
                {data.topUsers.slice(0, 3).map((user) => (
                  <div 
                    key={user._id}
                    style={{
                      textAlign: 'center',
                      padding: '2rem',
                      borderRadius: '1rem',
                      border: `3px solid ${getRankColor(user.rank)}`,
                      position: 'relative',
                      background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)'
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: '-15px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '2rem',
                      background: 'white',
                      padding: '0 8px',
                      borderRadius: '50%'
                    }}>
                      {user.badge || (user.rank === 1 ? '🏆' : user.rank === 2 ? '🥈' : '🥉')}
                    </div>
                    <div style={{
                      width: '5rem',
                      height: '5rem',
                      background: getRankColor(user.rank),
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 1rem auto',
                      color: 'white',
                      fontSize: '2rem',
                      fontWeight: '800'
                    }}>
                      {user.rank}
                    </div>
                    <h3 style={{ 
                      fontSize: '1.25rem', 
                      fontWeight: '700', 
                      marginBottom: '0.5rem',
                      color: '#111827'
                    }}>
                      {user.nomComplet}
                    </h3>
                    <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                      {user.quartier || 'Quartier non spécifié'}
                    </p>
                    <span style={{
                      background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '9999px',
                      fontSize: '1rem',
                      fontWeight: '600'
                    }}>
                      {user.points} points
                    </span>
                  </div>
                ))}
              </div>

              {/* Tableau complet */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Rang</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Citoyen</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Quartier</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Points</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>Badge</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topUsers.map((user, index) => (
                      <tr 
                        key={user._id}
                        style={{ 
                          borderTop: index > 0 ? '1px solid #e5e7eb' : 'none'
                        }}
                      >
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            background: getRankColor(user.rank),
                            color: user.rank <= 3 ? 'white' : 'black',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '500'
                          }}>
                            {user.rank}
                          </span>
                        </td>
                        <td style={{ 
                          padding: '1rem',
                          fontWeight: user.rank <= 3 ? '700' : '400',
                          color: '#111827'
                        }}>
                          {user.nomComplet}
                        </td>
                        <td style={{ padding: '1rem', color: '#6b7280' }}>
                          {user.quartier || 'Non renseigné'}
                        </td>
                        <td style={{ 
                          padding: '1rem', 
                          textAlign: 'right',
                          fontWeight: '700',
                          color: '#059669'
                        }}>
                          {user.points}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center', fontSize: '1.5rem' }}>
                          {user.badge || ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tabValue === 1 && (
            <div>
              <h2 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '700', 
                marginBottom: '2rem',
                color: '#111827'
              }}>
                🏘️ Classement des quartiers par points
              </h2>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Rang</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Quartier</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Points totaux</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Citoyens actifs</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Moyenne/citoyen</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>Badge</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.quarterStats && Array.isArray(data.quarterStats) && data.quarterStats.length > 0 ? (
                      data.quarterStats
                        .filter(quarter => quarter && quarter._id)
                        .sort((a, b) => (b?.totalReports || 0) - (a?.totalReports || 0))
                        .map((quarter, index) => (
                          <tr 
                            key={quarter._id || index}
                            style={{ 
                              borderTop: index > 0 ? '1px solid #e5e7eb' : 'none'
                            }}
                          >
                            <td style={{ padding: '1rem' }}>
                              <span style={{
                                background: getRankColor(index + 1),
                                color: index < 3 ? 'white' : 'black',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '9999px',
                                fontSize: '0.875rem',
                                fontWeight: '500'
                              }}>
                                {index + 1}
                              </span>
                            </td>
                            <td style={{ 
                              padding: '1rem',
                              fontWeight: index < 3 ? '700' : '400',
                              color: '#111827'
                            }}>
                              {quarter._id || 'Quartier inconnu'}
                            </td>
                            <td style={{ 
                              padding: '1rem', 
                              textAlign: 'right',
                              fontWeight: '700',
                              color: '#059669'
                            }}>
                              {(quarter.totalReports || 0) * 10}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right', color: '#6b7280' }}>
                              {quarter.totalReports || 0}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right', color: '#6b7280' }}>
                              10
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center', fontSize: '1.5rem' }}>
                              {index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''}
                            </td>
                          </tr>
                        ))
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                          Aucun quartier trouvé dans les signalements.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tabValue === 2 && (
            <div>
              <h2 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '700', 
                marginBottom: '2rem',
                color: '#111827'
              }}>
                📊 Quartiers les plus propres (taux de résolution)
              </h2>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Quartier</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Signalements totaux</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Résolus</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Taux de résolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.quarterStats && Array.isArray(data.quarterStats) ? (
                      data.quarterStats
                        .filter(quarter => quarter && quarter._id)
                        .map((quarter, index) => (
                          <tr 
                            key={quarter._id}
                            style={{ 
                              borderTop: index > 0 ? '1px solid #e5e7eb' : 'none'
                            }}
                          >
                            <td style={{ padding: '1rem', fontWeight: '700', color: '#111827' }}>
                              {quarter._id || 'Quartier inconnu'}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right', color: '#6b7280' }}>
                              {quarter.totalReports || 0}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'right', color: '#6b7280' }}>
                              {quarter.resolvedReports || 0}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                  flex: 1,
                                  height: '8px',
                                  background: '#e5e7eb',
                                  borderRadius: '4px',
                                  overflow: 'hidden'
                                }}>
                                  <div style={{
                                    width: `${quarter.resolutionRate || 0}%`,
                                    height: '100%',
                                    background: getProgressColor(quarter.resolutionRate || 0),
                                    borderRadius: '4px'
                                  }}></div>
                                </div>
                                <span style={{ 
                                  fontWeight: '700',
                                  color: getProgressColor(quarter.resolutionRate || 0),
                                  minWidth: '3rem'
                                }}>
                                  {Math.round(quarter.resolutionRate || 0)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))
                    ) : (
                      <tr>
                        <td colSpan={4} style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                          Aucune donnée disponible.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ClassementTailwind;