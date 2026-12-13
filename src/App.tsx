import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  CATEGORY_CIRCLES,
} from './data/catalog';
import type {
  CategorySlug,
  Product,
  StorePublicState,
  StoreSettings,
} from './types/store';
import { Header } from './components/Header';
import { SidebarDrawer } from './components/SidebarDrawer';
import { HeroCarousel } from './components/HeroCarousel';
import { ProductCard } from './components/ProductCard';
import { ProductVisual } from './components/ProductArtwork';
import { CartDrawer, CartItem } from './components/CartDrawer';
import {
  EditorialModal,
  QuickViewModal,
  SearchModal,
  WhatsAppModal,
  WishlistDrawer,
} from './components/Overlays';
import { AdminDashboard } from './components/AdminDashboard';

const CART_STORAGE_KEY = 'eman_collection_cart_v1';
const WISHLIST_STORAGE_KEY = 'eman_collection_wishlist_v1';

const FALLBACK_SETTINGS: StoreSettings = {
  whatsappNumber: '923001234567',
  jazzCashNumber: '0300-1234567',
  jazzCashTitle: 'Eman Collection',
  easyPaisaNumber: '0345-1234567',
  easyPaisaTitle: 'Eman Collection',
};

const CATEGORY_TABS: { slug: CategorySlug; label: string }[] = [
  { slug: 'all', label: 'All Products' },
  { slug: 'bags', label: 'Bags' },
  { slug: 'cosmetics', label: 'Cosmetics' },
  { slug: 'artificial-jewellery', label: 'Artificial Jewellery' },
  { slug: 'watches', label: 'Watches' },
  { slug: 'ladies-dress', label: 'Ladies Dress' },
];

