import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  Lock,
  LogOut,
  Package,
  ShoppingBag,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Check,
  X,
  Eye,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/catalog';
import type {
  CategorySlug,
  CustomerOrder,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';
import { ProductVisual } from './ProductArtwork';
import { processUploadedImage } from '../utils/imageUpload';

interface AdminDashboardProps {
  products: Product[];
  settings: StoreSettings;
  onBackToStore: () => void;
  onRefreshStore: () => Promise<void>;
}

type AdminTab = 'orders' | 'products' | 'settings';

const ADMIN_CATEGORIES: { value: Exclude<CategorySlug, 'all'>; label: string }[] = [
  { value: 'bags', label: 'Bags' },
  { value: 'cosmetics', label: 'Cosmetics' },
  { value: 'artificial-jewellery', label: 'Artificial Jewellery' },
  { value: 'watches', label: 'Watches' },
  { value: 'ladies-dress', label: 'Ladies Dress' },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending Payment Verification',
  'Confirmed',
  'Dispatched',
  'Delivered',
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  'Pending Payment Verification': 'bg-[#FFF4DF] text-[#8C5B12] border-[#E8CF9B]',
  Confirmed: 'bg-[#E9F4EC] text-[#226638] border-[#B4DCB9]',
  Dispatched: 'bg-[#EBF2FA] text-[#1D4E89] border-[#BFD4EE]',
  Delivered: 'bg-[#F0ECE8] text-[#26170E] border-[#D8CEC5]',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  settings,
  onBackToStore,
  onRefreshStore,
}) => {
  // Token kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'loading' | 'setup' | 'login'>('loading');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [screenshotModal, setScreenshotModal] = useState<string | null>(null);

  // Product Form State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState<Exclude<CategorySlug, 'all'>>('bags');
  const [prodPrice, setProdPrice] = useState('');
  const [prodOriginalPrice, setProdOriginalPrice] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodVariants, setProdVariants] = useState('Standard');
  const [prodImage, setProdImage] = useState('');
  const [prodIsNew, setProdIsNew] = useState(true);
  const [prodIsSpecialOffer, setProdIsSpecialOffer] = useState(false);
  const [prodInStock, setProdInStock] = useState(true);
  const [prodError, setProdError] = useState('');
  const [prodBusy, setProdBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Store Settings State
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [jazzCashNumber, setJazzCashNumber] = useState(settings.jazzCashNumber);
  const [jazzCashTitle, setJazzCashTitle] = useState(settings.jazzCashTitle);
  const [easyPaisaNumber, setEasyPaisaNumber] = useState(settings.easyPaisaNumber);
  const [easyPaisaTitle, setEasyPaisaTitle] = useState(settings.easyPaisaTitle);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    setWhatsappNumber(settings.whatsappNumber);
    setJazzCashNumber(settings.jazzCashNumber);
    setJazzCashTitle(settings.jazzCashTitle);
    setEasyPaisaNumber(settings.easyPaisaNumber);
    setEasyPaisaTitle(settings.easyPaisaTitle);
  }, [settings]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data: { mode?: 'setup' | 'login' }) => {
        if (active) {
          setAuthMode(data.mode === 'setup' ? 'setup' : 'login');
        }
      })
      .catch(() => {
        if (active) setAuthMode('login');
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchOrders = useCallback(async (authToken: string) => {
    setOrdersLoading(true);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as { orders?: CustomerOrder[] };
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchOrders(token);
    }
  }, [token, fetchOrders]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'setup') {
      if (passcode.trim().length < 6) {
        setAuthError('Passcode must be at least 6 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthBusy(true);
    try {
      const endpoint = authMode === 'setup' ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setProdTitle('');
    setProdCategory('bags');
    setProdPrice('');
    setProdOriginalPrice('');
    setProdDescription('');
    setProdVariants('Standard');
    setProdImage('');
    setProdIsNew(true);
    setProdIsSpecialOffer(false);
    setProdInStock(true);
    setProdError('');
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProdTitle(product.title);
    setProdCategory(product.category);
    setProdPrice(String(product.price));
    setProdOriginalPrice(product.originalPrice ? String(product.originalPrice) : '');
    setProdDescription(product.description);
    setProdVariants((product.variants || ['Standard']).join(', '));
    setProdImage(product.image || '');
    setProdIsNew(Boolean(product.isNew));
    setProdIsSpecialOffer(Boolean(product.isSpecialOffer));
    setProdInStock(product.inStock);
    setProdError('');
    setProductModalOpen(true);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setProdError('');
      const dataUrl = await processUploadedImage(file, 1000);
      setProdImage(dataUrl);
    } catch (err) {
      setProdError((err as Error).message);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setProdError('');
    setProdBusy(true);

    try {
      const payload = {
        title: prodTitle.trim(),
        category: prodCategory,
        price: Number(prodPrice),
        originalPrice: prodOriginalPrice.trim() ? Number(prodOriginalPrice) : undefined,
        description: prodDescription.trim(),
        variants: prodVariants
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean),
        image: prodImage.trim() || undefined,
        isNew: prodIsNew,
        isSpecialOffer: prodIsSpecialOffer,
        inStock: prodInStock,
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not save product.');
      }

      await onRefreshStore();
      setProductModalOpen(false);
    } catch (err) {
      setProdError((err as Error).message);
    } finally {
      setProdBusy(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    if (!token) return;
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ inStock: !product.inStock }),
    });
    if (res.ok) {
      await onRefreshStore();
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setConfirmDeleteId(null);
      await onRefreshStore();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSettingsError('');
    setSettingsSaved(false);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          whatsappNumber,
          jazzCashNumber,
          jazzCashTitle,
          easyPaisaNumber,
          easyPaisaTitle,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not update store settings.');
      }
      await onRefreshStore();
      setSettingsSaved(true);
      window.setTimeout(() => setSettingsSaved(false), 3000);
    } catch (err) {
      setSettingsError((err as Error).message);
    }
  };

  /* ---------------- AUTH GATE VIEW ---------------- */
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F9EFEA] flex flex-col">
        <header className="bg-white border-b border-[#EBD8D0] px-4 sm:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#26170E] hover:text-[#8C6239]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </button>
          <span className="font-serif-brand text-lg tracking-[0.14em] text-[#26170E] uppercase">
            EMAN COLLECTION
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-[#EBD8D0] shadow-sm p-8">
            <div className="w-12 h-12 rounded-full bg-[#F9EFEA] text-[#8C6239] flex items-center justify-center mx-auto mb-4">
              <Lock className="w-5 h-5" />
            </div>

            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6239] uppercase text-center mb-1">
              STORE OWNER ACCESS
            </p>
            <h1 className="font-serif-brand text-2xl font-semibold text-[#26170E] text-center mb-2">
              {authMode === 'setup' ? 'Claim Admin Passcode' : 'Admin Dashboard Login'}
            </h1>
            <p className="text-xs text-[#666666] text-center leading-relaxed mb-6">
              {authMode === 'setup'
                ? 'Create a store owner passcode (minimum 6 characters) to protect your products, orders, and payment settings.'
                : 'Enter your Eman Collection store passcode to manage products, verify Rs. 250 advance orders, and update JazzCash/EasyPaisa settings.'}
            </p>

            {authError && (
              <div className="bg-[#FDECEC] border border-[#E7B5B5] text-[#8B2635] px-3.5 py-2.5 text-xs mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                  {authMode === 'setup' ? 'New Admin Passcode' : 'Admin Passcode'}
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                />
              </div>

              {authMode === 'setup' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                    Confirm Passcode
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy || authMode === 'loading'}
                className="w-full py-3.5 bg-[#8C6239] hover:bg-[#9E734E] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.2em] uppercase transition-colors"
              >
                {authBusy
                  ? 'VERIFYING...'
                  : authMode === 'setup'
                    ? 'SET PASSCODE & ENTER'
                    : 'SIGN IN TO DASHBOARD'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Pending Payment Verification'
  ).length;
  const inStockCount = products.filter((p) => p.inStock).length;

  /* ---------------- AUTHENTICATED ADMIN DASHBOARD ---------------- */
  return (
    <div className="min-h-screen bg-[#F9EFEA] text-[#26170E] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#EBD8D0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#8C6239] hover:text-[#26170E] whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Storefront</span>
            </button>
            <span className="h-5 w-[1px] bg-[#EBD8D0]" aria-hidden="true" />
            <h1 className="font-serif-brand text-lg sm:text-xl font-semibold tracking-[0.1em] uppercase truncate">
              EMAN COLLECTION ADMIN
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#666666] hover:text-[#26170E] whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center gap-6 border-t border-[#F4ECE7] overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 text-xs font-semibold tracking-[0.16em] uppercase border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'border-[#8C6239] text-[#26170E]'
                : 'border-transparent text-[#666666] hover:text-[#26170E]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`py-3.5 text-xs font-semibold tracking-[0.16em] uppercase border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'products'
                ? 'border-[#8C6239] text-[#26170E]'
                : 'border-transparent text-[#666666] hover:text-[#26170E]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`py-3.5 text-xs font-semibold tracking-[0.16em] uppercase border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-[#8C6239] text-[#26170E]'
                : 'border-transparent text-[#666666] hover:text-[#26170E]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Store Settings</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Quick Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#EDE3DC] p-5">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C6239] uppercase">
              Total Orders
            </p>
            <p className="font-serif-brand text-2xl sm:text-3xl font-semibold mt-1 tabular-nums">
              {orders.length}
            </p>
          </div>
          <div className="bg-white border border-[#EDE3DC] p-5">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C6239] uppercase">
              Pending Verification
            </p>
            <p className="font-serif-brand text-2xl sm:text-3xl font-semibold mt-1 tabular-nums">
              {pendingOrdersCount}
            </p>
          </div>
          <div className="bg-white border border-[#EDE3DC] p-5">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C6239] uppercase">
              Active Catalog
            </p>
            <p className="font-serif-brand text-2xl sm:text-3xl font-semibold mt-1 tabular-nums">
              {inStockCount} / {products.length}
            </p>
          </div>
          <div className="bg-white border border-[#EDE3DC] p-5">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C6239] uppercase">
              Advance Fee
            </p>
            <p className="font-serif-brand text-2xl sm:text-3xl font-semibold mt-1 tabular-nums">
              Rs. 250
            </p>
          </div>
        </div>

        {/* TAB 1: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <section aria-label="Order Management" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-brand text-2xl font-medium tracking-[0.12em] uppercase">
                Incoming Customer Orders
              </h2>
              <button
                type="button"
                onClick={() => fetchOrders(token)}
                className="px-4 py-2 bg-white border border-[#DDD4CA] hover:border-[#8C6239] text-xs font-semibold tracking-wider uppercase"
              >
                Refresh
              </button>
            </div>

            {ordersLoading ? (
              <div className="bg-white border border-[#EDE3DC] p-12 text-center text-sm text-[#666666]">
                Loading orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-[#EDE3DC] p-12 text-center space-y-2">
                <ShoppingBag className="w-10 h-10 text-[#C8BFB6] mx-auto stroke-[1.3]" />
                <p className="font-serif-brand text-lg text-[#26170E]">No orders placed yet</p>
                <p className="text-xs text-[#666666]">
                  When customers submit orders with their Rs. 250 JazzCash or EasyPaisa payment proof, they will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article
                    key={order.id}
                    className="bg-white border border-[#EDE3DC] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
                  >
                    {/* Customer & Address */}
                    <div className="lg:col-span-4 space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-bold tracking-wider uppercase text-[#8C6239] tabular-nums">
                          {order.orderRef}
                        </span>
                        <span className="text-[11px] text-[#666666]">
                          {new Date(order.createdAt).toLocaleString('en-PK')}
                        </span>
                      </div>

                      <h3 className="font-serif-brand text-lg font-semibold text-[#26170E]">
                        {order.customerName}
                      </h3>
                      <p className="text-xs text-[#5C4A3F] tabular-nums">{order.phone}</p>
                      <p className="text-xs text-[#5C4A3F] leading-relaxed">
                        {order.address}, <strong>{order.city}</strong>
                      </p>

                      <a
                        href={buildWhatsAppUrl(
                          order.phone,
                          `Assalam-o-Alaikum ${order.customerName}, thank you for ordering from EMAN COLLECTION (${order.orderRef}). Current status: ${order.status}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#226638] hover:underline pt-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Message Customer on WhatsApp</span>
                      </a>
                    </div>

                    {/* Items & Totals */}
                    <div className="lg:col-span-4 space-y-2 border-t lg:border-t-0 lg:border-l border-[#F2EAE4] pt-4 lg:pt-0 lg:pl-6">
                      <p className="text-[11px] font-semibold tracking-wider uppercase text-[#8C6239]">
                        Ordered Items
                      </p>
                      <ul className="space-y-1 text-xs text-[#26170E]">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex justify-between gap-2">
                            <span className="truncate">
                              {item.title} ({item.variant}) &times;{item.quantity}
                            </span>
                            <span className="tabular-nums font-medium shrink-0">
                              Rs. {item.lineTotal.toLocaleString('en-PK')}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-[#F4ECE7] text-xs space-y-1 tabular-nums">
                        <div className="flex justify-between text-[#666666]">
                          <span>Advance Delivery ({order.paymentMethod})</span>
                          <span className="font-semibold text-[#8C6239]">Rs. {order.deliveryFee}</span>
                        </div>
                        <div className="flex justify-between font-bold text-[#26170E]">
                          <span>COD Balance on Delivery</span>
                          <span>Rs. {order.codRemaining.toLocaleString('en-PK')}</span>
                        </div>
                      </div>
                    </div>

                    {/* Payment Proof & Status */}
                    <div className="lg:col-span-4 space-y-3 border-t lg:border-t-0 lg:border-l border-[#F2EAE4] pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold tracking-wider uppercase text-[#8C6239] mb-1.5">
                          Rs. 250 Advance Payment Proof
                        </p>
                        <p className="text-xs text-[#26170E] mb-2">
                          <span className="text-[#666666]">Method:</span> {order.paymentMethod} &middot;{' '}
                          <span className="text-[#666666]">TID:</span>{' '}
                          <strong className="tabular-nums">{order.transactionId}</strong>
                        </p>

                        {order.paymentScreenshot ? (
                          <button
                            type="button"
                            onClick={() => setScreenshotModal(order.paymentScreenshot || null)}
                            className="inline-flex items-center gap-2 px-3 py-2 bg-[#F9EFEA] border border-[#E0CEC5] hover:border-[#8C6239] text-xs font-medium text-[#26170E]"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#8C6239]" />
                            <span>View Uploaded Screenshot</span>
                          </button>
                        ) : (
                          <p className="text-[11px] text-[#666666] italic">
                            No screenshot attached (Transaction ID provided)
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold tracking-wider uppercase text-[#666666] mb-1">
                          Order Status
                        </label>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`w-full px-3 py-2 text-xs font-semibold border focus:outline-none ${STATUS_COLORS[order.status]}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#26170E]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <section aria-label="Product Management" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif-brand text-2xl font-medium tracking-[0.12em] uppercase">
                Product Catalog
              </h2>
              <button
                type="button"
                onClick={openAddProduct}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#8C6239] hover:bg-[#9E734E] text-white text-xs font-semibold tracking-[0.16em] uppercase transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>

            <div className="bg-white border border-[#EDE3DC] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EBD8D0] bg-[#F9EFEA] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8C6239]">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price (PKR)</th>
                    <th className="py-3.5 px-4">Badges</th>
                    <th className="py-3.5 px-4">Stock</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EAE4] text-xs">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FCF8F5]">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-[#F5ECE7] shrink-0 overflow-hidden">
                            <ProductVisual
                              image={product.image}
                              artwork={product.artwork}
                              alt={product.title}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-serif-brand text-sm font-semibold text-[#26170E] truncate max-w-[240px]">
                              {product.title}
                            </p>
                            <p className="text-[11px] text-[#666666] truncate max-w-[240px]">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[#5C4A3F]">
                        {product.categoryLabel}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                        <span className="font-bold text-[#26170E]">
                          Rs. {product.price.toLocaleString('en-PK')}
                        </span>
                        {product.originalPrice && (
                          <span className="block text-[11px] text-[#888888] line-through">
                            Rs. {product.originalPrice.toLocaleString('en-PK')}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[11px]">
                        <span className="text-[#5C4A3F]">
                          {[
                            product.isSpecialOffer ? 'Special Offer' : '',
                            product.isNew ? 'New Arrival' : '',
                            product.discountPercent ? `-${product.discountPercent}%` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Standard'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStock(product)}
                          className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                            product.inStock
                              ? 'bg-[#E9F4EC] text-[#226638] border-[#B4DCB9]'
                              : 'bg-[#FDECEC] text-[#8B2635] border-[#E7B5B5]'
                          }`}
                        >
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProduct(product)}
                            aria-label={`Edit ${product.title}`}
                            className="p-2 border border-[#DDD4CA] hover:border-[#8C6239] text-[#26170E]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          {confirmDeleteId === product.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="px-2.5 py-1.5 bg-[#8B2635] text-white text-[10px] font-semibold uppercase"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 border border-[#DDD4CA] text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Delete ${product.title}`}
                              className="p-2 border border-[#DDD4CA] hover:border-[#8B2635] hover:text-[#8B2635] text-[#666666]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: STORE SETTINGS */}
        {activeTab === 'settings' && (
          <section aria-label="Store Settings" className="max-w-2xl space-y-4">
            <h2 className="font-serif-brand text-2xl font-medium tracking-[0.12em] uppercase">
              Payment &amp; WhatsApp Settings
            </h2>
            <p className="text-xs text-[#5C4A3F]">
              Updates saved here appear immediately on the storefront WhatsApp chat buttons and the JazzCash / EasyPaisa checkout screen.
            </p>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#EDE3DC] p-6 space-y-5"
            >
              {settingsError && (
                <div className="bg-[#FDECEC] border border-[#E7B5B5] text-[#8B2635] px-3.5 py-2.5 text-xs">
                  {settingsError}
                </div>
              )}
              {settingsSaved && (
                <div className="bg-[#E9F4EC] border border-[#B4DCB9] text-[#226638] px-3.5 py-2.5 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Store settings saved and live on the storefront.</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                  Store WhatsApp Number (Pakistan)
                </label>
                <input
                  type="text"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="923001234567 or 03001234567"
                  className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239] tabular-nums"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                    JazzCash Account Number
                  </label>
                  <input
                    type="text"
                    required
                    value={jazzCashNumber}
                    onChange={(e) => setJazzCashNumber(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                    JazzCash Account Title
                  </label>
                  <input
                    type="text"
                    required
                    value={jazzCashTitle}
                    onChange={(e) => setJazzCashTitle(e.target.value)}
                    placeholder="Eman Collection"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                    EasyPaisa Account Number
                  </label>
                  <input
                    type="text"
                    required
                    value={easyPaisaNumber}
                    onChange={(e) => setEasyPaisaNumber(e.target.value)}
                    placeholder="0345-1234567"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
                    EasyPaisa Account Title
                  </label>
                  <input
                    type="text"
                    required
                    value={easyPaisaTitle}
                    onChange={(e) => setEasyPaisaTitle(e.target.value)}
                    placeholder="Eman Collection"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-7 py-3.5 bg-[#8C6239] hover:bg-[#9E734E] text-white text-xs font-semibold tracking-[0.18em] uppercase transition-colors"
              >
                SAVE STORE SETTINGS
              </button>
            </form>
          </section>
        )}
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#26170E]/55 backdrop-blur-[1px]"
            onClick={() => setProductModalOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingProduct ? 'Edit Product' : 'Add New Product'}
            className="relative z-10 w-full max-w-xl bg-white border border-[#EBD8D0] shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 bg-[#F9EFEA] border-b border-[#EBD8D0] flex items-center justify-between">
              <h3 className="font-serif-brand text-lg font-semibold uppercase tracking-[0.12em]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {prodError && (
                <div className="bg-[#FDECEC] border border-[#E7B5B5] text-[#8B2635] px-3.5 py-2.5 text-xs">
                  {prodError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  placeholder="e.g., Pearl Bridal Choker Set"
                  className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-sm focus:outline-none focus:border-[#8C6239]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as Exclude<CategorySlug, 'all'>)
                    }
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs focus:outline-none focus:border-[#8C6239]"
                  >
                    {ADMIN_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                    Selling Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="4500"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-sm focus:outline-none focus:border-[#8C6239] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                    Original Price (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={prodOriginalPrice}
                    onChange={(e) => setProdOriginalPrice(e.target.value)}
                    placeholder="5500"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-sm focus:outline-none focus:border-[#8C6239] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Product Image
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F9EFEA] border border-dashed border-[#8C6239] text-xs font-medium cursor-pointer hover:bg-[#F3E5DE]">
                    <Upload className="w-4 h-4 text-[#8C6239]" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleProductImageUpload}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="Or paste /src/assets/images/... path"
                    className="flex-1 w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs focus:outline-none focus:border-[#8C6239]"
                  />
                </div>
                {prodImage && (
                  <div className="mt-2 w-24 h-24 bg-[#F5ECE7] border border-[#EBD8D0] overflow-hidden">
                    <img
                      src={prodImage}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Variants / Sizes (comma-separated)
                </label>
                <input
                  type="text"
                  value={prodVariants}
                  onChange={(e) => setProdVariants(e.target.value)}
                  placeholder="Standard, Black, Ivory"
                  className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs focus:outline-none focus:border-[#8C6239]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  placeholder="Material, dimensions, and styling notes..."
                  className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs focus:outline-none focus:border-[#8C6239]"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodIsSpecialOffer}
                    onChange={(e) => setProdIsSpecialOffer(e.target.checked)}
                    className="accent-[#8C6239]"
                  />
                  <span>Special Offer</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodIsNew}
                    onChange={(e) => setProdIsNew(e.target.checked)}
                    className="accent-[#8C6239]"
                  />
                  <span>New Arrival Badge</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prodInStock}
                    onChange={(e) => setProdInStock(e.target.checked)}
                    className="accent-[#8C6239]"
                  />
                  <span>In Stock</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#F2EAE4]">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-5 py-2.5 border border-[#DDD4CA] text-xs font-semibold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={prodBusy}
                  className="px-6 py-2.5 bg-[#8C6239] hover:bg-[#9E734E] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.16em] uppercase"
                >
                  {prodBusy ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT SCREENSHOT LIGHTBOX */}
      {screenshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#26170E]/75 backdrop-blur-[1px]"
            onClick={() => setScreenshotModal(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-xl w-full bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#EBD8D0]">
              <h3 className="font-serif-brand text-sm font-semibold uppercase tracking-wider">
                Customer Rs. 250 Payment Screenshot
              </h3>
              <button
                type="button"
                onClick={() => setScreenshotModal(null)}
                aria-label="Close screenshot preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={screenshotModal}
              alt="Customer Rs. 250 advance payment proof"
              className="w-full max-h-[75vh] object-contain bg-[#F9EFEA]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
