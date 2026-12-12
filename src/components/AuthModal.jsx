import React, { useEffect, useState } from 'react';
import { loginUser, registerUser } from '../services/api';

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  user,
  isAdmin,
  onAuthSuccess,
  onLogout,
  onOpenDashboard,
  onToast,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'admin'
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setPassword('');
      if (initialMode === 'admin') {
        setIdentifier('');
      }
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser(identifier, password);
      const loggedIsAdmin =
        data.user?.role === 'admin' || data.user?.email === 'admin@dztech.dz';

      if (mode === 'admin' && !loggedIsAdmin) {
        setError('Accès refusé : ce compte n’a pas les privilèges Administrateur.');
        setLoading(false);
        return;
      }

      onAuthSuccess(data.user, data.token);
      if (onToast) onToast(`Bienvenue, ${data.user.name} !`);
      setIdentifier('');
      setPassword('');
      onClose();
      if (loggedIsAdmin && mode === 'admin' && onOpenDashboard) {
        onOpenDashboard();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerUser(name, identifier, password);
      const data = await loginUser(identifier, password);
      onAuthSuccess(data.user, data.token);
      if (onToast) onToast(`Compte créé et connecté : ${data.user.name}`);
      setName('');
      setIdentifier('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tn-drawer-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Compte utilisateur">
      <div
        className="tn-drawer-panel"
        style={{ maxWidth: '430px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tn-drawer-header">
          <div className="tn-drawer-title-group">
            <h3>
              {user && mode !== 'admin'
                ? 'Mon Compte DzTech'
                : mode === 'admin'
                ? 'Connexion Administrateur'
                : mode === 'register'
                ? 'Créer un compte'
                : 'Connexion Client'}
            </h3>
          </div>
          <button type="button" className="tn-drawer-close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>

        <div className="tn-drawer-body" style={{ padding: '1.5rem' }}>
          {error && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                marginBottom: '1rem',
                fontSize: '0.88rem',
              }}
            >
              {error}
            </div>
          )}

          {user && !(mode === 'admin' && !isAdmin) ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                style={{
                  background: '#edf7f4',
                  padding: '1.1rem',
                  borderRadius: '14px',
                  border: '1px solid #cce7df',
                }}
              >
                <p style={{ fontSize: '0.78rem', color: '#115e54', fontWeight: 700, textTransform: 'uppercase' }}>
                  {isAdmin ? 'Administrateur • JWT Actif' : 'Client • JWT Actif'}
                </p>
                <h4 style={{ fontSize: '1.15rem', marginTop: '0.25rem' }}>{user.name}</h4>
                <p style={{ fontSize: '0.9rem', color: '#475569' }}>{user.email}</p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  className="tn-btn-checkout"
                  onClick={() => {
                    onClose();
                    if (onOpenDashboard) onOpenDashboard();
                  }}
                >
                  Ouvrir le Tableau de Bord Admin
                </button>
              )}

              <button
                type="button"
                className="tn-btn-clear"
                onClick={() => {
                  onLogout();
                  if (onToast) onToast('Déconnexion réussie.');
                }}
              >
                Se déconnecter
              </button>
            </div>
          ) : mode === 'login' || mode === 'admin' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {mode === 'admin' && (
                <div
                  style={{
                    background: '#edf7f4',
                    border: '1px solid #cce7df',
                    color: '#0a3d36',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    fontSize: '0.82rem',
                    lineHeight: 1.45,
                  }}
                >
                  Connectez-vous avec le compte administrateur pour gérer les produits (création, modification, suppression) dans MongoDB.
                </div>
              )}

              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                {mode === 'admin' ? 'Nom d’utilisateur ou Email Admin' : 'Email'}
                <input
                  type={mode === 'admin' ? 'text' : 'email'}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={mode === 'admin' ? 'admin ou admin@dztech.dz' : 'etudiant@ensta.dz'}
                  className="tn-modal-input"
                />
              </label>

              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Mot de passe
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="tn-modal-input"
                />
              </label>

              <button type="submit" disabled={loading} className="tn-btn-checkout">
                {loading
                  ? 'Connexion...'
                  : mode === 'admin'
                  ? 'Accéder au Tableau de Bord'
                  : 'Se connecter'}
              </button>

              {mode === 'login' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
                  <p>
                    Pas encore de compte ?{' '}
                    <button
                      type="button"
                      onClick={() => { setError(''); setMode('register'); }}
                      style={{ background: 'none', border: 'none', color: '#115e54', fontWeight: 700, cursor: 'pointer' }}
                    >
                      S&apos;inscrire
                    </button>
                  </p>
                  <p>
                    Vous êtes administrateur ?{' '}
                    <button
                      type="button"
                      onClick={() => { setError(''); setMode('admin'); }}
                      style={{ background: 'none', border: 'none', color: '#115e54', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Connexion Admin
                    </button>
                  </p>
                </div>
              ) : (
                <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
                  <button
                    type="button"
                    onClick={() => { setError(''); setMode('login'); }}
                    style={{ background: 'none', border: 'none', color: '#115e54', fontWeight: 700, cursor: 'pointer' }}
                  >
                    ← Connexion client standard
                  </button>
                </p>
              )}
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Nom complet
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anes Benrahmoune"
                  className="tn-modal-input"
                />
              </label>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Email
                <input
                  type="email"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="etudiant@ensta.dz"
                  className="tn-modal-input"
                />
              </label>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Mot de passe (min 6 caractères)
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="tn-modal-input"
                />
              </label>
              <button type="submit" disabled={loading} className="tn-btn-checkout">
                {loading ? 'Création...' : 'Créer mon compte'}
              </button>
              <p style={{ textAlign: 'center', fontSize: '0.86rem', color: '#64748b' }}>
                Déjà inscrit ?{' '}
                <button
                  type="button"
                  onClick={() => { setError(''); setMode('login'); }}
                  style={{ background: 'none', border: 'none', color: '#115e54', fontWeight: 700, cursor: 'pointer' }}
                >
                  Se connecter
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
