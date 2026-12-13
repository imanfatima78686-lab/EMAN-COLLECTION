import React, { useState, useEffect } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  MessageCircle,
  Upload,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import { buildWhatsAppUrl, PAKISTAN_CITIES } from '../data/catalog';
import type {
  CustomerOrder,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types/store';
import { ProductVisual } from './ProductArtwork';
import { processUploadedImage } from '../utils/imageUpload';

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  settings: StoreSettings;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
}

const ADVANCE_DELIVERY_PKR = 250;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  settings,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('JazzCash');
  const [transactionId, setTransactionId] = useState('');
  const [paymentScreenshot, setPaymentScreenshot] = useState<string>('');
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen && step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [isOpen, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = items.length > 0 ? ADVANCE_DELIVERY_PKR : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleCopy = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // ignore clipboard error
    }
  };

  const handleScreenshotChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setFormError('');
      const dataUrl = await processUploadedImage(file, 1100);
      setPaymentScreenshot(dataUrl);
      setScreenshotName(file.name);
    } catch (err) {
      setFormError((err as Error).message);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please enter your full name, phone number, and complete delivery address.');
      return;
    }
    if (!paymentScreenshot && transactionId.trim().length < 4) {
      setFormError(
        'Please upload your Rs. 250 JazzCash/EasyPaisa payment screenshot or enter the Transaction ID.'
      );
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          city,
          address: address.trim(),
          paymentMethod,
          transactionId: transactionId.trim(),
          paymentScreenshot: paymentScreenshot || undefined,
          items: items.map((item) => ({
            productId: item.product.id,
            variant: item.variant,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as { order?: CustomerOrder; error?: string };
      if (!response.ok || !data.order) {
        throw new Error(data.error || 'Could not place order. Please verify your details.');
      }

      setConfirmedOrder(data.order);
      setStep('confirmed');
      onClearCart();
      setTransactionId('');
      setPaymentScreenshot('');
      setScreenshotName('');
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const buildOrderWhatsAppLink = () => {
    if (!confirmedOrder) return '#';
    const itemLines = confirmedOrder.items
      .map(
        (i) =>
          `• ${i.title} (${i.variant}) x${i.quantity} = Rs. ${i.lineTotal.toLocaleString('en-PK')}`
      )
      .join('\n');
    const text = `Assalam-o-Alaikum EMAN COLLECTION!\nOrder Ref: ${confirmedOrder.orderRef}\nName: ${confirmedOrder.customerName}\nPhone: ${confirmedOrder.phone}\nAddress: ${confirmedOrder.address}, ${confirmedOrder.city}\n\nItems:\n${itemLines}\n\nRs. 250 Advance Paid via: ${confirmedOrder.paymentMethod}\nTransaction ID: ${confirmedOrder.transactionId}\nCOD Remaining on Delivery: Rs. ${confirmedOrder.codRemaining.toLocaleString('en-PK')}\n\n(I am also attaching my payment screenshot here for quick verification.)`;
    return buildWhatsAppUrl(settings.whatsappNumber, text);
  };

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
        aria-label="Shopping cart and checkout"
        className="relative z-10 w-full max-w-md h-full bg-[#F9EFEA] shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-white border-b border-[#EBD8D0]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#8C6239]" />
            <h2 className="font-serif-brand text-lg tracking-[0.12em] uppercase text-[#26170E]">
              {step === 'cart'
                ? 'YOUR SHOPPING CART'
                : step === 'checkout'
                  ? 'ADVANCE & COD CHECKOUT'
                  : 'ORDER PLACED'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="p-2 -mr-2 text-[#26170E] hover:text-[#8C6239] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="bg-white border border-[#EBD8D0] p-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#8C6239] mx-auto" />
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6239] uppercase">
                ORDER #{confirmedOrder.orderRef}
              </p>
              <h3 className="font-serif-brand text-2xl text-[#26170E]">
                Thank you, {confirmedOrder.customerName}
              </h3>
              <p className="text-xs sm:text-sm text-[#5C4A3F] leading-relaxed">
                Status: <strong>{confirmedOrder.status}</strong>. Our team is verifying your Rs. 250 {confirmedOrder.paymentMethod} advance payment for nationwide delivery to <strong>{confirmedOrder.city}</strong>.
              </p>

              <div className="bg-[#F9EFEA] border border-[#EBD8D0] p-4 text-left text-xs text-[#26170E] space-y-1.5">
                <p>
                  <span className="text-[#666666]">Transaction ID:</span>{' '}
                  <strong>{confirmedOrder.transactionId}</strong>
                </p>
                <p>
                  <span className="text-[#666666]">Advance Delivery Paid:</span>{' '}
                  <strong className="tabular-nums">Rs. 250 ({confirmedOrder.paymentMethod})</strong>
                </p>
                <p>
                  <span className="text-[#666666]">Remaining Cash on Delivery (COD):</span>{' '}
                  <strong className="tabular-nums">
                    Rs. {confirmedOrder.codRemaining.toLocaleString('en-PK')}
                  </strong>
                </p>
              </div>

              <a
                href={buildOrderWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1FB857] text-white text-xs font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>SEND ORDER &amp; PROOF ON WHATSAPP</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full py-2.5 text-xs font-medium tracking-[0.16em] uppercase text-[#666666] hover:text-[#26170E]"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-12 h-12 text-[#C8BFB6] mb-4 stroke-[1.3]" />
              <p className="font-serif-brand text-xl text-[#26170E] mb-2">
                Your shopping cart is empty
              </p>
              <p className="text-sm text-[#666666] max-w-xs mb-6">
                Explore our handbags, cosmetics, artificial jewellery, watches, and ladies dresses.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#8C6239] hover:bg-[#9E734E] text-white text-xs font-semibold tracking-[0.18em] uppercase px-7 py-3 transition-colors"
              >
                BROWSE COLLECTIONS
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.variant}`}
                  className="bg-white border border-[#EDE3DC] p-3.5 flex gap-4"
                >
                  <div className="w-20 h-20 shrink-0 bg-[#F5ECE7] overflow-hidden">
                    <ProductVisual
                      image={item.product.image}
                      artwork={item.product.artwork}
                      alt={item.product.title}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-brand text-sm font-medium text-[#26170E] truncate">
                          {item.product.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.variant)}
                          aria-label={`Remove ${item.product.title}`}
                          className="text-[#999999] hover:text-[#B54B5C] p-1 -mt-1 -mr-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#666666] mt-0.5">{item.variant}</p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#E2D9D0] bg-[#F9EFEA]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#26170E] hover:bg-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#26170E] hover:bg-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-[#26170E] tabular-nums">
                        Rs. {(item.product.price * item.quantity).toLocaleString('en-PK')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="bg-white border border-[#EBD8D0] p-4 text-xs text-[#26170E] leading-relaxed">
                <p className="font-semibold text-[#8C6239] uppercase tracking-wider mb-1">
                  Advance Payment &amp; COD Policy
                </p>
                <p className="text-[#5C4A3F]">
                  Rs. 250 delivery charges must be paid in advance via <strong>JazzCash</strong> or <strong>EasyPaisa</strong> to confirm your order, while the remaining product total of{' '}
                  <strong className="tabular-nums">Rs. {subtotal.toLocaleString('en-PK')}</strong> will be Cash on Delivery (COD).
                </p>
              </div>
            </div>
          ) : (
            <form id="pakistan-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {formError && (
                <div className="bg-[#FDECEC] border border-[#E7B5B5] text-[#8B2635] px-3.5 py-3 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Advance Payment Instructions + Live Admin Account Details */}
              <div className="bg-white border border-[#EBD8D0] p-4 space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C6239]">
                    Step 1: Pay Rs. 250 Advance Delivery Fee
                  </p>
                  <p className="text-xs text-[#5C4A3F] mt-1 leading-relaxed">
                    Rs. 250 delivery charges must be paid in advance to confirm your order. Remaining product total (
                    <strong className="tabular-nums">Rs. {subtotal.toLocaleString('en-PK')}</strong>) is Cash on Delivery (COD).
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 text-xs">
                  {/* JazzCash Account */}
                  <div className="bg-[#F9EFEA] border border-[#EBD8D0] p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#26170E]">JazzCash</p>
                      <p className="text-[#5C4A3F] tabular-nums font-semibold">
                        {settings.jazzCashNumber}
                      </p>
                      <p className="text-[11px] text-[#666666]">
                        Title: {settings.jazzCashTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('jazzcash', settings.jazzCashNumber)}
                      className="px-2.5 py-1.5 bg-white border border-[#E0CEC5] text-[10px] font-semibold uppercase tracking-wider text-[#26170E] hover:border-[#8C6239] flex items-center gap-1"
                    >
                      {copiedField === 'jazzcash' ? (
                        <>
                          <Check className="w-3 h-3 text-[#8C6239]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* EasyPaisa Account */}
                  <div className="bg-[#F9EFEA] border border-[#EBD8D0] p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#26170E]">EasyPaisa</p>
                      <p className="text-[#5C4A3F] tabular-nums font-semibold">
                        {settings.easyPaisaNumber}
                      </p>
                      <p className="text-[11px] text-[#666666]">
                        Title: {settings.easyPaisaTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('easypaisa', settings.easyPaisaNumber)}
                      className="px-2.5 py-1.5 bg-white border border-[#E0CEC5] text-[10px] font-semibold uppercase tracking-wider text-[#26170E] hover:border-[#8C6239] flex items-center gap-1"
                    >
                      {copiedField === 'easypaisa' ? (
                        <>
                          <Check className="w-3 h-3 text-[#8C6239]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Choose Payment Method + Upload Screenshot / TID */}
                <div className="pt-1 space-y-2.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E]">
                    Payment Account Used
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['JazzCash', 'EasyPaisa'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 text-xs font-semibold border transition-colors ${
                          paymentMethod === method
                            ? 'bg-[#8C6239] text-white border-[#8C6239]'
                            : 'bg-[#F9EFEA] text-[#26170E] border-[#E0CEC5]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1">
                      Upload Payment Screenshot / Transaction ID *
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Enter Transaction ID / TID (e.g. 0892418273)"
                      className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs text-[#26170E] focus:outline-none focus:border-[#8C6239] mb-2 tabular-nums"
                    />

                    <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 border border-dashed border-[#8C6239] bg-[#F9EFEA] hover:bg-[#F3E5DE] text-xs font-medium text-[#26170E] cursor-pointer transition-colors">
                      <Upload className="w-4 h-4 text-[#8C6239]" />
                      <span className="truncate">
                        {screenshotName ? `Attached: ${screenshotName}` : 'Attach Rs. 250 Payment Screenshot'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleScreenshotChange}
                        className="sr-only"
                      />
                    </label>

                    {paymentScreenshot && (
                      <div className="mt-2 relative w-full h-28 bg-[#F5ECE7] border border-[#E0CEC5] overflow-hidden">
                        <img
                          src={paymentScreenshot}
                          alt="Uploaded payment proof preview"
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentScreenshot('');
                            setScreenshotName('');
                          }}
                          className="absolute top-1.5 right-1.5 bg-white/90 text-[#26170E] p-1 rounded-full shadow-sm hover:text-[#B54B5C]"
                          aria-label="Remove screenshot"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Customer Delivery Details */}
              <div className="bg-white border border-[#EBD8D0] p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C6239]">
                  Step 2: Delivery Details (Pakistan)
                </p>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ayesha Khan"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs text-[#26170E] focus:outline-none focus:border-[#8C6239] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1">
                      City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#26170E] mb-1">
                    Complete Delivery Address
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House #, Street, Sector / Block, Nearest Landmark"
                    className="w-full bg-[#F9EFEA] border border-[#DDD4CA] px-3 py-2 text-xs text-[#26170E] focus:outline-none focus:border-[#8C6239]"
                  />
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-[#EBD8D0] bg-white p-5 space-y-2.5">
            <div className="flex justify-between text-xs text-[#666666]">
              <span>Products Subtotal (COD Balance)</span>
              <span className="tabular-nums font-medium text-[#26170E]">
                Rs. {subtotal.toLocaleString('en-PK')}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#666666]">
              <span>Advance Delivery Charges</span>
              <span className="tabular-nums font-semibold text-[#8C6239]">
                Rs. {deliveryFee.toLocaleString('en-PK')}
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#26170E] pt-2 border-t border-[#F2EAE4]">
              <span>Order Total</span>
              <span className="tabular-nums">Rs. {grandTotal.toLocaleString('en-PK')}</span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 bg-[#8C6239] hover:bg-[#9E734E] text-white text-xs font-semibold tracking-[0.2em] uppercase transition-colors"
              >
                PROCEED TO CHECKOUT
              </button>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="px-4 py-3 border border-[#DDD4CA] text-xs font-semibold tracking-wider uppercase text-[#26170E] hover:bg-[#F9EFEA]"
                  >
                    BACK
                  </button>
                  <button
                    type="submit"
                    form="pakistan-checkout-form"
                    disabled={submitting}
                    className="flex-1 py-3 bg-[#8C6239] hover:bg-[#9E734E] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.18em] uppercase transition-colors"
                  >
                    {submitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
                  </button>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Assalam-o-Alaikum EMAN COLLECTION! I want to place an order for:\n${items
                      .map((i) => `• ${i.product.title} (${i.variant}) x${i.quantity}`)
                      .join('\n')}\nTotal: Rs. ${grandTotal.toLocaleString(
                      'en-PK'
                    )} (including Rs. 250 advance delivery). Sending my payment screenshot here!`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-[#26170E] hover:bg-[#3A2518] text-white text-[11px] font-semibold tracking-[0.14em] uppercase flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>SEND ORDER &amp; SCREENSHOT ON WHATSAPP</span>
                </a>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
