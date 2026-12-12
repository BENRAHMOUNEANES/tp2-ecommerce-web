import React, { useState } from 'react';
import { loginUser, registerUser, createProduct } from '../services/api';

export default function AuthModal({
  isOpen,
  onClose,
  user,
  token,
  onAuthSuccess,
  onLogout,
  onProductCreated,
  onToast,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'addProduct'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Add product form state (protected JWT endpoint)
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('Smartphones');
  const [prodStock, setProdStock] = useState('10');
  const [prodDesc, setProdDesc] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      onAuthSuccess(data.user, data.token);
      if (onToast) onToast(`Bienvenue, ${data.user.name} !`);
      setEmail('');
      setPassword('');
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
      await registerUser(name, email, password);
      const data = await loginUser(email, password);
      onAuthSuccess(data.user, data.token);
      if (onToast) onToast(`Compte créé et connecté : ${data.user.name}`);
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const created = await createProduct(
        {
          name: prodName,
          price: Number(prodPrice),
          category: prodCategory,
          stock: Number(prodStock) || 0,
          description: prodDesc,
        },
        token
      );
      if (onProductCreated) onProductCreated(created);
      if (onToast) onToast(`Produit "${created.name}" ajouté dans MongoDB !`);
      setProdName('');
      setProdPrice('');
      setProdDesc('');
      setMode('login');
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
              {user
                ? mode === 'addProduct'
                  ? 'Ajouter un produit (JWT)'
                  : 'Mon Compte DzTech'
                : mode === 'register'
                ? 'Créer un compte'
                : 'Connexion'}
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

          {user ? (
            mode === 'addProduct' ? (
              <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  Nom du produit
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Ex: Google Pixel 9 Pro"
                    className="tn-modal-input"
                  />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    Prix (DA)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="1200"
                      className="tn-modal-input"
                    />
                  </label>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    Stock
                    <input
                      type="number"
                      min="0"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="tn-modal-input"
                    />
                  </label>
                </div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  Catégorie
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="tn-modal-input"
                  >
                    <option value="Smartphones">Smartphones</option>
                    <option value="Ordinateurs">Ordinateurs</option>
                    <option value="Audio">Audio</option>
                    <option value="Montres connectées">Montres connectées</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Accessoires">Accessoires</option>
                  </select>
                </label>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  Description
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Description du produit..."
                    className="tn-modal-input"
                  />
                </label>
                <button type="submit" disabled={loading} className="tn-btn-checkout">
                  {loading ? 'Enregistrement...' : 'Enregistrer dans MongoDB'}
                </button>
                <button
                  type="button"
                  onClick={() => { setError(''); setMode('login'); }}
                  className="tn-btn-clear"
                >
                  Retour au profil
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div
                  style={{
                    background: '#edf7f4',
                    padding: '1.1rem',
                    borderRadius: '14px',
                    border: '1px solid #cce7df',
                  }}
                >
                  <p style={{ fontSize: '0.8rem', color: '#115e54', fontWeight: 700, textTransform: 'uppercase' }}>
                    Connecté via JWT
                  </p>
                  <h4 style={{ fontSize: '1.15rem', marginTop: '0.25rem' }}>{user.name}</h4>
                  <p style={{ fontSize: '0.9rem', color: '#475569' }}>{user.email}</p>
                </div>

                <button
                  type="button"
                  className="tn-btn-checkout"
                  onClick={() => { setError(''); setMode('addProduct'); }}
                >
                  + Ajouter un produit (Admin JWT)
                </button>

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
            )
          ) : mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="etudiant@ensta.dz"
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
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
              <p style={{ textAlign: 'center', fontSize: '0.86rem', color: '#64748b' }}>
                Pas encore de compte ?{' '}
                <button
                  type="button"
                  onClick={() => { setError(''); setMode('register'); }}
                  style={{ background: 'none', border: 'none', color: '#115e54', fontWeight: 700, cursor: 'pointer' }}
                >
                  S&apos;inscrire
                </button>
              </p>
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
