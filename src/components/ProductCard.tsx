import React from 'react';
import { Heart, Check } from 'lucide-react';
import { Product } from '../types/store';
import { ProductVisual } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  justAdded: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  justAdded,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}) => {
  return (
    <article className="group bg-white border border-[#EDE3DC] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(38,23,14,0.08)]">
      {/* Square Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F5ECE7]">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`View details for ${product.title}`}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8C6239]"
        >
          <ProductVisual
            image={product.image}
            artwork={product.artwork}
            alt={product.title}
          />
        </button>

        {/* Top-Left Discount / New / Stock Tags */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 pointer-events-none">
          {product.discountPercent && (
            <span className="bg-[#8C6239] text-white text-[11px] font-semibold tracking-wider px-2.5 py-1 tabular-nums">
              -{product.discountPercent}%
            </span>
          )}
          {product.isNew && (
            <span className="bg-[#26170E] text-white text-[10px] font-semibold tracking-[0.14em] px-2.5 py-1 uppercase">
              NEW
            </span>
          )}
          {!product.inStock && (
            <span className="bg-[#7D2E2E] text-white text-[10px] font-semibold tracking-[0.14em] px-2.5 py-1 uppercase">
              OUT OF STOCK
            </span>
          )}
        </div>

        {/* Top-Right Circular Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239]"
        >
          <Heart
            className={`w-[18px] h-[18px] transition-colors ${
              isWishlisted ? 'fill-[#B54B5C] text-[#B54B5C]' : 'text-[#26170E] stroke-[1.6]'
            }`}
          />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col items-center text-center">
        <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.18em] text-[#8C6239] uppercase mb-1.5">
          {product.categoryLabel}
        </span>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="font-serif-brand text-base sm:text-[17px] font-medium text-[#26170E] hover:text-[#8C6239] transition-colors leading-snug mb-2 line-clamp-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6239]"
        >
          {product.title}
        </button>

        <div className="flex items-baseline justify-center gap-2.5 mb-4 tabular-nums">
          <span className="text-sm sm:text-[15px] font-bold text-[#26170E]">
            Rs. {product.price.toLocaleString('en-PK')}
          </span>
          {product.originalPrice && (
            <span className="text-xs sm:text-[13px] text-[#888888] line-through">
              Rs. {product.originalPrice.toLocaleString('en-PK')}
            </span>
          )}
        </div>

        {/* Full-Width Taupe/Brown Add to Cart Button */}
        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => onAddToCart(product)}
          className={`mt-auto w-full py-3 px-4 text-xs font-semibold tracking-[0.18em] uppercase transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26170E] focus-visible:ring-offset-1 ${
            !product.inStock
              ? 'bg-[#D6CDC7] text-[#6E635C] cursor-not-allowed'
              : justAdded
                ? 'bg-[#26170E] text-white'
                : 'bg-[#8C6239] hover:bg-[#9E734E] text-white'
          }`}
        >
          {!product.inStock ? (
            <span>OUT OF STOCK</span>
          ) : justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>ADDED TO CART</span>
            </>
          ) : (
            <span>ADD TO CART</span>
          )}
        </button>
      </div>
    </article>
  );
};
