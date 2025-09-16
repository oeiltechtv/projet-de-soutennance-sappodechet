import { useState, useEffect } from 'react';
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

export default function UtilisateursTailwind() {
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

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.nomComplet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.telephone && user.telephone.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.adresse && user.adresse.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (roleFilter) {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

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
      fetchUsers();
    } catch (error: any) {
      console.error('Erreur lors de la suppression de l\'utilisateur:', error);
      
      if (error?.response?.status === 400) {
        alert(error.response.data.message || 'Impossible de supprimer cet utilisateur');
      } else if (error?.response?.status === 404) {
        alert('Utilisateur introuvable');
      } else {
        alert('Une erreur est survenue lors de la suppression');
      }
    }
  };

  const getRoleInfo = (role: string) => {
    switch (role) {
      case 'admin':
        return { label: 'Admin', color: '#dc2626', bgColor: '#fef2f2' };
      case 'agent':
        return { label: 'Agent', color: '#7c3aed', bgColor: '#f3e8ff' };
      case 'citoyen':
        return { label: 'Citoyen', color: '#059669', bgColor: '#f0fdf4' };
      default:
        return { label: role, color: '#6b7280', bgColor: '#f9fafb' };
    }
  };

  const paginatedUsers = filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 style={{ 
            fontSize: 'clamp(1.5rem, 3vw, 2rem)', 
            fontWeight: '800', 
            color: '#111827'
          }}>
            👥 Gestion des utilisateurs
          </h1>
          <button
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              color: 'white',
              fontWeight: '600',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.75rem',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            ➕ Ajouter un utilisateur
          </button>
        </div>

        {/* Filtres */}
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          padding: '2rem',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input
              type="text"
              placeholder="🔍 Rechercher un utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border-color 0.3s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = '#059669'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: '2px solid #e5e7eb',
                  fontSize: '1rem',
                  outline: 'none',
                  background: 'white'
                }}
              >
                <option value="">Tous les rôles</option>
                <option value="citoyen">Citoyen</option>
                <option value="agent">Agent</option>
                <option value="admin">Admin</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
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
                <option value="actif">Actif</option>
                <option value="inactif">Inactif</option>
              </select>
            </div>
          </div>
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
          ) : filteredUsers.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👤</div>
              <p style={{ color: '#6b7280' }}>Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Nom complet</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Email</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Téléphone</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Rôle</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Inscrit le</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Statut</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#374151' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.map((user, index) => {
                      const roleInfo = getRoleInfo(user.role);
                      return (
                        <tr 
                          key={user._id}
                          style={{ 
                            borderTop: index > 0 ? '1px solid #e5e7eb' : 'none'
                          }}
                        >
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '600', color: '#111827' }}>
                              {user.nomComplet}
                            </div>
                          </td>
                          <td style={{ padding: '1rem', color: '#374151', wordBreak: 'break-all' }}>
                            {user.email}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            {user.telephone && user.telephone.trim() !== '' ? (
                              <span style={{ fontFamily: 'monospace', color: '#059669' }}>
                                {user.telephone}
                              </span>
                            ) : (
                              <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>
                                Non renseigné
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user._id, e.target.value as 'citoyen' | 'agent' | 'admin')}
                              style={{
                                padding: '0.25rem 0.5rem',
                                borderRadius: '0.5rem',
                                border: '1px solid #d1d5db',
                                fontSize: '0.875rem',
                                background: roleInfo.bgColor,
                                color: roleInfo.color,
                                fontWeight: '500'
                              }}
                            >
                              <option value="citoyen">Citoyen</option>
                              <option value="agent">Agent</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                            {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <button
                              onClick={() => handleToggleStatus(user._id, user.actif)}
                              style={{
                                padding: '0.25rem 0.75rem',
                                borderRadius: '9999px',
                                border: 'none',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                                cursor: 'pointer',
                                background: user.actif ? '#f0fdf4' : '#f9fafb',
                                color: user.actif ? '#059669' : '#6b7280'
                              }}
                            >
                              {user.actif ? '✅ Actif' : '❌ Inactif'}
                            </button>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'right' }}>
                            <button
                              onClick={() => handleDeleteClick(user)}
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
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div style={{ 
                padding: '1rem 2rem', 
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem'
              }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Affichage de {page * rowsPerPage + 1} à {Math.min((page + 1) * rowsPerPage, filteredUsers.length)} sur {filteredUsers.length} utilisateurs
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button
                    onClick={() => setPage(Math.max(0, page - 1))}
                    disabled={page === 0}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #d1d5db',
                      background: page === 0 ? '#f9fafb' : 'white',
                      color: page === 0 ? '#9ca3af' : '#374151',
                      cursor: page === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    ← Précédent
                  </button>
                  <span style={{ padding: '0.5rem 1rem', color: '#6b7280' }}>
                    Page {page + 1} sur {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                    disabled={page >= totalPages - 1}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #d1d5db',
                      background: page >= totalPages - 1 ? '#f9fafb' : 'white',
                      color: page >= totalPages - 1 ? '#9ca3af' : '#374151',
                      cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Suivant →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal de suppression */}
        {openDeleteDialog && selectedUser && (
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
                Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{selectedUser.nomComplet}</strong> ?
                Cette action est irréversible.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setOpenDeleteDialog(false)}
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
                  onClick={handleDeleteConfirm}
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    fontWeight: '600',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  🗑️ Supprimer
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