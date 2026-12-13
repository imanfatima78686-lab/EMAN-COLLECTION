import React from 'react';
import { Menu, Search, Heart, ShoppingBag, Lock } from 'lucide-react';

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onGoHome: () => void;
  onGoAdmin: () => void;
  wishlistCount: number;
  cartCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMenu,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onGoHome,
  onGoAdmin,
  wishlistCount,
  cartCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Announcement Bar */}
      <div className="w-full bg-[#D7BD82] text-[#26170E] px-4 py-2 text-center">
        <p className="text-[11px] sm:text-xs font-medium tracking-wide leading-tight">
          Rs. 250 advance delivery charges apply to confirm your order.
        </p>
      </div>

      {/* Main Header */}
      <div className="w-full bg-[#F9EFEA] border-b border-[#EBD8D0] shadow-[0_1px_4px_rgba(38,23,14,0.04)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          {/* Left: Hamburger + Brand Lockup */}
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-[#26170E] hover:text-[#8C6239] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-sm shrink-0"
            >
              <Menu className="w-6 h-6 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="flex items-center gap-4 sm:gap-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-sm shrink-0"
            >
              <div className="flex flex-col leading-none">
                <span className="font-serif-brand text-xl sm:text-[26px] font-semibold tracking-[0.12em] text-[#26170E] uppercase whitespace-nowrap">
                  EMAN
                </span>
                <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.38em] text-[#8C6239] uppercase mt-1 whitespace-nowrap">
                  COLLECTION
                </span>
              </div>

              <span
                aria-hidden="true"
                className="hidden md:block h-7 w-[1px] bg-[#D9C5BC]"
              />

              <span className="hidden md:inline-block font-serif-brand italic text-sm text-[#5C4A3F] tracking-wide whitespace-nowrap">
                Beauty &bull; Fashion &bull; Lifestyle
              </span>
            </button>
          </div>

          {/* Right: Search, Wishlist, Shopping Cart, Discreet Admin Login */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search products"
              className="relative p-2.5 text-[#26170E] hover:text-[#8C6239] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-full"
            >
              <Search className="w-5 h-5 stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative p-2.5 text-[#26170E] hover:text-[#8C6239] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-full"
            >
              <Heart className="w-5 h-5 stroke-[1.6]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 bg-[#8C6239] text-white text-[10px] font-semibold flex items-center justify-center rounded-full tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping cart (${cartCount} items)`}
              className="relative p-2.5 text-[#26170E] hover:text-[#8C6239] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-full"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 bg-[#26170E] text-white text-[10px] font-semibold flex items-center justify-center rounded-full tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onGoAdmin}
              aria-label="Admin Login"
              title="Store Admin Dashboard"
              className="p-2.5 text-[#7A6659] hover:text-[#26170E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239] rounded-full"
            >
              <Lock className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
