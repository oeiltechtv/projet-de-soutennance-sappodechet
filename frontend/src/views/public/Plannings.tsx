import { useState, useEffect } from 'react';
import { 
  Typography, Box, Paper, Grid, Card, CardContent, Button, 
  Stack, TextField, Dialog, DialogTitle, DialogContent, 
  DialogActions, Chip, IconButton, Alert
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

type Schedule = {
  _id: string;
  quartier: string;
  date: string;
  description?: string;
  publie: boolean;
  createdAt: string;
};

export default function Plannings() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    quartier: '',
    date: '',
    description: ''
  });

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/plannings');
      setSchedules(response.data.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleCreate = async () => {
    try {
      await api.post('/api/plannings', formData);
      setCreateDialog(false);
      setFormData({ quartier: '', date: '', description: '' });
      loadSchedules();
    } catch (error) {
      console.error('Erreur lors de la création:', error);
    }
  };

  const handleEdit = async () => {
    if (!selectedSchedule) return;
    try {
      await api.put(`/api/plannings/${selectedSchedule._id}`, formData);
      setEditDialog(false);
      setSelectedSchedule(null);
      setFormData({ quartier: '', date: '', description: '' });
      loadSchedules();
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce planning ?')) return;
    try {
      await api.delete(`/api/plannings/${id}`);
      loadSchedules();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  const openEditDialog = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setFormData({
      quartier: schedule.quartier,
      date: schedule.date.split('T')[0],
      description: schedule.description || ''
    });
    setEditDialog(true);
  };

  const canManage = user?.role === 'admin' || user?.role === 'agent';

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight={700}>
          Plannings de collecte
        </Typography>
        {canManage && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateDialog(true)}
          >
            Nouveau planning
          </Button>
        )}
      </Stack>

      {canManage && (
        <Alert severity="info" sx={{ mb: 3 }}>
          💡 <strong>Astuce :</strong> Saisissez librement le quartier ou la zone de collecte. 
          Cette application fonctionne pour toutes les villes.
        </Alert>
      )}

      {/* Grille des plannings */}
      <Grid container spacing={3}>
        {schedules.map((schedule) => (
          <Grid item xs={12} md={6} lg={4} key={schedule._id}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Chip 
                      label={schedule.quartier} 
                      color="primary" 
                      size="small"
                    />
                    {!schedule.publie && (
                      <Chip label="Brouillon" color="warning" size="small" />
                    )}
                  </Stack>
                  
                  <Typography variant="h6" fontWeight={600}>
                    {new Date(schedule.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Typography>
                  
                  {schedule.description && (
                    <Typography color="text.secondary" variant="body2">
                      {schedule.description}
                    </Typography>
                  )}

                  {canManage && (
                    <Stack direction="row" spacing={1}>
                      <IconButton
                        size="small"
                        onClick={() => openEditDialog(schedule)}
                      >
                        <EditIcon />
                      </IconButton>
                      {user?.role === 'admin' && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(schedule._id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {schedules.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Aucun planning de collecte programmé.
          </Typography>
        </Paper>
      )}

      {/* Dialog de création */}
      <Dialog open={createDialog} onClose={() => setCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nouveau planning de collecte</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Quartier/Zone"
              value={formData.quartier}
              onChange={(e) => setFormData({ ...formData, quartier: e.target.value })}
              fullWidth
              required
              placeholder="Saisissez le quartier ou la zone de collecte..."
            />

            <TextField
              type="date"
              label="Date de collecte"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              placeholder="Détails sur la collecte..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialog(false)}>Annuler</Button>
          <Button onClick={handleCreate} variant="contained">
            Créer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de modification */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Modifier le planning</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Quartier/Zone"
              value={formData.quartier}
              onChange={(e) => setFormData({ ...formData, quartier: e.target.value })}
              fullWidth
              required
              placeholder="Saisissez le quartier ou la zone de collecte..."
            />

            <TextField
              type="date"
              label="Date de collecte"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              placeholder="Détails sur la collecte..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Annuler</Button>
          <Button onClick={handleEdit} variant="contained">
            Modifier
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
