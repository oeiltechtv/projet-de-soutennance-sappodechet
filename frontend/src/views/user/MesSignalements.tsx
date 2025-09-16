import { useState, useEffect } from 'react';
import { 
  Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Chip, Button, Stack, CircularProgress, Alert,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  IconButton, Tooltip, useTheme, useMediaQuery, Avatar, Divider,
  Grid
} from '@mui/material';
import { 
  Visibility as VisibilityIcon, 
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  AccessTime as AccessTimeIcon,
  Cancel as CancelIcon,
  Image as ImageIcon
} from '@mui/icons-material';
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
  commentaire?: string; // Commentaire de l'admin/agent
  historique?: HistoriqueItem[];
  createdAt: string;
  updatedAt: string;
}

export default function MesSignalements() {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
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
        
        // Utiliser le bon endpoint utilisateur
        const response = await api.get('/api/signalements/moi');
        
        // Vérifier la structure de la réponse
        let reportsData = response.data;
        
        // Si la réponse est un objet avec une propriété signalements
        if (reportsData && reportsData.signalements) {
          reportsData = reportsData.signalements;
        }
        
        // Si la réponse est un objet avec une propriété data
        if (reportsData && reportsData.data) {
          reportsData = reportsData.data;
        }
        
        // S'assurer que reportsData est un tableau
        if (!Array.isArray(reportsData)) {
          console.warn('La réponse de l\'API n\'est pas un tableau:', reportsData);
          reportsData = [];
        }
        
        // Filtrer les signalements de l'utilisateur connecté si nécessaire
        // (Le backend devrait normalement déjà renvoyer seulement les signalements de l'utilisateur)
        const userReports = reportsData.filter((report: Report) => {
          // Si le backend ne filtre pas, on filtre côté frontend
          // Cette logique dépend de comment votre backend est structuré
          return true; // Pour l'instant, on retourne tout
        });
        
        // Trier les signalements par date de création (du plus récent au plus ancien)
        const sortedReports = userReports.sort((a: Report, b: Report) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        
        console.log('Signalements récupérés:', sortedReports);
        console.log('Premier signalement avec commentaire:', sortedReports[0]?.commentaire);
        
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
      
      // Utiliser le bon endpoint pour la suppression côté utilisateur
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
          color: 'warning',
          icon: <PendingIcon fontSize="small" /> 
        };
      case 'en_cours':
        return { 
          label: 'En cours', 
          color: 'info',
          icon: <AccessTimeIcon fontSize="small" /> 
        };
      case 'resolu':
        return { 
          label: 'Résolu', 
          color: 'success',
          icon: <CheckCircleIcon fontSize="small" /> 
        };
      case 'rejete':
        return { 
          label: 'Rejeté', 
          color: 'error',
          icon: <CancelIcon fontSize="small" /> 
        };
      default:
        return { 
          label: 'Inconnu', 
          color: 'default',
          icon: null 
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
    console.log('URL image:', fullUrl);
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

  // Fonction pour recharger les signalements
  const retryLoadReports = () => {
    setError('');
    setLoading(true);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  if (loading && reports.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px" flexDirection="column">
        <CircularProgress />
        <Typography variant="body2" sx={{ mt: 2 }}>
          Chargement de vos signalements...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={2}>
        <Alert 
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retryLoadReports}>
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box p={2}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight={700}>
          Mes signalements
        </Typography>
        <Button 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/espace-citoyen/nouveau-signalement')}
          startIcon={<ImageIcon />}
        >
          Nouveau signalement
        </Button>
      </Box>

      {reports.length === 0 ? (
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            Aucun signalement trouvé
          </Typography>
          <Typography variant="body1" color="textSecondary" paragraph>
            Vous n'avez pas encore créé de signalement. Commencez par signaler un problème de déchets dans votre quartier.
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            onClick={() => navigate('/espace-citoyen/nouveau-signalement')}
            startIcon={<ImageIcon />}
          >
            Créer un signalement
          </Button>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} elevation={3}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Lieu</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reports.map((report) => {
                  const statusInfo = getStatusInfo(report.statut);
                  return (
                    <TableRow 
                      key={report._id} 
                      hover 
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: 'action.hover' } 
                      }}
                      onClick={() => handleOpenDetails(report)}
                    >
                      <TableCell>{formatDate(report.createdAt)}</TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {report.quartier}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {report.lieu}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{getTypeDechetLabel(report.typeDechet)}</TableCell>
                      <TableCell>
                        <Chip
                          icon={statusInfo.icon || undefined}
                          label={statusInfo.label}
                          color={statusInfo.color as any}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Voir les détails">
                          <IconButton 
                            size="small" 
                            color="primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDetails(report);
                            }}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        {(report.statut === 'en_attente' || report.statut === 'resolu') && (
                          <Tooltip title="Supprimer">
                            <IconButton 
                              size="small" 
                              color="error"
                              onClick={(e) => handleOpenDeleteDialog(report._id, e)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <Box mt={2}>
            <Typography variant="caption" color="textSecondary">
              {reports.length} signalement{reports.length > 1 ? 's' : ''} au total
            </Typography>
          </Box>
        </>
      )}

      {/* Détails du signalement */}
      <Dialog 
        open={detailsOpen} 
        onClose={handleCloseDetails}
        maxWidth="md"
        fullWidth
      >
        {selectedReport && (
          <>
            <DialogTitle>Détails du signalement</DialogTitle>
            <DialogContent>
              <Grid container spacing={3}>
                <Grid component="div">
                  <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                    Informations
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box mb={2}>
                    <Typography variant="caption" color="textSecondary" display="block">
                      Date de création
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(selectedReport.createdAt)}
                    </Typography>
                  </Box>
                  
                  <Box mb={2}>
                    <Typography variant="caption" color="textSecondary" display="block">
                      Dernière mise à jour
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(selectedReport.updatedAt || selectedReport.createdAt)}
                    </Typography>
                  </Box>
                  
                  <Box mb={2}>
                    <Typography variant="caption" color="textSecondary" display="block">
                      Statut
                    </Typography>
                    <Box mt={1}>
                      <Chip
                        icon={getStatusInfo(selectedReport.statut).icon || undefined}
                        label={getStatusInfo(selectedReport.statut).label}
                        color={getStatusInfo(selectedReport.statut).color as any}
                        variant="outlined"
                      />
                    </Box>
                  </Box>
                  
                  <Box mb={2}>
                    <Typography variant="caption" color="textSecondary" display="block">
                      Type de déchet
                    </Typography>
                    <Typography variant="body1">
                      {getTypeDechetLabel(selectedReport.typeDechet)}
                    </Typography>
                  </Box>
                  
                  <Box mb={2}>
                    <Typography variant="caption" color="textSecondary" display="block">
                      Lieu
                    </Typography>
                    <Typography variant="body1">
                      {selectedReport.quartier}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {selectedReport.lieu}
                    </Typography>
                  </Box>
                  
                  {selectedReport.description && (
                    <Box mb={2}>
                      <Typography variant="caption" color="textSecondary" display="block">
                        Description
                      </Typography>
                      <Typography variant="body1" style={{ whiteSpace: 'pre-line' }}>
                        {selectedReport.description}
                      </Typography>
                    </Box>
                  )}
                  
                  {(() => {
                    const latestHistoryComment = (selectedReport.historique || [])
                      .slice()
                      .reverse()
                      .find(h => (h.commentaire || '').trim().length > 0)?.commentaire;
                    const commentToShow = selectedReport.commentaire || latestHistoryComment;
                    return commentToShow ? (
                    <Box mt={3}>
                      <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                        Commentaire de l'administration
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                        <Typography variant="body1" style={{ whiteSpace: 'pre-line' }}>
                          {commentToShow}
                        </Typography>
                      </Paper>
                    </Box>
                    ) : null;
                  })()}
                  
                  
                </Grid>
                
                <Grid component="div">
                  <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                    Photos
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <Box mb={3}>
                    <Typography variant="subtitle2" gutterBottom>
                      Photo du problème
                    </Typography>
                    {selectedReport.photoAvantUrl ? (
                      <img 
                        src={getImageUrl(selectedReport.photoAvantUrl)} 
                        alt="Avant nettoyage" 
                        style={{ 
                          maxWidth: '100%', 
                          maxHeight: '300px',
                          borderRadius: theme.shape.borderRadius,
                          border: `1px solid ${theme.palette.divider}`
                        }} 
                        onError={(e) => {
                          console.error('Erreur chargement image:', selectedReport.photoAvantUrl);
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <Paper 
                        variant="outlined" 
                        sx={{ 
                          p: 4, 
                          textAlign: 'center',
                          bgcolor: 'grey.50',
                          borderRadius: theme.shape.borderRadius
                        }}
                      >
                        <ImageIcon color="disabled" fontSize="large" />
                        <Typography variant="body2" color="textSecondary">
                          Aucune photo disponible
                        </Typography>
                      </Paper>
                    )}
                  </Box>
                  
                  {/* État d'intervention et photo après */}
                  <Box>
                    <Typography variant="subtitle1" gutterBottom fontWeight={600}>
                      État d'intervention
                    </Typography>
                    {selectedReport.statut === 'en_attente' && (
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        En attente de prise en charge par l’équipe d’intervention.
                      </Alert>
                    )}
                    {selectedReport.statut === 'en_cours' && (
                      <Alert severity="info" sx={{ mb: 2 }}>
                        En cours de résolution. Une photo après intervention sera disponible une fois l’intervention réalisée.
                      </Alert>
                    )}
                    {selectedReport.statut === 'resolu' && (
                      <Alert severity="success" sx={{ mb: 2 }}>
                        Signalement résolu.
                      </Alert>
                    )}

                    {selectedReport.photoApresUrl && (
                      <Box>
                        <Typography variant="subtitle2" gutterBottom>
                          Photo après intervention
                        </Typography>
                        <img 
                          src={getImageUrl(selectedReport.photoApresUrl)} 
                          alt="Après nettoyage" 
                          style={{ 
                            maxWidth: '100%', 
                            maxHeight: '300px',
                            borderRadius: theme.shape.borderRadius,
                            border: `1px solid ${theme.palette.divider}`
                          }} 
                          onError={(e) => {
                            console.error('Erreur chargement image:', selectedReport.photoApresUrl);
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </Box>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDetails} color="primary">
                Fermer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Confirmation de suppression */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>Êtes-vous sûr de vouloir supprimer ce signalement ? Cette action est irréversible.</Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCloseDeleteDialog} 
            disabled={isDeleting}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleDeleteReport} 
            color="error"
            disabled={isDeleting}
            startIcon={isDeleting ? <CircularProgress size={20} /> : null}
          >
            {isDeleting ? 'Suppression...' : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}