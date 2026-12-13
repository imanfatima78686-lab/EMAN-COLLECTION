export type CategorySlug =
  | 'all'
  | 'bags'
  | 'cosmetics'
  | 'artificial-jewellery'
  | 'watches'
  | 'ladies-dress';

export type ArtworkKind =
  | 'pearl-earrings'
  | 'stone-bangles'
  | 'layered-chain'
  | 'matte-lipstick'
  | 'undergarment-lace'
  | 'undergarment-cotton'
  | 'bridal-clutch';

export type OrderStatus =
  | 'Pending Payment Verification'
  | 'Confirmed'
  | 'Dispatched'
  | 'Delivered';

export type PaymentMethod = 'JazzCash' | 'EasyPaisa';

export interface Product {
  id: string;
  title: string;
  category: Exclude<CategorySlug, 'all'>;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  isNew?: boolean;
  isSpecialOffer?: boolean;
  image?: string;
  artwork?: ArtworkKind;
  description: string;
  variants?: string[];
  inStock: boolean;
}

export interface StoreSettings {
  whatsappNumber: string;
  jazzCashNumber: string;
  jazzCashTitle: string;
  easyPaisaNumber: string;
  easyPaisaTitle: string;
}

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  variant: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CustomerOrder {
  id: string;
  orderRef: string;
  createdAt: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  transactionId: string;
  paymentScreenshot?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  codRemaining: number;
  status: OrderStatus;
}

export interface StorePublicState {
  products: Product[];
  settings: StoreSettings;
}
