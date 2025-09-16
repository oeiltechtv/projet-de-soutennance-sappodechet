import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Chip, Button, Stack, TextField, MenuItem,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Alert, Snackbar,
  Autocomplete, ButtonGroup
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import DeleteIcon from '@mui/icons-material/Delete';
import { CameraAlt, Upload } from '@mui/icons-material';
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

export default function ListeSignalements({ adminView = false }: ListeSignalementsProps) {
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
    console.log('URL image (admin):', fullUrl);
    return fullUrl;
  };

  const loadReports = async () => {
    setLoading(true);
    try {
      // Charger tous les signalements d'abord pour extraire les quartiers
      const allReportsResponse = await api.get('/api/signalements');
      const allReports = allReportsResponse?.data?.data ?? allReportsResponse?.data ?? [];
      
      // Extraire les quartiers uniques de tous les signalements
      const quartiers = [...new Set(allReports.map((report: Report) => report.quartier).filter(Boolean))] as string[];
      setAvailableQuartiers(quartiers);
      
      // Ensuite appliquer les filtres côté client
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

  // Fonction pour filtrer les quartiers selon la saisie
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

  // Fonction pour capturer une photo via la caméra (pour les admins)
  const handleAdminCameraCapture = () => {
    // Vérifier si on est sur mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      // Sur mobile, utiliser l'attribut capture pour ouvrir directement la caméra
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
    } else {
      // Sur desktop, utiliser getUserMedia pour accéder à la webcam
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'environment'
          } 
        })
        .then(stream => {
          // Créer un élément video pour afficher le flux de la caméra
          const video = document.createElement('video');
          video.srcObject = stream;
          video.autoplay = true;
          video.style.width = '100%';
          video.style.maxWidth = '400px';
          
          // Créer un canvas pour capturer l'image
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Créer un modal pour afficher la caméra
          const modal = document.createElement('div');
          modal.style.position = 'fixed';
          modal.style.top = '0';
          modal.style.left = '0';
          modal.style.width = '100%';
          modal.style.height = '100%';
          modal.style.backgroundColor = 'rgba(0,0,0,0.8)';
          modal.style.display = 'flex';
          modal.style.flexDirection = 'column';
          modal.style.alignItems = 'center';
          modal.style.justifyContent = 'center';
          modal.style.zIndex = '9999';
          
          const captureBtn = document.createElement('button');
          captureBtn.textContent = 'Capturer';
          captureBtn.style.margin = '10px';
          captureBtn.style.padding = '10px 20px';
          captureBtn.style.fontSize = '16px';
          
          const cancelBtn = document.createElement('button');
          cancelBtn.textContent = 'Annuler';
          cancelBtn.style.margin = '10px';
          cancelBtn.style.padding = '10px 20px';
          cancelBtn.style.fontSize = '16px';
          
          // Fonction de nettoyage
          const cleanup = () => {
            try {
              stream.getTracks().forEach(track => track.stop());
              if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
              }
            } catch (error) {
              console.error('Erreur lors du nettoyage:', error);
            }
          };
          
          modal.appendChild(video);
          modal.appendChild(captureBtn);
          modal.appendChild(cancelBtn);
          document.body.appendChild(modal);
          
          captureBtn.onclick = () => {
            try {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              ctx?.drawImage(video, 0, 0);
              
              canvas.toBlob((blob) => {
                if (blob) {
                  const file = new File([blob], 'admin-photo.jpg', { type: 'image/jpeg' });
                  setUpdateData({...updateData, photo: file});
                }
                cleanup();
              }, 'image/jpeg', 0.8);
            } catch (error) {
              console.error('Erreur lors de la capture:', error);
              cleanup();
            }
          };
          
          cancelBtn.onclick = cleanup;
        })
        .catch(err => {
          console.error('Erreur d\'accès à la caméra:', err);
          // Fallback vers le sélecteur de fichier
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = (e) => {
            const target = e.target as HTMLInputElement;
            if (target.files && target.files[0]) {
              setUpdateData({...updateData, photo: target.files[0]});
            }
          };
          input.click();
        });
      } else {
        // Fallback si getUserMedia n'est pas supporté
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
      }
    }
  };

  useEffect(() => {
    loadReports();
  }, [filters]);

  const handleStatusUpdate = async () => {
    if (!selectedReport) return;
    
    try {
      const formData = new FormData();
      // Le backend attend 'status' et 'comment'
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
      // Utiliser l'endpoint admin pour la suppression
      await api.delete(`/api/signalements/${id}`);
      setSuccess('Signalement supprimé avec succès');
      loadReports();
    } catch (err) {
      setError('Erreur lors de la suppression du signalement');
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'en_attente': return 'warning';
      case 'en_cours': return 'info';
      case 'resolu': return 'success';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {adminView ? 'Gestion des signalements' : 'Mes signalements'}
      </Typography>
      
      {/* Filtres */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Filtres</Typography>
        <Stack direction="row" spacing={2} flexWrap="wrap" gap={2}>
          <Autocomplete
            freeSolo
            options={filteredQuartiers}
            value={filters.quartier}
            onInputChange={(event, newValue) => {
              handleQuartierInputChange(newValue || '');
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Rechercher par quartier"
                size="small"
                sx={{ minWidth: 200 }}
                placeholder="Tapez pour voir les quartiers disponibles..."
              />
            )}
            noOptionsText="Aucun quartier trouvé"
            sx={{ minWidth: 200 }}
          />
          
          <TextField
            select
            label="Statut"
            value={filters.statut}
            onChange={(e) => setFilters({...filters, statut: e.target.value})}
            size="small"
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">Tous</MenuItem>
            <MenuItem value="en_attente">En attente</MenuItem>
            <MenuItem value="en_cours">En cours</MenuItem>
            <MenuItem value="resolu">Résolu</MenuItem>
          </TextField>
          
          <TextField
            type="date"
            label="Du"
            value={filters.from}
            onChange={(e) => setFilters({...filters, from: e.target.value})}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          
          <TextField
            type="date"
            label="Au"
            value={filters.to}
            onChange={(e) => setFilters({...filters, to: e.target.value})}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          
          <Button 
            variant="outlined" 
            onClick={() => setFilters({ quartier: '', statut: '', type: '', from: '', to: '' })}
          >
            Réinitialiser
          </Button>
        </Stack>
      </Paper>

      <Box mt={2} display="flex" justifyContent="flex-end">
        <Button variant="outlined" onClick={() => navigate('/espace-agent/carte')}>
          Voir la carte
        </Button>
      </Box>
      
      {/* Tableau des signalements */}
      <Paper sx={{ p: 3 }}>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: { xs: 700, md: 'auto' } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ minWidth: { xs: 120, md: 'auto' } }}>Lieu</TableCell>
                <TableCell sx={{ minWidth: { xs: 100, md: 'auto' }, display: { xs: 'none', sm: 'table-cell' } }}>Quartier</TableCell>
                <TableCell sx={{ minWidth: { xs: 80, md: 'auto' } }}>Type</TableCell>
                <TableCell sx={{ minWidth: { xs: 80, md: 'auto' } }}>Statut</TableCell>
                <TableCell sx={{ minWidth: { xs: 80, md: 'auto' }, display: { xs: 'none', md: 'table-cell' } }}>Date</TableCell>
                {adminView && <TableCell sx={{ minWidth: { xs: 100, md: 'auto' }, display: { xs: 'none', lg: 'table-cell' } }}>Créé par</TableCell>}
                <TableCell sx={{ minWidth: { xs: 60, md: 'auto' } }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={adminView ? 7 : 6} align="center">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : reports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={adminView ? 7 : 6} align="center">
                    Aucun signalement trouvé
                  </TableCell>
                </TableRow>
              ) : (
                reports.map((report) => (
                  <TableRow key={report._id}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {report.lieu}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                      <Typography variant="body2">
                        {report.quartier}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                        {report.typeDechet}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={report.statut.replace('_', ' ')} 
                        color={getStatusColor(report.statut) as any}
                        size="small"
                        sx={{ 
                          fontSize: { xs: '0.7rem', md: '0.75rem' },
                          height: { xs: 24, md: 32 }
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      <Typography variant="body2">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    {adminView && (
                      <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>
                        <Typography variant="body2">
                          {report.creePar?.nomComplet || 'Inconnu'}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell>
                      <Stack direction="row" spacing={0.5}>
                        <IconButton 
                          size="small"
                          onClick={() => {
                            setSelectedReport(report);
                            setUpdateData({
                              ...updateData,
                              statut: report.statut
                            });
                            setUpdateDialog(true);
                          }}
                          sx={{ p: { xs: 0.5, md: 1 } }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        {adminView && (
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => handleDeleteReport(report._id)}
                            sx={{ p: { xs: 0.5, md: 1 } }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      
      {/* Dialogue de mise à jour */}
      <Dialog open={updateDialog} onClose={() => setUpdateDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Mettre à jour le statut du signalement</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedReport && (
            <Stack spacing={3}>
              {/* Informations du signalement */}
              <Box>
                <Typography variant="h6" gutterBottom>Informations du signalement</Typography>
                <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="body2"><strong>Lieu:</strong> {selectedReport.lieu}</Typography>
                  <Typography variant="body2"><strong>Quartier:</strong> {selectedReport.quartier}</Typography>
                  <Typography variant="body2"><strong>Type:</strong> {selectedReport.typeDechet}</Typography>
                  <Typography variant="body2"><strong>Créé par:</strong> {selectedReport.creePar?.nomComplet}</Typography>
                  {selectedReport.description && (
                    <Typography variant="body2"><strong>Description:</strong> {selectedReport.description}</Typography>
                  )}
                </Box>
              </Box>

              {/* Photo du signalement */}
              {selectedReport.photoAvantUrl && (
                <Box>
                  <Typography variant="h6" gutterBottom>Photo du signalement</Typography>
                  <Box sx={{ textAlign: 'center' }}>
                    <img 
                      src={getImageUrl(selectedReport.photoAvantUrl)} 
                      alt="Photo du signalement" 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '300px',
                        borderRadius: '8px',
                        border: '1px solid #ddd'
                      }} 
                      onError={(e) => {
                        console.error('Erreur chargement image:', selectedReport.photoAvantUrl);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </Box>
                </Box>
              )}

              {/* Formulaire de mise à jour */}
              <Box>
                <Typography variant="h6" gutterBottom>Mise à jour</Typography>
                <Stack spacing={2}>
                  <TextField
                    select
                    fullWidth
                    label="Nouveau statut"
                    value={updateData.statut}
                    onChange={(e) => setUpdateData({...updateData, statut: e.target.value})}
                    size="small"
                  >
                    <MenuItem value="en_attente">En attente</MenuItem>
                    <MenuItem value="en_cours">En cours</MenuItem>
                    <MenuItem value="resolu">Résolu</MenuItem>
                  </TextField>
                  
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Commentaire (visible par le citoyen)"
                    placeholder="Ajoutez un commentaire pour informer le citoyen..."
                    value={updateData.commentaire}
                    onChange={(e) => setUpdateData({...updateData, commentaire: e.target.value})}
                    size="small"
                  />
                  
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                      Photo après intervention
                    </Typography>
                    
                    <ButtonGroup variant="outlined" sx={{ mb: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Button
                        startIcon={<CameraAlt />}
                        onClick={handleAdminCameraCapture}
                        size="small"
                        sx={{ flex: 1, minWidth: '150px' }}
                      >
                        Prendre une photo
                      </Button>
                      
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
                      <label htmlFor="admin-photo-upload" style={{ flex: 1, minWidth: '150px' }}>
                        <Button
                          variant="outlined"
                          component="span"
                          startIcon={<Upload />}
                          size="small"
                          fullWidth
                        >
                          Télécharger
                        </Button>
                      </label>
                    </ButtonGroup>
                    
                    {updateData.photo && (
                      <Typography variant="caption" display="block" sx={{ color: 'text.secondary' }}>
                        {updateData.photo.name}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUpdateDialog(false)}>Annuler</Button>
          <Button 
            variant="contained" 
            onClick={handleStatusUpdate}
            disabled={!updateData.statut}
          >
            Enregistrer les modifications
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Notifications */}
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setError('')} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar 
        open={!!success} 
        autoHideDuration={6000} 
        onClose={() => setSuccess('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setSuccess('')} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
