import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import LocationPicker from '../../components/LocationPicker';
import CameraCapture from '../../components/CameraCapture';

type ErrorType = {
  lieu?: string;
  quartier?: string;
  typeDechet?: string;
  photo?: string;
  latitude?: string;
  longitude?: string;
  submit?: string;
};

export default function NouveauSignalementTailwind() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    lieu: '',
    quartier: '',
    typeDechet: 'plastique',
    description: '',
    latitude: '',
    longitude: '',
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ErrorType>({});
  const [message, setMessage] = useState<{text: string, severity: 'success' | 'error'} | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name as keyof ErrorType]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString()
    }));
    
    if (errors.latitude) {
      setErrors(prev => ({
        ...prev,
        latitude: undefined
      }));
    }
  }, [errors.latitude]);

  const validate = (): boolean => {
    const newErrors: ErrorType = {};
    if (!formData.lieu.trim()) newErrors.lieu = 'Le lieu est requis';
    if (!formData.quartier.trim()) newErrors.quartier = 'Le quartier est requis';
    if (!formData.typeDechet) newErrors.typeDechet = 'Veuillez sélectionner un type de déchet';
    if (!photo) newErrors.photo = 'Une photo est requise';
    if (!formData.latitude || !formData.longitude) {
      newErrors.latitude = 'Veuillez sélectionner la position sur la carte';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      setMessage({
        text: 'Veuillez corriger les erreurs dans le formulaire',
        severity: 'error'
      });
      return;
    }

    setLoading(true);
    setMessage(null);
    
    try {
      const form = new FormData();
      form.append('lieu', formData.lieu);
      form.append('quartier', formData.quartier);
      form.append('typeDechet', formData.typeDechet);
      if (formData.description) form.append('description', formData.description);
      if (photo) form.append('photo', photo);
      if (formData.latitude) form.append('latitude', formData.latitude);
      if (formData.longitude) form.append('longitude', formData.longitude);

      const response = await api.post('/api/signalements', form, { 
        headers: { 
          'Content-Type': 'multipart/form-data' 
        } 
      });
      
      setMessage(null);
      setSuccessOpen(true);
      
    } catch (err: any) {
      console.error('Erreur lors de la création du signalement:', err);
      let errorMessage = 'Une erreur est survenue lors de la création du signalement';
      
      if (err.response) {
        if (err.response.status === 401) {
          errorMessage = 'Votre session a expiré. Veuillez vous reconnecter.';
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.status === 500) {
          errorMessage = 'Erreur serveur. Vérifiez que tous les champs sont corrects.';
        }
      }
      
      setMessage({
        text: errorMessage,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: 'clamp(1.5rem, 3vw, 2rem)', 
          fontWeight: '800', 
          color: '#111827',
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          📍 Nouveau signalement
        </h1>
        
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
          padding: '2rem'
        }}>
          {message && message.severity === 'error' && (
            <div style={{
              background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
              border: '1px solid #fca5a5',
              borderRadius: '0.75rem',
              padding: '1rem',
              marginBottom: '1.5rem',
              color: '#dc2626'
            }}>
              {message.text}
            </div>
          )}
          
          {/* Success Modal */}
          {successOpen && (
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
                maxWidth: '500px',
                width: '100%',
                textAlign: 'center'
              }}>
                <h2 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: '700', 
                  color: '#059669', 
                  marginBottom: '1rem' 
                }}>
                  🎉 Signalement créé avec succès !
                </h2>
                <p style={{ 
                  fontSize: '1.125rem', 
                  color: '#059669', 
                  marginBottom: '1rem' 
                }}>
                  Merci pour votre engagement citoyen ! 🌱
                </p>
                <p style={{ marginBottom: '1rem', lineHeight: '1.6' }}>
                  Votre signalement a été transmis à nos équipes de nettoyage. 
                  <strong> Nous interviendrons dans les plus brefs délais</strong> pour nettoyer cette zone.
                </p>
                <p style={{ 
                  fontStyle: 'italic', 
                  color: '#6b7280', 
                  marginBottom: '1rem' 
                }}>
                  "Ensemble, nous construisons un environnement plus propre pour tous ! 🌍"
                </p>
                <p style={{ fontSize: '0.875rem', marginBottom: '2rem' }}>
                  Vous pouvez suivre l'évolution de votre signalement dans votre espace personnel.
                </p>
                <button
                  onClick={() => {
                    setSuccessOpen(false);
                    setFormData({
                      lieu: '',
                      quartier: '',
                      typeDechet: 'plastique',
                      description: '',
                      latitude: '',
                      longitude: '',
                    });
                    setPhoto(null);
                    navigate('/espace-citoyen/mes-signalements');
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                    color: 'white',
                    fontWeight: '600',
                    padding: '0.75rem 2rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  OK, Compris !
                </button>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                🏙️ La ville exacte *
              </label>
              <input
                type="text"
                name="lieu"
                value={formData.lieu}
                onChange={handleChange}
                placeholder="Ex: Conakry"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: errors.lieu ? '2px solid #dc2626' : '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => !errors.lieu && (e.target.style.borderColor = '#059669')}
                onBlur={(e) => !errors.lieu && (e.target.style.borderColor = '#e5e7eb')}
              />
              {errors.lieu && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.lieu}</p>}
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                🏘️ Quartier *
              </label>
              <input
                type="text"
                name="quartier"
                value={formData.quartier}
                onChange={handleChange}
                placeholder="Ex: Bambeto"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: errors.quartier ? '2px solid #dc2626' : '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => !errors.quartier && (e.target.style.borderColor = '#059669')}
                onBlur={(e) => !errors.quartier && (e.target.style.borderColor = '#e5e7eb')}
              />
              {errors.quartier && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.quartier}</p>}
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                🗑️ Type de déchet *
              </label>
              <select
                name="typeDechet"
                value={formData.typeDechet}
                onChange={handleChange}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: errors.typeDechet ? '2px solid #dc2626' : '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none',
                  background: 'white'
                }}
                onFocus={(e) => !errors.typeDechet && (e.target.style.borderColor = '#059669')}
                onBlur={(e) => !errors.typeDechet && (e.target.style.borderColor = '#e5e7eb')}
              >
                <option value="plastique">Plastique</option>
                <option value="verre">Verre</option>
                <option value="papier">Papier/Carton</option>
                <option value="metal">Métal</option>
                <option value="vegetaux">Végétaux</option>
                <option value="dangereux">Déchets dangereux</option>
                <option value="encombrant">Encombrants</option>
                <option value="Dechet au bord de la route">Déchet au bord de la route</option>
                <option value="autre">Autre</option>
              </select>
              {errors.typeDechet && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.typeDechet}</p>}
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                📝 Description (optionnel)
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Décrivez brièvement le problème (type de déchets, quantité, etc.)"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none',
                  resize: 'vertical'
                }}
                onFocus={(e) => e.target.style.borderColor = '#059669'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                🗺️ Localisation *
              </label>
              <div style={{ borderRadius: '0.75rem', overflow: 'hidden', border: '2px solid #e5e7eb' }}>
                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                  initialPosition={formData.latitude && formData.longitude ? [parseFloat(formData.latitude), parseFloat(formData.longitude)] : undefined}
                  height={350}
                  disabled={loading}
                />
              </div>
              {errors.latitude && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.latitude}</p>}
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                📷 Photo du signalement *
              </label>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setShowCamera(true)}
                    disabled={loading}
                    style={{
                      background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                      color: 'white',
                      fontWeight: '600',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '0.75rem',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      flex: '1',
                      minWidth: '200px'
                    }}
                  >
                    📸 Prendre une photo
                  </button>
                  
                  <input
                    accept="image/*"
                    style={{ display: 'none' }}
                    id="file-input"
                    type="file"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        if (e.target.files[0].size > 5 * 1024 * 1024) {
                          setErrors(prev => ({ ...prev, photo: 'La taille de l\'image ne doit pas dépasser 5MB' }));
                          return;
                        }
                        setPhoto(e.target.files[0]);
                        if (errors.photo) {
                          setErrors(prev => ({ ...prev, photo: undefined }));
                        }
                      }
                    }}
                    disabled={loading}
                  />
                  <label htmlFor="file-input" style={{ flex: '1', minWidth: '200px' }}>
                    <button
                      type="button"
                      disabled={loading}
                      style={{
                        background: 'white',
                        color: '#2563eb',
                        fontWeight: '600',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '0.75rem',
                        border: '2px solid #2563eb',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        width: '100%'
                      }}
                    >
                      📁 Télécharger une image
                    </button>
                  </label>
                </div>
                
                <CameraCapture
                  open={showCamera}
                  onClose={() => setShowCamera(false)}
                  onCapture={(file) => {
                    setPhoto(file);
                    if (errors.photo) {
                      setErrors(prev => ({ ...prev, photo: undefined }));
                    }
                  }}
                />
                
                {photo && (
                  <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    ✅ {photo.name} ({(photo.size / 1024).toFixed(1)} KB)
                  </p>
                )}
                
                {errors.photo && <p style={{ color: '#dc2626', fontSize: '0.875rem' }}>{errors.photo}</p>}
                
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  * Photo requise (max 5MB)
                </p>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button 
                type="button"
                onClick={() => navigate(-1)}
                disabled={loading}
                style={{
                  background: 'white',
                  color: '#6b7280',
                  fontWeight: '600',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #d1d5db',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                Annuler
              </button>
              <button 
                type="submit"
                disabled={loading}
                style={{
                  background: loading 
                    ? '#9ca3af' 
                    : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease'
                }}
              >
                {loading ? '⏳ Envoi en cours...' : '🚀 Envoyer le signalement'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}