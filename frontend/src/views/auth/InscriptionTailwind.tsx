import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function InscriptionTailwind() {
  const navigate = useNavigate();
  const { inscription } = useAuth();
  const [formData, setFormData] = useState({
    nomComplet: '',
    email: '',
    password: '',
    confirmPassword: '',
    telephone: '+224',
    adresse: ''
  });
  const [photoProfil, setPhotoProfil] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    if (formData.telephone && formData.telephone !== '+224' && !formData.telephone.match(/^\+224\d{9}$/)) {
      setError('Le numéro de téléphone doit être au format +224XXXXXXXXX');
      setLoading(false);
      return;
    }

    try {
      if (photoProfil) {
        // Avec photo - utiliser FormData
        const formDataWithPhoto = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
          if (key === 'telephone' && value === '+224') {
            return; // Ne pas envoyer le téléphone vide
          }
          formDataWithPhoto.append(key, value);
        });
        formDataWithPhoto.append('photoProfil', photoProfil);
        await inscription(formDataWithPhoto);
      } else {
        // Sans photo - utiliser JSON
        const cleanData = { ...formData };
        if (cleanData.telephone === '+224') {
          delete cleanData.telephone; // Supprimer le téléphone vide
        }
        delete cleanData.confirmPassword; // Supprimer la confirmation
        await inscription(cleanData);
      }
      setSuccess(true);
      setError('');
    } catch (error: any) {
      console.error('Erreur inscription:', error);
      
      if (error?.response?.status === 409) {
        setError('Cet email est déjà utilisé. Veuillez utiliser un autre email ou vous connecter avec ce compte existant.');
      } else if (error?.response?.status === 400) {
        setError('Veuillez vérifier les informations saisies.');
      } else if (error?.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Erreur lors de l\'inscription. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    if (!value.startsWith('+224')) {
      value = '+224';
    }
    
    if (value.length <= 13) {
      setFormData({ ...formData, telephone: value });
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '1.5rem',
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
        padding: '2rem',
        maxWidth: '500px',
        width: '100%'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: '800', 
            background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '0.5rem'
          }}>
            SappoDéchet
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
            Créer votre compte citoyen
          </p>
        </div>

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
          </div>
        )}

        {success && (
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            border: '1px solid #86efac',
            borderRadius: '0.75rem',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <p style={{ fontWeight: '600', color: '#059669', marginBottom: '0.5rem' }}>
              ✅ Votre compte a été créé avec succès !
            </p>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
              Votre compte est maintenant prêt. Choisissez une action ci-dessous :
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => navigate('/connexion')}
                style={{
                  background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Accéder à mon compte
              </button>
              <button
                onClick={() => {
                  setSuccess(false);
                  setFormData({
                    nomComplet: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                    telephone: '+224',
                    adresse: ''
                  });
                  setPhotoProfil(null);
                  setPhotoPreview(null);
                }}
                style={{
                  background: 'white',
                  color: '#059669',
                  fontWeight: '600',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #059669',
                  cursor: 'pointer'
                }}
              >
                Créer un autre compte
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              👤 Nom complet
            </label>
            <input
              type="text"
              value={formData.nomComplet}
              onChange={(e) => setFormData({ ...formData, nomComplet: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              📧 Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              📱 Téléphone (optionnel)
            </label>
            <input
              type="tel"
              value={formData.telephone}
              onChange={handlePhoneChange}
              placeholder="+224XXXXXXXXX"
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
              Format: +224XXXXXXXXX (9 chiffres après +224)
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              📍 Adresse
            </label>
            <textarea
              value={formData.adresse}
              onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
              rows={2}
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
              📷 Photo de profil (optionnel)
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 5 * 1024 * 1024) {
                      setError('La taille de l\'image ne doit pas dépasser 5MB');
                      return;
                    }
                    setPhotoProfil(file);
                    const reader = new FileReader();
                    reader.onload = (e) => setPhotoPreview(e.target?.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
              />
              {photoPreview && (
                <div style={{ textAlign: 'center' }}>
                  <img
                    src={photoPreview}
                    alt="Aperçu"
                    style={{
                      width: '100px',
                      height: '100px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '3px solid #059669'
                    }}
                  />
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                    Aperçu de votre photo de profil
                  </p>
                </div>
              )}
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Formats acceptés: JPG, PNG, GIF (max 5MB)
              </p>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              🔒 Mot de passe
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  paddingRight: '3rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#059669'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.25rem'
                }}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
              Minimum 6 caractères
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              🔒 Confirmer le mot de passe
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  paddingRight: '3rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #e5e7eb',
                  fontSize: '1rem',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#059669'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.25rem'
                }}
              >
                {showConfirmPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || success}
            style={{
              background: success 
                ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' 
                : loading 
                  ? '#9ca3af' 
                  : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              color: 'white',
              fontWeight: '600',
              padding: '1rem 2rem',
              borderRadius: '0.75rem',
              fontSize: '1.125rem',
              border: 'none',
              cursor: loading || success ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              transform: 'translateY(0)',
              boxShadow: '0 4px 15px rgba(5, 150, 105, 0.3)'
            }}
            onMouseEnter={(e) => {
              if (!loading && !success) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && !success) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(5, 150, 105, 0.3)';
              }
            }}
          >
            {loading ? '⏳ Création...' : success ? '✅ Compte créé !' : '🚀 Créer mon compte'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <p style={{ color: '#6b7280' }}>
            Déjà un compte ?{' '}
            <RouterLink 
              to="/connexion" 
              style={{ 
                color: '#059669', 
                textDecoration: 'none', 
                fontWeight: '600' 
              }}
            >
              Se connecter
            </RouterLink>
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <RouterLink 
            to="/" 
            style={{ 
              color: '#9ca3af', 
              textDecoration: 'none',
              fontSize: '0.875rem'
            }}
          >
            ← Retour à l'accueil
          </RouterLink>
        </div>
      </div>
    </div>
  );
}