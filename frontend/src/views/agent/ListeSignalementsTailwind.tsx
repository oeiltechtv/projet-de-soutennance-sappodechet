import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';

interface Report {
  _id: string;
  lieu: string;
  quartier: string;
  typeDechet: string;
  description?: string;
  statut: 'en_attente' | 'en_cours' | 'resolu';
  photoAvantUrl?: string;
  photoApresUrl?: string;
  commentaire?: string;
  createdAt: string;
  creePar: {
    nomComplet: string;
    email: string;
  };
}

interface ListeSignalementsProps {
  adminView?: boolean;
}

export default function ListeSignalementsTailwind({ adminView = false }: ListeSignalementsProps) {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({
    quartier: '',
    statut: '',
    type: '',
    from: '',
    to: ''
  });
  const [availableQuartiers, setAvailableQuartiers] = useState<string[]>([]);
  const [filteredQuartiers, setFilteredQuartiers] = useState<string[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [updateDialog, setUpdateDialog] = useState(false);
  const [updateData, setUpdateData] = useState({
    statut: '',
    commentaire: '',
    photo: null as File | null
  });

  const getImageUrl = (path: string | undefined) => {
    if (!path) return '';
    const base = 'http://localhost:5000';
    if (path.startsWith('http')) return path;
    
    const fullUrl = `${base}${path}`;
    return fullUrl;
  };

  const loadReports = async () => {
    setLoading(true);
    try {
      const allReportsResponse = await api.get('/api/signalements');
      const allReports = allReportsResponse?.data?.data ?? allReportsResponse?.data ?? [];
      
      const quartiers = [...new Set(allReports.map((report: Report) => report.quartier).filter(Boolean))] as string[];
      setAvailableQuartiers(quartiers);
      
      let filteredList = Array.isArray(allReports) ? allReports : [];
      
      if (filters.quartier) {
        filteredList = filteredList.filter((report: Report) => 
          report.quartier.toLowerCase().includes(filters.quartier.toLowerCase())
        );
      }
      if (filters.statut) {
        filteredList = filteredList.filter((report: Report) => report.statut === filters.statut);
      }
      if (filters.type) {
        filteredList = filteredList.filter((report: Report) => report.typeDechet === filters.type);
      }
      if (filters.from) {
        filteredList = filteredList.filter((report: Report) => 
          new Date(report.createdAt) >= new Date(filters.from)
        );
      }
      if (filters.to) {
        filteredList = filteredList.filter((report: Report) => 
          new Date(report.createdAt) <= new Date(filters.to)
        );
      }
      
      setReports(filteredList);
    } catch (err) {
      setError('Erreur lors du chargement des signalements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuartierInputChange = (value: string) => {
    setFilters({...filters, quartier: value});
    
    if (value.trim() === '') {
      setFilteredQuartiers([]);
    } else {
      const filtered = availableQuartiers.filter(quartier => 
        quartier.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredQuartiers(filtered);
    }
  };

  const handleAdminCameraCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'camera');
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files[0]) {
        setUpdateData({...updateData, photo: target.files[0]});
      }
    };
    input.click();
  };

  useEffect(() => {
    loadReports();
  }, [filters]);

  const handleStatusUpdate = async () => {
    if (!selectedReport) return;
    
    try {
      const formData = new FormData();
      formData.append('status', updateData.statut);
      if (updateData.commentaire) formData.append('comment', updateData.commentaire);
      if (updateData.photo) formData.append('photo', updateData.photo);
      
      const endpoint = `/api/signalements/${selectedReport._id}/statut`;
      
      await api.patch(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setSuccess('Signalement mis à jour avec succès');
      setUpdateDialog(false);
      loadReports();
    } catch (err) {
      setError('Erreur lors de la mise à jour du signalement');
      console.error(err);
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce signalement ?')) return;
    
    try {
      await api.delete(`/api/signalements/${id}`);
      setSuccess('Signalement supprimé avec succès');
      loadReports();
    } catch (err) {
      setError('Erreur lors de la suppression du signalement');
      console.error(err);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'en_attente':
        return { label: 'En attente', color: '#f59e0b', bgColor: '#fffbeb' };
      case 'en_cours':
        return { label: 'En cours', color: '#3b82f6', bgColor: '#eff6ff' };
      case 'resolu':
        return { label: 'Résolu', color: '#10b981', bgColor: '#f0fdf4' };
      default:
        return { label: status, color: '#6b7280', bgColor: '#f9fafb' };
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ 
            fontSize: 'clamp(1.5rem, 3vw, 2rem)', 
            fontWeight: '800', 
            color: '#111827',
            marginBottom: '0.5rem'
          }}>
            {adminView ? '👑 Gestion des signalements' : '🛠️ Mes signalements'}
          </h1>
        </div>

        {/* Notifications */}
        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
            border: '1px solid #fca5a5',
            borderRadius: '0.75rem',
            padding: '1rem',
            marginBottom: '1.5rem',
            color: '#dc2626'
          }}>
            {error}
            <button 
              onClick={() => setError('')}
              style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        )}

        {success && (
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            border: '1px solid #86efac',
            borderRadius: '0.75rem',
            padding: '1rem',
            marginBottom: '1.5rem',
            color: '#059669'
          }}>
            {success}
            <button 
              onClick={() => setSuccess('')}
              style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Filtres */}
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          padding: '2rem',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
            🔍 Filtres
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <input
              type="text"
              placeholder="Rechercher par quartier..."
              value={filters.quartier}
              onChange={(e) => handleQuartierInputChange(e.target.value)}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
            <select
              value={filters.statut}
              onChange={(e) => setFilters({...filters, statut: e.target.value})}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                outline: 'none',
                background: 'white'
              }}
            >
              <option value="">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="en_cours">En cours</option>
              <option value="resolu">Résolu</option>
            </select>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => setFilters({...filters, from: e.target.value})}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
            <input
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({...filters, to: e.target.value})}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                outline: 'none'
              }}
            />
            <button
              onClick={() => setFilters({ quartier: '', statut: '', type: '', from: '', to: '' })}
              style={{
                background: '#f3f4f6',
                color: '#374151',
                fontWeight: '600',
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              🔄 Réinitialiser
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '2rem', textAlign: 'right' }}>
          <button
            onClick={() => navigate('/espace-agent/carte')}
            style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
              color: 'white',
              fontWeight: '600',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.75rem',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            🗺️ Voir la carte
          </button>
        </div>

        {/* Tableau */}
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden'
        }}>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{
                width: '3rem',
                height: '3rem',
                border: '4px solid #e5e7eb',
                borderTop: '4px solid #059669',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 1rem'
              }}></div>
              <p style={{ color: '#6b7280' }}>Chargement...</p>
            </div>
          ) : reports.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📋</div>
              <p style={{ color: '#6b7280' }}>Aucun signalement trouvé</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Lieu</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Quartier</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Type</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Statut</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Date</th>
                    {adminView && <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Créé par</th>}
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
                          borderTop: index > 0 ? '1px solid #e5e7eb' : 'none'
                        }}
                      >
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '600', color: '#111827' }}>
                            {report.lieu}
                          </div>
                        </td>
                        <td style={{ padding: '1rem', color: '#374151' }}>
                          {report.quartier}
                        </td>
                        <td style={{ padding: '1rem', color: '#374151' }}>
                          {report.typeDechet}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            color: statusInfo.color,
                            backgroundColor: statusInfo.bgColor
                          }}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                          {new Date(report.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        {adminView && (
                          <td style={{ padding: '1rem', color: '#374151' }}>
                            {report.creePar?.nomComplet || 'Inconnu'}
                          </td>
                        )}
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => {
                                setSelectedReport(report);
                                setUpdateData({
                                  ...updateData,
                                  statut: report.statut
                                });
                                setUpdateDialog(true);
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
                              title="Modifier"
                            >
                              ✏️
                            </button>
                            {adminView && (
                              <button
                                onClick={() => handleDeleteReport(report._id)}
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
          )}
        </div>

        {/* Modal de mise à jour */}
        {updateDialog && selectedReport && (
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
                ✏️ Mettre à jour le signalement
              </h2>
              
              {/* Informations du signalement */}
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                  ℹ️ Informations
                </h3>
                <div style={{
                  background: '#f9fafb',
                  padding: '1rem',
                  borderRadius: '0.75rem',
                  marginBottom: '1rem'
                }}>
                  <p><strong>Lieu:</strong> {selectedReport.lieu}</p>
                  <p><strong>Quartier:</strong> {selectedReport.quartier}</p>
                  <p><strong>Type:</strong> {selectedReport.typeDechet}</p>
                  <p><strong>Créé par:</strong> {selectedReport.creePar?.nomComplet}</p>
                  {selectedReport.description && (
                    <p><strong>Description:</strong> {selectedReport.description}</p>
                  )}
                </div>
              </div>

              {/* Photo du signalement */}
              {selectedReport.photoAvantUrl && (
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
                    📷 Photo du signalement
                  </h3>
                  <div style={{ textAlign: 'center' }}>
                    <img 
                      src={getImageUrl(selectedReport.photoAvantUrl)} 
                      alt="Photo du signalement" 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '300px',
                        borderRadius: '0.75rem',
                        border: '1px solid #e5e7eb'
                      }} 
                      onError={(e) => {
                        console.error('Erreur chargement image:', selectedReport.photoAvantUrl);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Formulaire de mise à jour */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                    Nouveau statut
                  </label>
                  <select
                    value={updateData.statut}
                    onChange={(e) => setUpdateData({...updateData, statut: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.75rem',
                      border: '2px solid #e5e7eb',
                      fontSize: '1rem',
                      outline: 'none',
                      background: 'white'
                    }}
                  >
                    <option value="en_attente">En attente</option>
                    <option value="en_cours">En cours</option>
                    <option value="resolu">Résolu</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                    Commentaire (visible par le citoyen)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ajoutez un commentaire pour informer le citoyen..."
                    value={updateData.commentaire}
                    onChange={(e) => setUpdateData({...updateData, commentaire: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.75rem',
                      border: '2px solid #e5e7eb',
                      fontSize: '1rem',
                      outline: 'none',
                      resize: 'vertical'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                    Photo après intervention
                  </label>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button
                      onClick={handleAdminCameraCapture}
                      style={{
                        background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                        color: 'white',
                        fontWeight: '600',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.75rem',
                        border: 'none',
                        cursor: 'pointer',
                        flex: '1',
                        minWidth: '150px'
                      }}
                    >
                      📸 Prendre une photo
                    </button>
                    
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id="admin-photo-upload"
                      type="file"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setUpdateData({...updateData, photo: e.target.files[0]});
                        }
                      }}
                    />
                    <label htmlFor="admin-photo-upload" style={{ flex: '1', minWidth: '150px' }}>
                      <button
                        type="button"
                        style={{
                          background: 'white',
                          color: '#2563eb',
                          fontWeight: '600',
                          padding: '0.75rem 1rem',
                          borderRadius: '0.75rem',
                          border: '2px solid #2563eb',
                          cursor: 'pointer',
                          width: '100%'
                        }}
                      >
                        📁 Télécharger
                      </button>
                    </label>
                  </div>
                  
                  {updateData.photo && (
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                      ✅ {updateData.photo.name}
                    </p>
                  )}
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button
                  onClick={() => setUpdateDialog(false)}
                  style={{
                    background: '#f3f4f6',
                    color: '#374151',
                    fontWeight: '600',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
                <button
                  onClick={handleStatusUpdate}
                  disabled={!updateData.statut}
                  style={{
                    background: updateData.statut ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : '#9ca3af',
                    color: 'white',
                    fontWeight: '600',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: updateData.statut ? 'pointer' : 'not-allowed'
                  }}
                >
                  💾 Enregistrer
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