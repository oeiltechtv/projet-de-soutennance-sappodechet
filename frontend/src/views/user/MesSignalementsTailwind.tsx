import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';

interface HistoriqueItem {
  statut?: 'en_attente' | 'en_cours' | 'resolu' | 'rejete';
  commentaire?: string;
  photoUrl?: string;
  misAJourPar?: string;
  misAJourLe?: string;
}

interface Report {
  _id: string;
  lieu: string;
  quartier: string;
  typeDechet: string;
  description?: string;
  statut: 'en_attente' | 'en_cours' | 'resolu' | 'rejete';
  photoAvantUrl?: string;
  photoApresUrl?: string;
  commentaire?: string;
  historique?: HistoriqueItem[];
  createdAt: string;
  updatedAt: string;
}

export default function MesSignalementsTailwind() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchUserReports = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await api.get('/api/signalements/moi');
        
        let reportsData = response.data;
        
        if (reportsData && reportsData.signalements) {
          reportsData = reportsData.signalements;
        }
        
        if (reportsData && reportsData.data) {
          reportsData = reportsData.data;
        }
        
        if (!Array.isArray(reportsData)) {
          console.warn('La réponse de l\'API n\'est pas un tableau:', reportsData);
          reportsData = [];
        }
        
        const userReports = reportsData.filter((report: Report) => {
          return true;
        });
        
        const sortedReports = userReports.sort((a: Report, b: Report) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        
        setReports(sortedReports);
        
      } catch (error: any) {
        console.error('Erreur lors du chargement des signalements:', error);
        
        let errorMessage = 'Impossible de charger vos signalements. ';
        
        if (error?.response?.status === 401) {
          errorMessage += 'Votre session a expiré. Veuillez vous reconnecter.';
        } else if (error?.response?.status === 404) {
          errorMessage += 'Le service est temporairement indisponible.';
        } else if (error?.code === 'NETWORK_ERROR' || error?.message === 'Network Error') {
          errorMessage += 'Problème de connexion. Vérifiez votre connexion internet.';
        } else {
          errorMessage += 'Veuillez réessayer plus tard.';
        }
        
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserReports();
    } else {
      setLoading(false);
      setError('Vous devez être connecté pour voir vos signalements.');
    }
  }, [user]);

  const handleOpenDetails = (report: Report) => {
    setSelectedReport(report);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedReport(null);
  };

  const handleOpenDeleteDialog = (reportId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setReportToDelete(reportId);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setReportToDelete(null);
  };

  const handleDeleteReport = async () => {
    if (!reportToDelete) return;
    
    try {
      setIsDeleting(true);
      
      await api.delete(`/api/signalements/moi/${reportToDelete}`);
      
      setReports(prev => prev.filter(report => report._id !== reportToDelete));
      handleCloseDeleteDialog();
    } catch (error: any) {
      console.error('Erreur lors de la suppression du signalement:', error);
      
      let errorMessage = 'Une erreur est survenue lors de la suppression du signalement.';
      
      if (error?.response?.status === 404) {
        errorMessage = 'Le signalement que vous essayez de supprimer n\'existe pas.';
      } else if (error?.response?.status === 403) {
        errorMessage = 'Vous n\'êtes pas autorisé à supprimer ce signalement.';
      }
      
      setError(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'en_attente':
        return { 
          label: 'En attente', 
          color: '#f59e0b',
          bgColor: '#fffbeb',
          icon: '⏳'
        };
      case 'en_cours':
        return { 
          label: 'En cours', 
          color: '#3b82f6',
          bgColor: '#eff6ff',
          icon: '🔄'
        };
      case 'resolu':
        return { 
          label: 'Résolu', 
          color: '#10b981',
          bgColor: '#f0fdf4',
          icon: '✅'
        };
      case 'rejete':
        return { 
          label: 'Rejeté', 
          color: '#ef4444',
          bgColor: '#fef2f2',
          icon: '❌'
        };
      default:
        return { 
          label: 'Inconnu', 
          color: '#6b7280',
          bgColor: '#f9fafb',
          icon: '❓'
        };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getImageUrl = (path: string | undefined) => {
    if (!path) return '';
    const base = 'http://localhost:5000';
    if (path.startsWith('http')) return path;
    
    const fullUrl = `${base}${path}`;
    return fullUrl;
  };

  const getTypeDechetLabel = (type: string) => {
    const types: Record<string, string> = {
      'plastique': 'Plastique',
      'verre': 'Verre',
      'papier': 'Papier/Carton',
      'metal': 'Métal',
      'vegetaux': 'Végétaux',
      'dangereux': 'Déchets dangereux',
      'encombrant': 'Encombrants',
      'autre': 'Autre'
    };
    return types[type] || type;
  };

  const retryLoadReports = () => {
    setError('');
    setLoading(true);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  if (loading && reports.length === 0) {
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
          width: '3rem',
          height: '3rem',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #059669',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ marginTop: '1rem', color: '#6b7280' }}>
          Chargement de vos signalements...
        </p>
      </div>
    );
  }

  if (error) {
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
          <p>{error}</p>
          <button
            onClick={retryLoadReports}
            style={{
              background: '#dc2626',
              color: 'white',
              fontWeight: '600',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            Réessayer
          </button>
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
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 style={{ 
            fontSize: 'clamp(1.5rem, 3vw, 2rem)', 
            fontWeight: '800', 
            color: '#111827'
          }}>
            📋 Mes signalements
          </h1>
          <button
            onClick={() => navigate('/espace-citoyen/nouveau-signalement')}
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              color: 'white',
              fontWeight: '600',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.75rem',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'all 0.3s ease'
            }}
          >
            📍 Nouveau signalement
          </button>
        </div>

        {reports.length === 0 ? (
          <div style={{
            background: 'white',
            borderRadius: '1.5rem',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
            padding: '3rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', marginBottom: '1rem' }}>
              Aucun signalement trouvé
            </h2>
            <p style={{ color: '#6b7280', marginBottom: '2rem', lineHeight: '1.6' }}>
              Vous n'avez pas encore créé de signalement. Commencez par signaler un problème de déchets dans votre quartier.
            </p>
            <button
              onClick={() => navigate('/espace-citoyen/nouveau-signalement')}
              style={{
                background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                color: 'white',
                fontWeight: '600',
                padding: '1rem 2rem',
                borderRadius: '0.75rem',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              🚀 Créer un signalement
            </button>
          </div>
        ) : (
          <>
            <div style={{
              background: 'white',
              borderRadius: '1.5rem',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Date</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Lieu</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Type</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Statut</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report, index) => {
                      const statusInfo = getStatusInfo(report.statut);
                      return (
                        <tr 
                          key={report._id}
                          style={{ 
                            borderTop: index > 0 ? '1px solid #e5e7eb' : 'none',
                            cursor: 'pointer',
                            transition: 'background-color 0.2s ease'
                          }}
                          onClick={() => handleOpenDetails(report)}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                              {formatDate(report.createdAt)}
                            </div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div>
                              <div style={{ fontWeight: '600', color: '#111827' }}>
                                {report.quartier}
                              </div>
                              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                {report.lieu}
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '1rem', color: '#374151' }}>
                            {getTypeDechetLabel(report.typeDechet)}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.25rem 0.75rem',
                              borderRadius: '9999px',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                              color: statusInfo.color,
                              backgroundColor: statusInfo.bgColor
                            }}>
                              {statusInfo.icon} {statusInfo.label}
                            </span>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenDetails(report);
                                }}
                                style={{
                                  background: '#eff6ff',
                                  color: '#2563eb',
                                  border: 'none',
                                  borderRadius: '0.5rem',
                                  padding: '0.5rem',
                                  cursor: 'pointer',
                                  fontSize: '1rem'
                                }}
                                title="Voir les détails"
                              >
                                👁️
                              </button>
                              {(report.statut === 'en_attente' || report.statut === 'resolu') && (
                                <button
                                  onClick={(e) => handleOpenDeleteDialog(report._id, e)}
                                  style={{
                                    background: '#fef2f2',
                                    color: '#ef4444',
                                    border: 'none',
                                    borderRadius: '0.5rem',
                                    padding: '0.5rem',
                                    cursor: 'pointer',
                                    fontSize: '1rem'
                                  }}
                                  title="Supprimer"
                                >
                                  🗑️
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                {reports.length} signalement{reports.length > 1 ? 's' : ''} au total
              </p>
            </div>
          </>
        )}

        {/* Modal détails */}
        {detailsOpen && selectedReport && (
          <div style={{
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '1.5rem',
              padding: '2rem',
              maxWidth: '800px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>
                📋 Détails du signalement
              </h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                    ℹ️ Informations
                  </h3>
                  
                  <div style={{ marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Date de création</p>
                    <p style={{ fontWeight: '500' }}>{formatDate(selectedReport.createdAt)}</p>
                  </div>
                  
                  <div style={{ marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Statut</p>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: getStatusInfo(selectedReport.statut).color,
                      backgroundColor: getStatusInfo(selectedReport.statut).bgColor
                    }}>
                      {getStatusInfo(selectedReport.statut).icon} {getStatusInfo(selectedReport.statut).label}
                    </span>
                  </div>
                  
                  <div style={{ marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Type de déchet</p>
                    <p style={{ fontWeight: '500' }}>{getTypeDechetLabel(selectedReport.typeDechet)}</p>
                  </div>
                  
                  <div style={{ marginBottom: '1rem' }}>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Lieu</p>
                    <p style={{ fontWeight: '500' }}>{selectedReport.quartier}</p>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{selectedReport.lieu}</p>
                  </div>
                  
                  {selectedReport.description && (
                    <div style={{ marginBottom: '1rem' }}>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>Description</p>
                      <p style={{ whiteSpace: 'pre-line' }}>{selectedReport.description}</p>
                    </div>
                  )}
                  
                  {(() => {
                    const latestHistoryComment = (selectedReport.historique || [])
                      .slice()
                      .reverse()
                      .find(h => (h.commentaire || '').trim().length > 0)?.commentaire;
                    const commentToShow = selectedReport.commentaire || latestHistoryComment;
                    return commentToShow ? (
                      <div style={{ marginTop: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                          💬 Commentaire de l'administration
                        </h4>
                        <div style={{
                          background: '#f9fafb',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.75rem',
                          padding: '1rem'
                        }}>
                          <p style={{ whiteSpace: 'pre-line' }}>{commentToShow}</p>
                        </div>
                      </div>
                    ) : null;
                  })()}
                </div>
                
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                    📷 Photos
                  </h3>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Photo du problème</p>
                    {selectedReport.photoAvantUrl ? (
                      <img 
                        src={getImageUrl(selectedReport.photoAvantUrl)} 
                        alt="Avant nettoyage" 
                        style={{ 
                          width: '100%', 
                          maxHeight: '300px',
                          objectFit: 'cover',
                          borderRadius: '0.75rem',
                          border: '1px solid #e5e7eb'
                        }} 
                        onError={(e) => {
                          console.error('Erreur chargement image:', selectedReport.photoAvantUrl);
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div style={{
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.75rem',
                        padding: '2rem',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🖼️</div>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Aucune photo disponible</p>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                      🔧 État d'intervention
                    </h4>
                    {selectedReport.statut === 'en_attente' && (
                      <div style={{
                        background: '#fffbeb',
                        border: '1px solid #fbbf24',
                        borderRadius: '0.75rem',
                        padding: '1rem',
                        marginBottom: '1rem'
                      }}>
                        <p style={{ color: '#92400e' }}>En attente de prise en charge par l'équipe d'intervention.</p>
                      </div>
                    )}
                    {selectedReport.statut === 'en_cours' && (
                      <div style={{
                        background: '#eff6ff',
                        border: '1px solid #60a5fa',
                        borderRadius: '0.75rem',
                        padding: '1rem',
                        marginBottom: '1rem'
                      }}>
                        <p style={{ color: '#1e40af' }}>En cours de résolution. Une photo après intervention sera disponible une fois l'intervention réalisée.</p>
                      </div>
                    )}
                    {selectedReport.statut === 'resolu' && (
                      <div style={{
                        background: '#f0fdf4',
                        border: '1px solid #34d399',
                        borderRadius: '0.75rem',
                        padding: '1rem',
                        marginBottom: '1rem'
                      }}>
                        <p style={{ color: '#065f46' }}>Signalement résolu.</p>
                      </div>
                    )}

                    {selectedReport.photoApresUrl && (
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Photo après intervention</p>
                        <img 
                          src={getImageUrl(selectedReport.photoApresUrl)} 
                          alt="Après nettoyage" 
                          style={{ 
                            width: '100%', 
                            maxHeight: '300px',
                            objectFit: 'cover',
                            borderRadius: '0.75rem',
                            border: '1px solid #e5e7eb'
                          }} 
                          onError={(e) => {
                            console.error('Erreur chargement image:', selectedReport.photoApresUrl);
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                <button
                  onClick={handleCloseDetails}
                  style={{
                    background: '#6b7280',
                    color: 'white',
                    fontWeight: '600',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal suppression */}
        {deleteDialogOpen && (
          <div style={{
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '1.5rem',
              padding: '2rem',
              maxWidth: '400px',
              width: '100%'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>
                🗑️ Confirmer la suppression
              </h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.6' }}>
                Êtes-vous sûr de vouloir supprimer ce signalement ? Cette action est irréversible.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleCloseDeleteDialog}
                  disabled={isDeleting}
                  style={{
                    background: '#f3f4f6',
                    color: '#374151',
                    fontWeight: '600',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: isDeleting ? 'not-allowed' : 'pointer'
                  }}
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteReport}
                  disabled={isDeleting}
                  style={{
                    background: isDeleting ? '#9ca3af' : '#ef4444',
                    color: 'white',
                    fontWeight: '600',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: isDeleting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isDeleting ? '⏳ Suppression...' : '🗑️ Supprimer'}
                </button>
              </div>
            </div>
          </div>
        )}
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