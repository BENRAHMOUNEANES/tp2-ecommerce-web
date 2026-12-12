import React, { useMemo, useState } from 'react';
import { createProduct, updateProduct, deleteProduct, API_BASE_URL } from '../services/api';

const PRODUCT_CATEGORIES = [
  'Smartphones',
  'Ordinateurs',
  'Audio',
  'Montres connectées',
  'Gaming',
  'Accessoires',
];

const EMPTY_FORM = {
  name: '',
  category: 'Smartphones',
  price: '',
  oldPrice: '',
  discount: '',
  stock: '10',
  badge: '',
  imageUrl: '',
  description: '',
};

export default function AdminDashboard({
  products,
  user,
  token,
  onProductsChanged,
  onExitDashboard,
  onLogout,
  onToast,
}) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const lowStock = products.filter((p) => (Number(p.stock) || 0) <= 5).length;
    const categoriesCount = new Set(products.map((p) => p.category).filter(Boolean)).size;
    return { totalProducts, totalStock, lowStock, categoriesCount };
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = catFilter === 'All' || p.category === catFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.badge || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, search, catFilter]);

  const openCreateForm = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setError('');
    setIsFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      category: product.category || 'Smartphones',
      price: String(product.price ?? ''),
      oldPrice: product.oldPrice != null ? String(product.oldPrice) : '',
      discount: product.discount || '',
      stock: String(product.stock ?? 0),
      badge: product.badge || '',
      imageUrl: product.imageUrl || product.image || '',
      description: product.description || '',
    });
    setError('');
    setIsFormOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      oldPrice: form.oldPrice !== '' ? Number(form.oldPrice) : null,
      discount: form.discount.trim() || null,
      stock: Number(form.stock) || 0,
      badge: form.badge.trim() || null,
      imageUrl: form.imageUrl.trim() || undefined,
      description: form.description.trim(),
    };

    try {
      if (editingProduct) {
        const id = editingProduct._id || editingProduct.id;
        await updateProduct(id, payload, token);
        if (onToast) onToast(`Produit "${payload.name}" mis à jour dans MongoDB !`);
      } else {
        await createProduct(payload, token);
        if (onToast) onToast(`Produit "${payload.name}" créé dans MongoDB !`);
      }
      setIsFormOpen(false);
      setEditingProduct(null);
      await onProductsChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    const id = product._id || product.id;
    const confirmed = window.confirm(
      `Supprimer définitivement "${product.name}" de MongoDB ?`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await deleteProduct(id, token);
      if (onToast) onToast(`Produit "${product.name}" supprimé.`);
      await onProductsChanged();
    } catch (err) {
      if (onToast) onToast(`Erreur : ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDA = (val) =>
    Number(val || 0).toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' DA';

  return (
    <section className="tn-admin-page">
      <div className="tn-container">
        {/* Top Bar */}
        <div className="tn-admin-header">
          <div>
            <span className="tn-admin-pill">ESPACE ADMINISTRATEUR • JWT PROTÉGÉ</span>
            <h1 className="tn-admin-title">Gestion du Catalogue DzTech</h1>
            <p className="tn-admin-sub">
              Connecté en tant que <strong>{user?.name}</strong> ({user?.email}) • Backend : <code>{API_BASE_URL}</code>
            </p>
          </div>
          <div className="tn-admin-header-actions">
            <button type="button" className="tn-admin-btn-secondary" onClick={onExitDashboard}>
              ← Retour à la boutique
            </button>
            <button type="button" className="tn-admin-btn-primary" onClick={openCreateForm}>
              + Nouveau produit
            </button>
            <button
              type="button"
              className="tn-admin-btn-danger-outline"
              onClick={() => {
                onLogout();
                onExitDashboard();
              }}
            >
              Déconnexion
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="tn-admin-kpis">
          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Total Produits</span>
            <strong className="tn-kpi-val">{stats.totalProducts}</strong>
          </div>
          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Unités en Stock</span>
            <strong className="tn-kpi-val">{stats.totalStock}</strong>
          </div>
          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Stock Faible (≤ 5)</span>
            <strong className="tn-kpi-val" style={{ color: stats.lowStock > 0 ? '#d97706' : '#15803d' }}>
              {stats.lowStock}
            </strong>
          </div>
          <div className="tn-kpi-card">
            <span className="tn-kpi-label">Catégories</span>
            <strong className="tn-kpi-val">{stats.categoriesCount}</strong>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="tn-admin-toolbar">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit par nom, catégorie ou badge..."
            className="tn-admin-search"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="tn-admin-select"
          >
            <option value="All">Toutes les catégories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Products Table */}
        <div className="tn-admin-table-wrap">
          <table className="tn-admin-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Prix</th>
                <th>Promo / Badge</th>
                <th>Stock</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    Aucun produit correspondant trouvé.
                  </td>
                </tr>
              ) : (
                filtered.map((prod) => {
                  const id = prod._id || prod.id;
                  const stockVal = Number(prod.stock) || 0;
                  return (
                    <tr key={id}>
                      <td>
                        <div className="tn-admin-prod-cell">
                          <img
                            src={prod.image || prod.imageUrl}
                            alt={prod.name}
                            className="tn-admin-thumb"
                          />
                          <div>
                            <div className="tn-admin-prod-name">{prod.name}</div>
                            <div className="tn-admin-prod-id">ID: {String(id).slice(-8)}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="tn-admin-cat-badge">{prod.category}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--tn-primary)' }}>
                          {formatDA(prod.price)}
                        </div>
                        {prod.oldPrice ? (
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                            {formatDA(prod.oldPrice)}
                          </div>
                        ) : null}
                      </td>
                      <td>
                        {prod.discount ? <span className="tn-discount-pill">{prod.discount}</span> : null}{' '}
                        {prod.badge ? <span className="tn-admin-tag">{prod.badge}</span> : null}
                        {!prod.discount && !prod.badge ? <span style={{ color: '#94a3b8' }}>—</span> : null}
                      </td>
                      <td>
                        <span
                          className={`tn-stock-pill ${
                            stockVal <= 0 ? 'out' : stockVal <= 5 ? 'low' : 'ok'
                          }`}
                        >
                          {stockVal <= 0 ? 'Épuisé' : `${stockVal} unités`}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="tn-admin-row-actions">
                          <button
                            type="button"
                            className="tn-admin-edit-btn"
                            onClick={() => openEditForm(prod)}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="tn-admin-del-btn"
                            disabled={deletingId === id}
                            onClick={() => handleDelete(prod)}
                          >
                            {deletingId === id ? '...' : 'Supprimer'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div
          className="tn-drawer-overlay"
          onClick={() => setIsFormOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="tn-admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tn-drawer-header">
              <h3>{editingProduct ? `Modifier : ${editingProduct.name}` : 'Créer un nouveau produit'}</h3>
              <button
                type="button"
                className="tn-drawer-close"
                onClick={() => setIsFormOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="tn-admin-form">
              {error && (
                <div className="tn-admin-form-error">{error}</div>
              )}

              <div className="tn-admin-form-grid">
                <label className="tn-admin-field span-2">
                  Nom du produit *
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: MacBook Pro M3"
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field">
                  Catégorie *
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="tn-modal-input"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label className="tn-admin-field">
                  Stock *
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field">
                  Prix actuel (DA) *
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="1299"
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field">
                  Ancien prix (optionnel)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.oldPrice}
                    onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                    placeholder="1499"
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field">
                  Réduction (ex: -15%)
                  <input
                    type="text"
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    placeholder="-15%"
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field">
                  Badge (ex: Promo, Pro)
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="Bestseller"
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field span-2">
                  URL de l&apos;image
                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="tn-modal-input"
                  />
                </label>

                <label className="tn-admin-field span-2">
                  Description
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Description technique du produit..."
                    className="tn-modal-input"
                  />
                </label>
              </div>

              <div className="tn-admin-modal-footer">
                <button
                  type="button"
                  className="tn-admin-btn-secondary"
                  onClick={() => setIsFormOpen(false)}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="tn-admin-btn-primary"
                >
                  {submitting
                    ? 'Enregistrement...'
                    : editingProduct
                    ? 'Enregistrer les modifications'
                    : 'Créer le produit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
