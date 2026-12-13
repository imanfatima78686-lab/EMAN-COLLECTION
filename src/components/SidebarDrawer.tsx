import React, { useEffect } from 'react';
import { X, Lock } from 'lucide-react';
import { CategorySlug } from '../data/catalog';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateHome: () => void;
  onSelectCategory: (category: CategorySlug) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenInfoModal: (tab: 'blog' | 'about') => void;
  onGoAdmin: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateHome,
  onSelectCategory,
  onScrollToSection,
  onOpenInfoModal,
  onGoAdmin,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categoryLinks: { label: string; slug: CategorySlug }[] = [
    { label: 'ALL PRODUCTS', slug: 'all' },
    { label: 'BAGS', slug: 'bags' },
    { label: 'COSMETICS', slug: 'cosmetics' },
    { label: 'ARTIFICIAL JEWELLERY', slug: 'artificial-jewellery' },
    { label: 'WATCHES', slug: 'watches' },
    { label: 'LADIES DRESS', slug: 'ladies-dress' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-[#26170E]/45 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Store navigation menu"
        className="relative w-[300px] sm:w-[340px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col overflow-y-auto z-10"
      >
        <div className="flex items-center justify-between px-6 py-5 bg-[#F9EFEA] border-b border-[#EBD8D0]">
          <span className="font-serif-brand text-xl tracking-[0.18em] text-[#26170E]">
            MENU
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-2 -mr-2 text-[#26170E] hover:text-[#8C6239] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 divide-y divide-[#F4ECE7]">
          <button
            type="button"
            onClick={() => {
              onNavigateHome();
              onClose();
            }}
            className="w-full text-left px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#26170E] hover:bg-[#F9EFEA] hover:text-[#8C6239] transition-colors"
          >
            HOME
          </button>

          <div className="px-6 py-2.5 bg-[#F9EFEA] text-[11px] font-semibold tracking-[0.18em] text-[#8C6239] uppercase">
            SHOP BY CATEGORY
          </div>

          {categoryLinks.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => {
                onSelectCategory(item.slug);
                onClose();
              }}
              className="w-full text-left px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#26170E] hover:bg-[#F9EFEA] hover:text-[#8C6239] transition-colors"
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              onScrollToSection('special-offers');
              onClose();
            }}
            className="w-full text-left px-6 py-4 text-xs font-semibold tracking-[0.16em] text-[#8C6239] hover:bg-[#F9EFEA] transition-colors"
          >
            SPECIAL OFFERS
          </button>

          <div className="px-6 py-2.5 bg-[#F9EFEA] text-[11px] font-semibold tracking-[0.18em] text-[#8C6239] uppercase">
            MORE
          </div>

          <button
            type="button"
            onClick={() => {
              onScrollToSection('shop-by-category');
              onClose();
            }}
            className="w-full text-left px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#26170E] hover:bg-[#F9EFEA] hover:text-[#8C6239] transition-colors"
          >
            COLLECTIONS
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenInfoModal('blog');
              onClose();
            }}
            className="w-full text-left px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#26170E] hover:bg-[#F9EFEA] hover:text-[#8C6239] transition-colors"
          >
            BLOG
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenInfoModal('about');
              onClose();
            }}
            className="w-full text-left px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#26170E] hover:bg-[#F9EFEA] hover:text-[#8C6239] transition-colors"
          >
            ABOUT US
          </button>

          <button
            type="button"
            onClick={() => {
              onGoAdmin();
              onClose();
            }}
            className="w-full text-left px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#666666] hover:bg-[#F9EFEA] hover:text-[#26170E] transition-colors flex items-center gap-2"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>ADMIN DASHBOARD</span>
          </button>
        </nav>

        <div className="p-6 bg-[#F9EFEA] border-t border-[#EBD8D0]">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C6239] uppercase mb-1">
            PAKISTAN NATIONWIDE DELIVERY
          </p>
          <p className="text-xs text-[#5C4A3F] leading-relaxed">
            Rs. 250 advance delivery charges apply to confirm your order.
          </p>
        </div>
      </aside>
    </div>
  );
};
