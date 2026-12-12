import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { PRODUCTS as FALLBACK_PRODUCTS, CATEGORIES } from './data/products';
import { fetchProducts } from './services/api';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import CategoriesSection from './components/CategoriesSection';
import ProductList from './components/ProductList';
import PromoBanner from './components/PromoBanner';
import TrustBar from './components/TrustBar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import AdminDashboard from './components/AdminDashboard';
import Toast from './components/Toast';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [toastMessage, setToastMessage] = useState(null);

  const [token, setToken] = useState(() => localStorage.getItem('dztech_token') || null);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('dztech_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const isAdmin = Boolean(
    user && token && (user.role === 'admin' || user.email === 'admin@dztech.dz')
  );

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const apiProducts = await fetchProducts();
      setProducts(apiProducts);
    } catch (err) {
      console.warn('Backend API unavailable, falling back to local demo data:', err.message);
      setApiError(`Backend inaccessible (${err.message}). Affichage du catalogue local de secours.`);
      setProducts(FALLBACK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleAuthSuccess = (authUser, authToken) => {
    setUser(authUser);
    setToken(authToken);
    localStorage.setItem('dztech_token', authToken);
    localStorage.setItem('dztech_user', JSON.stringify(authUser));
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setShowAdminDashboard(false);
    localStorage.removeItem('dztech_token');
    localStorage.removeItem('dztech_user');
  };

  const handleOpenAuth = () => {
    setAuthInitialMode('login');
    setIsAuthOpen(true);
  };

  const handleOpenAdmin = () => {
    if (isAdmin) {
      setShowAdminDashboard((prev) => !prev);
      return;
    }
    setAuthInitialMode('admin');
    setIsAuthOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  // Filter products by search query and category
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
      );
    }

    if (selectedCategory && selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    return result;
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="tn-app">
      {/* Header & Navigation */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={handleOpenAuth}
        onOpenAdmin={handleOpenAdmin}
        user={user}
        isAdmin={isAdmin}
        showAdminDashboard={showAdminDashboard && isAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {apiError && (
        <div
          style={{
            backgroundColor: '#fef3c7',
            color: '#92400e',
            padding: '0.6rem 1rem',
            textAlign: 'center',
            fontSize: '0.85rem',
            borderBottom: '1px solid #fde68a',
          }}
        >
          {apiError}{' '}
          <button
            type="button"
            onClick={loadProducts}
            style={{
              marginLeft: '0.5rem',
              fontWeight: 700,
              textDecoration: 'underline',
              background: 'none',
              border: 'none',
              color: '#92400e',
              cursor: 'pointer',
            }}
          >
            Reconnecter
          </button>
        </div>
      )}

      {showAdminDashboard && isAdmin ? (
        <main className="tn-main">
          <AdminDashboard
            products={products}
            user={user}
            token={token}
            onProductsChanged={loadProducts}
            onExitDashboard={() => setShowAdminDashboard(false)}
            onLogout={handleLogout}
            onToast={triggerToast}
          />
        </main>
      ) : (
        <main className="tn-main">
          {/* Hero Section */}
          <HeroSection
            onExploreClick={() => setSelectedCategory('All')}
          />

          {/* Categories Section */}
          <CategoriesSection
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {/* Best Sellers / Products Section */}
          <ProductList
            products={filteredProducts}
            selectedCategory={selectedCategory}
            onResetFilters={handleResetFilters}
            onToast={triggerToast}
            loading={loading}
            error={null}
            onRetry={loadProducts}
          />

          {/* Special Promo Banner */}
          <PromoBanner
            onOfferClick={() => setSelectedCategory('All')}
          />

          {/* 4 Guarantees / Trust Bar */}
          <TrustBar />
        </main>
      )}

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* Auth & Admin Login Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authInitialMode}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        isAdmin={isAdmin}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onOpenDashboard={() => setShowAdminDashboard(true)}
        onToast={triggerToast}
      />

      {/* Floating Feedback Notification */}
      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
