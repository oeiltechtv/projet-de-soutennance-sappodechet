export function requireRole(roles) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Non authentifié' });
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    next();
  };
}

// Alias compatible: authorizeRoles('admin', 'agent')
export function authorizeRoles(...allowed) {
  return requireRole(allowed);
}

