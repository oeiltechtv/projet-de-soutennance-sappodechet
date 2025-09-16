import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../../api/client';

const DEFAULT_STATS = {
  general: {
    totalSignalements: 0,
    signalementsTraites: 0,
    signalementsEnCours: 0,
    signalementsEnAttente: 0,
    tauxResolution: 0,
    tempsResolutionMoyen: 0
  },
  periods: {
    thisWeek: 0,
    thisMonth: 0,
    thisYear: 0
  },
  evolutionMensuelle: [],
  repartitionParType: [],
  repartitionParQuartier: []
};

const COLORS = ['#059669', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function StatistiquesTailwind() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('7days');
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        
        console.log('Tentative de récupération des statistiques...');
        const response = await api.get('/api/statistics');
        console.log('Réponse API statistiques:', response);
        setStats(response.data);
        
      } catch (error: any) {
        console.error('Erreur lors de la récupération des statistiques:', error);
        setError(error.response?.data?.message || 'Erreur lors du chargement des statistiques');
        setStats(DEFAULT_STATS);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [timeRange]);

  const StatCard = ({ title, value, subtitle, color, bgColor, icon }: { 
    title: string; 
    value: string | number; 
    subtitle: string; 
    color: string;
    bgColor: string;
    icon: string;
  }) => (
    <div style={{
      background: 'white',
      borderRadius: '1.5rem',
      padding: '2rem',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
      textAlign: 'center',
      transition: 'all 0.3s ease'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.15)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
    }}>
      <div style={{
        width: '4rem',
        height: '4rem',
        background: bgColor,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 1rem auto',
        fontSize: '1.5rem'
      }}>
        {icon}
      </div>
      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
        {title}
      </p>
      <h3 style={{ 
        fontSize: '2rem', 
        fontWeight: '800', 
        color: color, 
        marginBottom: '0.5rem' 
      }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </h3>
      <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
        {subtitle}
      </p>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'white',
          padding: '0.75rem',
          borderRadius: '0.5rem',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          border: '1px solid #e5e7eb'
        }}>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            {`${label} : ${payload[0].value} signalements`}
          </p>
        </div>
      );
    }
    return null;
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
          Chargement des statistiques...
        </p>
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
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '3rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <h1 style={{ 
            fontSize: 'clamp(1.5rem, 3vw, 2rem)', 
            fontWeight: '800', 
            color: '#111827'
          }}>
            📊 Tableau de bord statistique
          </h1>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              border: '2px solid #e5e7eb',
              fontSize: '1rem',
              outline: 'none',
              background: 'white',
              minWidth: '150px'
            }}
          >
            <option value="7days">7 derniers jours</option>
            <option value="30days">30 derniers jours</option>
            <option value="90days">90 derniers jours</option>
            <option value="year">Cette année</option>
          </select>
        </div>

        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
            border: '1px solid #fca5a5',
            borderRadius: '0.75rem',
            padding: '1rem',
            marginBottom: '2rem',
            color: '#dc2626'
          }}>
            {error}
          </div>
        )}

        {/* Cartes principales */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '2rem',
          marginBottom: '3rem'
        }}>
          <StatCard 
            title="Signalements totaux" 
            value={stats.general?.totalSignalements || 0} 
            subtitle="Depuis le début"
            color="#3b82f6"
            bgColor="#eff6ff"
            icon="📋"
          />
          <StatCard 
            title="Traités" 
            value={stats.general?.signalementsTraites || 0} 
            subtitle={`${stats.general?.tauxResolution || 0}% du total`}
            color="#10b981"
            bgColor="#f0fdf4"
            icon="✅"
          />
          <StatCard 
            title="En cours" 
            value={stats.general?.signalementsEnCours || 0} 
            subtitle="En cours de traitement"
            color="#f59e0b"
            bgColor="#fffbeb"
            icon="🔄"
          />
          <StatCard 
            title="En attente" 
            value={stats.general?.signalementsEnAttente || 0} 
            subtitle="En attente de prise en charge"
            color="#ef4444"
            bgColor="#fef2f2"
            icon="⏳"
          />
        </div>

        {/* Cartes secondaires */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '2rem',
          marginBottom: '3rem'
        }}>
          <StatCard 
            title="Cette semaine" 
            value={stats.periods?.thisWeek || 0} 
            subtitle="Nouveaux signalements"
            color="#8b5cf6"
            bgColor="#f3e8ff"
            icon="📅"
          />
          <StatCard 
            title="Ce mois" 
            value={stats.periods?.thisMonth || 0} 
            subtitle="Nouveaux signalements"
            color="#06b6d4"
            bgColor="#ecfeff"
            icon="📆"
          />
          <StatCard 
            title="Temps moyen de résolution" 
            value={`${stats.general?.tempsResolutionMoyen || 0} jours`} 
            subtitle="Délai de traitement"
            color="#f97316"
            bgColor="#fff7ed"
            icon="⏱️"
          />
        </div>

        {/* Graphique d'évolution */}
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
            marginBottom: '2rem' 
          }}>
            📈 Évolution des signalements
          </h2>
          <div style={{ height: '350px' }}>
            {stats.evolutionMensuelle && stats.evolutionMensuelle.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.evolutionMensuelle}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mois" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="signalements" name="Nombre de signalements" fill="#059669" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100%',
                flexDirection: 'column'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
                <p style={{ color: '#6b7280' }}>Aucune donnée disponible</p>
              </div>
            )}
          </div>
        </div>

        {/* Graphiques de répartition */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
          gap: '2rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
            padding: '2rem'
          }}>
            <h3 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '700', 
              color: '#111827', 
              marginBottom: '2rem' 
            }}>
              🗑️ Répartition par type
            </h3>
            <div style={{ height: '300px' }}>
              {stats.repartitionParType && stats.repartitionParType.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.repartitionParType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stats.repartitionParType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, 'Pourcentage']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  height: '100%',
                  flexDirection: 'column'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🥧</div>
                  <p style={{ color: '#6b7280' }}>Aucune donnée disponible</p>
                </div>
              )}
            </div>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
            padding: '2rem'
          }}>
            <h3 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '700', 
              color: '#111827', 
              marginBottom: '2rem' 
            }}>
              🏘️ Répartition par quartier
            </h3>
            <div style={{ height: '300px' }}>
              {stats.repartitionParQuartier && stats.repartitionParQuartier.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={stats.repartitionParQuartier}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 50,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" scale="band" width={80} />
                    <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, 'Pourcentage']} />
                    <Legend />
                    <Bar dataKey="value" name="Pourcentage" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  height: '100%',
                  flexDirection: 'column'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
                  <p style={{ color: '#6b7280' }}>Aucune donnée disponible</p>
                </div>
              )}
            </div>
          </div>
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
}