export default function App() {
  const [routePath, setRoutePath] = useState<string>(() => window.location.pathname);

  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(FALLBACK_SETTINGS);
  const [storeLoading, setStoreLoading] = useState<boolean>(true);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [editorialTab, setEditorialTab] = useState<'blog' | 'about' | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [activeCategory, setActiveCategory] = useState<CategorySlug>('artificial-jewellery');
  const [showAllTabs, setShowAllTabs] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const fetchStoreState = useCallback(async () => {
    try {
      const res = await fetch('/api/store');
      if (!res.ok) return;
      const data = (await res.json()) as StorePublicState;
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // keep existing state on transient error
    } finally {
      setStoreLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStoreState();
  }, [fetchStoreState]);

  useEffect(() => {
    const onPopState = () => {
      setRoutePath(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (targetPath: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setRoutePath(targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = (product: Product, chosenVariant?: string) => {
    if (!product.inStock) return;
    const variant =
      chosenVariant ||
      (product.variants && product.variants.length > 0 ? product.variants[0] : 'Standard');

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [...prev, { product, variant, quantity: 1 }];
    });

    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  const handleUpdateCartQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variant === variant) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const scrollToCatalog = (category: CategorySlug) => {
    setActiveCategory(category);
    if (category === 'all') {
      setShowAllTabs(true);
    }
    window.setTimeout(() => {
      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const scrollToSectionId = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleGoHome = () => {
    if (routePath.startsWith('/admin')) {
      navigateTo('/');
    }
    setActiveCategory('artificial-jewellery');
    setShowAllTabs(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render Admin Dashboard when on /admin route
  if (routePath.startsWith('/admin')) {
    return (
      <AdminDashboard
        products={products}
        settings={settings}
        onBackToStore={() => navigateTo('/')}
        onRefreshStore={fetchStoreState}
      />
    );
  }

  const specialOffers = products.filter((p) => p.isSpecialOffer).slice(0, 4);

  const displayedCategoryProducts =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.category === activeCategory);

  const activeCategoryTitle =
    CATEGORY_TABS.find((t) => t.slug === activeCategory)?.label.toUpperCase() ||
    'ALL PRODUCTS';

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const directWhatsAppHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum EMAN COLLECTION! I would like to inquire about placing an order.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F9EFEA] text-[#26170E]">
      {/* Header & Top Announcement Bar */}
      <Header
        onOpenMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onGoHome={handleGoHome}
        onGoAdmin={() => navigateTo('/admin')}
        wishlistCount={wishlistIds.length}
        cartCount={totalCartCount}
      />

      {/* Slide-Out Sidebar Navigation */}
      <SidebarDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigateHome={handleGoHome}
        onSelectCategory={scrollToCatalog}
        onScrollToSection={scrollToSectionId}
        onOpenInfoModal={(tab) => setEditorialTab(tab)}
        onGoAdmin={() => navigateTo('/admin')}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Banner Carousel */}
        <HeroCarousel onSelectCategory={scrollToCatalog} />

        {/* Shop by Category Section */}
        <section
          id="shop-by-category"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-14 sm:py-16"
        >
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="font-serif-brand text-2xl sm:text-3xl font-medium tracking-[0.22em] text-[#26170E] uppercase">
              SHOP BY CATEGORY
            </h2>
            <div className="w-12 h-[2px] bg-[#8C6239] mx-auto mt-3" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 justify-items-center">
            {CATEGORY_CIRCLES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => scrollToCatalog(cat.id)}
                  className="group flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-lg p-1"
                >
                  <div
                    className={`w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48 rounded-full overflow-hidden border-4 transition-all duration-300 shadow-[0_8px_22px_rgba(38,23,14,0.08)] group-hover:shadow-[0_12px_28px_rgba(140,98,57,0.22)] group-hover:-translate-y-1 bg-white ${
                      isSelected ? 'border-[#8C6239]' : 'border-white'
                    }`}
                  >
                    <ProductVisual
                      image={cat.image}
                      artwork={cat.artwork}
                      alt={cat.alt}
                    />
                  </div>
                  <span
                    className={`mt-4 font-serif-brand text-base sm:text-lg tracking-wide transition-colors ${
                      isSelected
                        ? 'text-[#8C6239] font-semibold'
                        : 'text-[#26170E] group-hover:text-[#8C6239]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Special Offers Section */}
        <section
          id="special-offers"
          className="border-t border-[#EBD8D0] bg-[#F9EFEA] py-14 sm:py-16"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
            <div className="text-center mb-10 sm:mb-12">
              <h2 className="font-serif-brand text-2xl sm:text-3xl font-medium tracking-[0.22em] text-[#26170E] uppercase">
                SPECIAL OFFERS
              </h2>
              <div className="w-12 h-[2px] bg-[#8C6239] mx-auto mt-3" aria-hidden="true" />
            </div>

            {storeLoading && specialOffers.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="bg-white border border-[#EDE3DC] h-96 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {specialOffers.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    justAdded={justAddedId === product.id}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={(p) => handleAddToCart(p)}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Dedicated Category Grid (Default: ARTIFICIAL JEWELLERY with VIEW ALL link) */}
        <section
          id="category-showcase"
          ref={catalogSectionRef}
          className="border-t border-[#EBD8D0] bg-[#F9EFEA] py-14 sm:py-16 scroll-mt-24"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6 sm:mb-8">
              <h2 className="font-serif-brand text-xl sm:text-3xl font-medium tracking-[0.22em] text-[#26170E] uppercase">
                {activeCategoryTitle}
              </h2>

              <button
                type="button"
                onClick={() => {
                  if (activeCategory === 'all') {
                    setShowAllTabs((prev) => !prev);
                  } else {
                    setActiveCategory('all');
                    setShowAllTabs(true);
                  }
                }}
                className="text-xs font-semibold tracking-[0.18em] text-[#8C6239] hover:text-[#26170E] uppercase border-b border-[#8C6239]/40 hover:border-[#26170E] pb-0.5 transition-colors whitespace-nowrap"
              >
                {activeCategory === 'all' ? 'FILTER COLLECTIONS' : 'VIEW ALL'}
              </button>
            </div>

            {(showAllTabs || activeCategory !== 'artificial-jewellery') && (
              <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#EBD8D0]">
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.slug;
                  return (
                    <button
                      key={tab.slug}
                      type="button"
                      onClick={() => setActiveCategory(tab.slug)}
                      className={`px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors border ${
                        isActive
                          ? 'bg-[#8C6239] text-white border-[#8C6239]'
                          : 'bg-white text-[#26170E] border-[#E4DDD4] hover:border-[#8C6239]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

            {displayedCategoryProducts.length === 0 ? (
              <div className="bg-white border border-[#EDE3DC] p-12 text-center text-sm text-[#666666]">
                No products available in this category yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayedCategoryProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    justAdded={justAddedId === product.id}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={(p) => handleAddToCart(p)}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Full-Width Dark Espresso Brown WhatsApp Order Banner (#26170E) */}
        <section
          aria-label="Order on WhatsApp"
          className="w-full bg-[#26170E] text-white py-16 sm:py-20 px-4 sm:px-8 text-center"
        >
          <div className="max-w-2xl mx-auto">
            <h2 className="font-serif-brand text-2xl sm:text-4xl font-medium tracking-[0.2em] text-[#D7B26D] uppercase mb-4">
              ORDER ON WHATSAPP
            </h2>
            <p className="text-sm sm:text-base text-[#EAE3DC] leading-relaxed mb-8">
              Send us a photo or the product name and we will confirm availability and delivery right away.
            </p>
            <a
              href={directWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center bg-[#8C6239] hover:bg-[#9E734E] text-white text-xs font-semibold tracking-[0.2em] uppercase px-9 py-4 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B26D] whitespace-nowrap"
            >
              CHAT WITH US
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#EBD8D0] text-[#26170E]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex flex-col leading-none mb-3">
              <span className="font-serif-brand text-xl font-semibold tracking-[0.14em] uppercase">
                EMAN COLLECTION
              </span>
              <span className="font-serif-brand italic text-xs text-[#666666] mt-1.5">
                Beauty &bull; Fashion &bull; Lifestyle
              </span>
            </div>
            <p className="text-xs text-[#666666] leading-relaxed max-w-sm">
              Curated luxury ladies bags, cosmetics, artificial jewellery, watches, and ladies dresses with nationwide delivery across Pakistan.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-[#8C6239] uppercase mb-3">
              CATEGORIES
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-[#5C4A3F]">
              {CATEGORY_TABS.slice(1).map((cat) => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() => scrollToCatalog(cat.slug)}
                    className="hover:text-[#8C6239] transition-colors text-left"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-[#8C6239] uppercase mb-3">
              PAKISTAN DELIVERY &amp; ADVANCE POLICY
            </h3>
            <p className="text-xs text-[#5C4A3F] leading-relaxed mb-3">
              Nationwide delivery available across Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan &amp; all cities in Pakistan.
            </p>
            <p className="text-xs font-semibold text-[#26170E]">
              Rs. 250 advance delivery charges apply via JazzCash or EasyPaisa to confirm your order.
            </p>
          </div>
        </div>

        <div className="border-t border-[#EBD8D0] py-4 px-4 text-center text-[11px] text-[#666666] flex flex-col sm:flex-row items-center justify-center gap-3">
          <span>
            &copy; {new Date().getFullYear()} EMAN COLLECTION. All rights reserved. Nationwide Delivery Across Pakistan.
          </span>
          <button
            type="button"
            onClick={() => navigateTo('/admin')}
            className="text-[#8C6239] hover:underline font-medium"
          >
            Store Admin
          </button>
        </div>
      </footer>

      {/* Floating Green WhatsApp Button with "Get in touch now" tooltip */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
        <div className="bg-white text-[#26170E] text-xs font-medium px-3.5 py-2 rounded-lg shadow-[0_6px_20px_rgba(0,0,0,0.12)] border border-[#EBD8D0] relative">
          <span>Get in touch now</span>
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-5 w-3 h-3 bg-white border-r border-b border-[#EBD8D0] rotate-45"
          />
        </div>
        <a
          href={directWhatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Get in touch on WhatsApp"
          className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1FB857] text-white shadow-[0_6px_20px_rgba(37,211,102,0.4)] flex items-center justify-center transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26170E] focus-visible:ring-offset-2"
        >
          <MessageCircle className="w-7 h-7 fill-white text-white" />
        </a>
      </div>

      {/* Interactive Drawers & Modals */}
      <SearchModal
        isOpen={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setQuickViewProduct(p)}
        onAddToCart={(p) => handleAddToCart(p)}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        products={products}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlistIds}
        onRemoveWishlist={handleToggleWishlist}
        onMoveToCart={(p) => {
          handleAddToCart(p);
          setWishlistOpen(false);
          setCartOpen(true);
        }}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        settings={settings}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      <QuickViewModal
        product={quickViewProduct}
        settings={settings}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p, variant) => handleAddToCart(p, variant)}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      <WhatsAppModal
        isOpen={whatsappOpen}
        settings={settings}
        onClose={() => setWhatsappOpen(false)}
      />

      <EditorialModal
        tab={editorialTab}
        onClose={() => setEditorialTab(null)}
      />
    </div>
  );
}
