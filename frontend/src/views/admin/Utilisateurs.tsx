import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Stack
} from '@mui/material';
import { Search, Delete, Add, FilterList } from '@mui/icons-material';
import api from '../../api/client';

type User = {
  _id: string;
  nomComplet: string;
  email: string;
  role: 'citoyen' | 'agent' | 'admin';
  telephone?: string;
  adresse?: string;
  actif: boolean;
  createdAt: string;
};

export default function Utilisateurs() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    let filtered = users;

    // Filtrer par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.nomComplet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.telephone && user.telephone.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.adresse && user.adresse.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filtrer par rôle
    if (roleFilter) {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    // Filtrer par statut
    if (statusFilter) {
      const isActive = statusFilter === 'actif';
      filtered = filtered.filter(user => user.actif === isActive);
    }

    setFilteredUsers(filtered);
    setPage(0);
  }, [searchTerm, roleFilter, statusFilter, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/utilisateurs');
      const maybeArray = response?.data?.data ?? response?.data ?? [];
      const list: User[] = Array.isArray(maybeArray) ? maybeArray : [];
      setUsers(list);
      setFilteredUsers(list);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/api/utilisateurs/${userId}/bascule`, {
        actif: !currentStatus
      });
      fetchUsers();
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    }
  };

  const handleDeleteClick = (user: User) => {
    setSelectedUser(user);
    setOpenDeleteDialog(true);
  };

  const handleRoleChange = async (userId: string, newRole: 'citoyen' | 'agent' | 'admin') => {
    try {
      const response = await api.patch(`/api/utilisateurs/${userId}/role`, {
        role: newRole
      });
      
      if (response.status === 200) {
        // Mettre à jour uniquement l'utilisateur modifié au lieu de recharger toute la liste
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user._id === userId ? { ...user, role: newRole } : user
          )
        );
        setFilteredUsers(prevUsers => 
          prevUsers.map(user => 
            user._id === userId ? { ...user, role: newRole } : user
          )
        );
      }
    } catch (error: any) {
      console.error('Erreur lors de la modification du rôle:', error);
      if (error.response?.status === 404) {
        alert('Route non trouvée. Veuillez redémarrer le serveur backend.');
      } else {
        alert('Une erreur est survenue lors de la modification du rôle');
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    
    try {
      await api.delete(`/api/utilisateurs/${selectedUser._id}`);
      setOpenDeleteDialog(false);
      setSelectedUser(null);
      fetchUsers(); // Rafraîchir la liste
    } catch (error: any) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      
      // Gestion des erreurs spécifiques
      if (error?.response?.status === 400) {
        alert(error.response.data.message || 'Impossible de supprimer cet utilisateur');
      } else if (error?.response?.status === 404) {
        alert('Utilisateur introuvable');
      } else {
        alert('Une erreur est survenue lors de la suppression');
      }
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" component="h1">
          Gestion des utilisateurs
        </Typography>
        <Button 
          variant="contained" 
          color="primary"
          startIcon={<Add />}
          onClick={() => {}}
        >
          Ajouter un utilisateur
        </Button>
      </Box>

      <Paper sx={{ mb: 3, p: 2 }}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Rechercher un utilisateur..."
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <FormControl fullWidth variant="outlined">
              <InputLabel>Filtrer par rôle</InputLabel>
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                label="Filtrer par rôle"
              >
                <MenuItem value="">Tous les rôles</MenuItem>
                <MenuItem value="citoyen">Citoyen</MenuItem>
                <MenuItem value="agent">Agent</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth variant="outlined">
              <InputLabel>Filtrer par statut</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Filtrer par statut"
              >
                <MenuItem value="">Tous les statuts</MenuItem>
                <MenuItem value="actif">Actif</MenuItem>
                <MenuItem value="inactif">Inactif</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>
      </Paper>

      <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: { xs: 800, md: 'auto' } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ minWidth: { xs: 120, md: 'auto' } }}>Nom complet</TableCell>
              <TableCell sx={{ minWidth: { xs: 150, md: 'auto' } }}>Email</TableCell>
              <TableCell sx={{ minWidth: { xs: 100, md: 'auto' }, display: { xs: 'none', sm: 'table-cell' } }}>Téléphone</TableCell>
              <TableCell sx={{ minWidth: { xs: 100, md: 'auto' } }}>Rôle</TableCell>
              <TableCell sx={{ minWidth: { xs: 100, md: 'auto' }, display: { xs: 'none', md: 'table-cell' } }}>Inscrit le</TableCell>
              <TableCell sx={{ minWidth: { xs: 80, md: 'auto' } }}>Statut</TableCell>
              <TableCell align="right" sx={{ minWidth: { xs: 60, md: 'auto' } }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Chargement...
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Aucun utilisateur trouvé
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {user.nomComplet}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                        {user.email}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                      {user.telephone && user.telephone.trim() !== '' ? (
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', color: 'primary.main' }}>
                          {user.telephone}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                          Non renseigné
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <FormControl size="small" sx={{ minWidth: { xs: 80, md: 100 } }}>
                        <Select
                          value={user.role}
                          onChange={(event) => handleRoleChange(user._id, event.target.value as 'citoyen' | 'agent' | 'admin')}
                          variant="outlined"
                          sx={{ 
                            '& .MuiSelect-select': { 
                              py: 0.5,
                              fontSize: { xs: '0.75rem', md: '0.875rem' }
                            }
                          }}
                        >
                          <MenuItem value="citoyen">Citoyen</MenuItem>
                          <MenuItem value="agent">Agent</MenuItem>
                          <MenuItem value="admin">Admin</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      <Typography variant="body2">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={user.actif ? 'Actif' : 'Inactif'} 
                        color={user.actif ? 'success' : 'default'}
                        size="small"
                        variant="outlined"
                        onClick={() => handleToggleStatus(user._id, user.actif)}
                        sx={{ 
                          cursor: 'pointer',
                          fontSize: { xs: '0.7rem', md: '0.75rem' },
                          height: { xs: 24, md: 32 }
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton 
                        size="small" 
                        color="error" 
                        onClick={() => handleDeleteClick(user)}
                        sx={{ p: { xs: 0.5, md: 1 } }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredUsers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Lignes par page:"
        />
      </TableContainer>

      {/* Dialogue de confirmation de suppression */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
      >
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{selectedUser?.nomComplet}</strong> ?
            Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)} color="primary">
            Annuler
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            variant="contained"
            startIcon={<Delete />}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
