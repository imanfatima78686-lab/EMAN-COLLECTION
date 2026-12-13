import React, { useState, useEffect } from 'react';
import { X, Search, Heart, MessageCircle, ShoppingBag, Truck, ShieldCheck } from 'lucide-react';
import { BLOG_ARTICLES, buildWhatsAppUrl } from '../data/catalog';
import type { Product, StoreSettings } from '../types/store';
import { ProductVisual } from './ProductArtwork';

/* ---------------- SEARCH MODAL ---------------- */
interface SearchModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  products,
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.title.toLowerCase().includes(trimmed) ||
          p.categoryLabel.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed)
      )
    : products.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-[#26170E]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search EMAN COLLECTION"
        className="relative z-10 w-full max-w-2xl bg-[#F9EFEA] shadow-2xl border border-[#EBD8D0] overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-4 bg-white border-b border-[#EFEAE4]">
          <Search className="w-5 h-5 text-[#8C6239] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bags, kundan jewellery, watches, cosmetics, ladies dress..."
            className="flex-1 text-sm text-[#26170E] placeholder-[#999999] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 text-[#666666] hover:text-[#26170E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8C6239] uppercase mb-3">
            {trimmed ? `${matches.length} Matching Products` : 'Popular Searches'}
          </p>

          {matches.length === 0 ? (
            <p className="text-sm text-[#666666] py-8 text-center">
              No items found matching &ldquo;{query}&rdquo;. Try searching &ldquo;Kundan&rdquo;, &ldquo;Bag&rdquo;, or &ldquo;Watch&rdquo;.
            </p>
          ) : (
            <div className="divide-y divide-[#EBD8D0]">
              {matches.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProduct(item);
                      onClose();
                    }}
                    className="w-14 h-14 bg-[#F5ECE7] shrink-0 overflow-hidden"
                  >
                    <ProductVisual
                      image={item.image}
                      artwork={item.artwork}
                      alt={item.title}
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] tracking-[0.16em] text-[#8C6239] uppercase">
                      {item.categoryLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(item);
                        onClose();
                      }}
                      className="block font-serif-brand text-sm font-medium text-[#26170E] hover:text-[#8C6239] truncate text-left"
                    >
                      {item.title}
                    </button>
                    <span className="text-xs font-bold text-[#26170E] tabular-nums">
                      Rs. {item.price.toLocaleString('en-PK')}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!item.inStock}
                    onClick={() => onAddToCart(item)}
                    className="px-3.5 py-2 bg-[#8C6239] hover:bg-[#9E734E] disabled:opacity-50 text-white text-[10px] font-semibold tracking-[0.14em] uppercase shrink-0 transition-colors"
                  >
                    {item.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- WISHLIST DRAWER ---------------- */
interface WishlistDrawerProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  wishlistIds: string[];
  onRemoveWishlist: (id: string) => void;
  onMoveToCart: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  products,
  onClose,
  wishlistIds,
  onRemoveWishlist,
  onMoveToCart,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#26170E]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Saved wishlist items"
        className="relative z-10 w-full max-w-md h-full bg-[#F9EFEA] shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-5 bg-white border-b border-[#EBD8D0]">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#8C6239]" />
            <h2 className="font-serif-brand text-lg tracking-[0.12em] uppercase text-[#26170E]">
              WISHLIST ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="p-2 -mr-2 text-[#26170E] hover:text-[#8C6239]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <Heart className="w-12 h-12 text-[#C8BFB6] mb-4 stroke-[1.3]" />
              <p className="font-serif-brand text-xl text-[#26170E] mb-2">
                Your wishlist is empty
              </p>
              <p className="text-sm text-[#666666] max-w-xs">
                Tap the heart icon on any item to save your favourites for later.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-[#EDE3DC] p-3.5 flex gap-4 items-center"
                >
                  <div className="w-20 h-20 bg-[#F5ECE7] shrink-0 overflow-hidden">
                    <ProductVisual
                      image={product.image}
                      artwork={product.artwork}
                      alt={product.title}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] tracking-[0.15em] text-[#8C6239] uppercase">
                      {product.categoryLabel}
                    </span>
                    <h3 className="font-serif-brand text-sm font-medium text-[#26170E] truncate">
                      {product.title}
                    </h3>
                    <p className="text-xs font-bold text-[#26170E] mt-1 tabular-nums">
                      Rs. {product.price.toLocaleString('en-PK')}
                    </p>
                    <div className="flex items-center gap-3 mt-2.5">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => onMoveToCart(product)}
                        className="px-3 py-1.5 bg-[#8C6239] hover:bg-[#9E734E] disabled:opacity-50 text-white text-[10px] font-semibold tracking-[0.14em] uppercase"
                      >
                        {product.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(product.id)}
                        className="text-[11px] text-[#666666] hover:text-[#B54B5C]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

/* ---------------- QUICK VIEW MODAL ---------------- */
interface QuickViewModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  settings,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [selectedVariant, setSelectedVariant] = useState('');

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    } else {
      setSelectedVariant('Standard');
    }
  }, [product]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && product) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const waOrderMessage = `Assalam-o-Alaikum EMAN COLLECTION! I would like to order "${product.title}" (${selectedVariant}) priced at Rs. ${product.price.toLocaleString('en-PK')}. I understand Rs. 250 advance delivery charges apply.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#26170E]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        className="relative z-10 w-full max-w-3xl bg-white shadow-2xl border border-[#EBD8D0] grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 text-[#26170E] hover:text-[#8C6239] flex items-center justify-center shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-square bg-[#F5ECE7] relative">
          <ProductVisual
            image={product.image}
            artwork={product.artwork}
            alt={product.title}
          />
          {product.discountPercent && (
            <span className="absolute top-4 left-4 bg-[#8C6239] text-white text-xs font-semibold px-3 py-1 tabular-nums">
              -{product.discountPercent}%
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between bg-[#F9EFEA]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6239] uppercase mb-2">
              {product.categoryLabel}
            </p>
            <h2 className="font-serif-brand text-2xl font-semibold text-[#26170E] mb-3">
              {product.title}
            </h2>

            <div className="flex items-baseline gap-3 mb-4 tabular-nums">
              <span className="text-xl font-bold text-[#26170E]">
                Rs. {product.price.toLocaleString('en-PK')}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#888888] line-through">
                  Rs. {product.originalPrice.toLocaleString('en-PK')}
                </span>
              )}
            </div>

            <p className="text-sm text-[#5C4A3F] leading-relaxed mb-5">
              {product.description}
            </p>

            {product.variants && product.variants.length > 0 && (
              <div className="mb-5">
                <span className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#26170E] mb-2">
                  Select Option
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3 py-1.5 text-xs border transition-colors ${
                        selectedVariant === variant
                          ? 'bg-[#26170E] text-white border-[#26170E]'
                          : 'bg-white text-[#26170E] border-[#DDD4CA] hover:border-[#8C6239]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white border border-[#EBD8D0] p-3 text-xs text-[#5C4A3F] space-y-1.5 mb-6">
              <div className="flex items-center gap-2 text-[#26170E] font-medium">
                <Truck className="w-4 h-4 text-[#8C6239] shrink-0" />
                <span>Nationwide Delivery Across Pakistan</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#8C6239] shrink-0" />
                <span>Rs. 250 advance delivery charges apply (JazzCash / EasyPaisa).</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => {
                  onAddToCart(product, selectedVariant || 'Standard');
                  onClose();
                }}
                className="flex-1 py-3.5 bg-[#8C6239] hover:bg-[#9E734E] disabled:opacity-50 text-white text-xs font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.inStock ? 'ADD TO CART' : 'OUT OF STOCK'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-12 border border-[#DDD4CA] bg-white hover:border-[#8C6239] flex items-center justify-center"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? 'fill-[#B54B5C] text-[#B54B5C]' : 'text-[#26170E]'
                  }`}
                />
              </button>
            </div>

            <a
              href={buildWhatsAppUrl(settings.whatsappNumber, waOrderMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-[#26170E] hover:bg-[#3A2518] text-white text-xs font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>ORDER ON WHATSAPP</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- WHATSAPP ORDER MODAL ---------------- */
interface WhatsAppModalProps {
  isOpen: boolean;
  settings: StoreSettings;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  settings,
  onClose,
}) => {
  const [productQuery, setProductQuery] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const message = `Assalam-o-Alaikum EMAN COLLECTION! I'd like to inquire/order${
    productQuery ? `: ${productQuery}` : ''
  }${city ? ` (Delivery City: ${city}, Pakistan)` : ''}. I understand Rs. 250 advance delivery charges apply to confirm my order.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#26170E]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order on WhatsApp"
        className="relative z-10 w-full max-w-md bg-[#F9EFEA] border border-[#EBD8D0] shadow-2xl overflow-hidden"
      >
        <div className="bg-[#26170E] px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
            <h2 className="font-serif-brand text-lg tracking-[0.14em] uppercase">
              ORDER ON WHATSAPP
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp modal"
            className="text-white/75 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-[#5C4A3F] leading-relaxed">
            Send us a photo or the product name and we will confirm availability and delivery right away. Note: <strong>Rs. 250 advance delivery charges</strong> apply via JazzCash or EasyPaisa.
          </p>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
              Product Name or Inquiry
            </label>
            <input
              type="text"
              value={productQuery}
              onChange={(e) => setProductQuery(e.target.value)}
              placeholder="e.g., Cognac Tan Heritage Tote or Kundan Necklace Set"
              className="w-full bg-white border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1.5">
              Your City in Pakistan
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Karachi, Lahore, Islamabad..."
              className="w-full bg-white border border-[#DDD4CA] px-3.5 py-2.5 text-sm text-[#26170E] focus:outline-none focus:border-[#8C6239]"
            />
          </div>

          <a
            href={buildWhatsAppUrl(settings.whatsappNumber, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 bg-[#8C6239] hover:bg-[#9E734E] text-white text-xs font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>OPEN WHATSAPP CHAT</span>
          </a>
        </div>
      </div>
    </div>
  );
};

/* ---------------- BLOG / ABOUT MODAL ---------------- */
interface EditorialModalProps {
  tab: 'blog' | 'about' | null;
  onClose: () => void;
}

export const EditorialModal: React.FC<EditorialModalProps> = ({ tab, onClose }) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && tab) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [tab, onClose]);

  if (!tab) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#26170E]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tab === 'blog' ? 'EMAN COLLECTION Journal' : 'About EMAN COLLECTION'}
        className="relative z-10 w-full max-w-2xl bg-[#F9EFEA] border border-[#EBD8D0] shadow-2xl max-h-[85vh] overflow-y-auto"
      >
        <div className="bg-white px-6 py-5 border-b border-[#EBD8D0] flex items-center justify-between">
          <div>
            <p className="text-[10px] tracking-[0.2em] text-[#8C6239] uppercase font-semibold">
              EMAN COLLECTION
            </p>
            <h2 className="font-serif-brand text-xl tracking-[0.1em] uppercase text-[#26170E]">
              {tab === 'blog' ? 'STYLE JOURNAL & BLOG' : 'ABOUT US'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#26170E] hover:text-[#8C6239]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {tab === 'blog' ? (
            <div className="space-y-6">
              {BLOG_ARTICLES.map((article) => (
                <article
                  key={article.id}
                  className="bg-white border border-[#EDE3DC] p-5 space-y-2"
                >
                  <div className="flex items-center gap-2 text-[11px] text-[#8C6239] uppercase tracking-wider font-medium">
                    <span>{article.category}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="text-[#666666]">{article.date}</span>
                  </div>
                  <h3 className="font-serif-brand text-lg font-semibold text-[#26170E]">
                    {article.title}
                  </h3>
                  <p className="text-sm text-[#5C4A3F] leading-relaxed">
                    {article.content}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="space-y-4 text-sm text-[#5C4A3F] leading-relaxed">
              <p className="font-serif-brand text-2xl text-[#26170E]">
                Beauty &bull; Fashion &bull; Lifestyle
              </p>
              <p>
                <strong>Eman Collection</strong> is a curated Pakistani online fashion and lifestyle boutique offering handbags, skincare &amp; cosmetics, artisanal artificial jewellery, minimalist watches, and ladies dresses.
              </p>
              <p>
                Every order is hand-inspected before dispatch and delivered nationwide across Pakistan.
              </p>
              <div className="bg-white border border-[#EBD8D0] p-4 text-xs text-[#26170E] space-y-1">
                <p className="font-semibold uppercase tracking-wider text-[#8C6239]">
                  Advance Delivery &amp; COD Policy
                </p>
                <p>
                  Rs. 250 advance delivery charges apply via JazzCash or EasyPaisa before order confirmation, with the remaining product balance payable as Cash on Delivery (COD).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
