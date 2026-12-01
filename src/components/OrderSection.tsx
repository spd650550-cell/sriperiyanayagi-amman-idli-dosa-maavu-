import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type {
  CartSelection,
  DeliverySlot,
  OrderLineItem,
  OrderRecord,
  Product,
} from '../types';
import {
  buildConfirmedOrderWhatsAppUrl,
  buildOrderWhatsAppUrl,
  BUSINESS_PHONE,
  formatINR,
  MESSAGE_ONLY_NUMBERS,
} from '../utils/whatsapp';

interface OrderSectionProps {
  products: Product[];
  cart: CartSelection[];
  deliverySlots: DeliverySlot[];
  freeDeliveryThreshold: number;
  deliveryFeeAmount: number;
  onAddToCart: (productId: string, variantId: string, qty: number) => void;
  onUpdateCartQuantity: (productId: string, variantId: string, qty: number) => void;
  onClearCart: () => void;
  lastConfirmedOrder: OrderRecord | null;
  onOrderConfirmed: (order: OrderRecord) => void;
  onResetConfirmation: () => void;
  onOpenSetupGuide: () => void;
}

export function OrderSection({
  products,
  cart,
  deliverySlots,
  freeDeliveryThreshold,
  deliveryFeeAmount,
  onAddToCart,
  onUpdateCartQuantity,
  onClearCart,
  lastConfirmedOrder,
  onOrderConfirmed,
  onResetConfirmation,
  onOpenSetupGuide,
}: OrderSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>(
    deliverySlots[0] ?? 'Morning (6:00 AM - 9:00 AM)'
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Quick-add selector inside order panel when cart is empty or user wants more
  const [quickProductId, setQuickProductId] = useState<string>('');
  const [quickVariantId, setQuickVariantId] = useState<string>('');

  const resolvedProduct =
    products.find((p) => p.id === quickProductId) ?? products[0];
  const resolvedVariant =
    resolvedProduct?.variants.find((v) => v.id === quickVariantId) ??
    resolvedProduct?.variants.find((v) => v.weightGrams === 1000) ??
    resolvedProduct?.variants[0];

  const resolvedItems: OrderLineItem[] = cart
    .map((sel) => {
      const product = products.find((p) => p.id === sel.productId);
      const variant = product?.variants.find((v) => v.id === sel.variantId);
      if (!product || !variant) return null;
      return {
        productId: product.id,
        productName: product.name,
        variantId: variant.id,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity: sel.quantity,
        lineTotal: variant.price * sel.quantity,
      };
    })
    .filter((item): item is OrderLineItem => item !== null);

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    resolvedItems.length === 0
      ? 0
      : subtotal >= freeDeliveryThreshold
        ? 0
        : deliveryFeeAmount;
  const totalAmount = subtotal + deliveryFee;

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (resolvedItems.length === 0) {
      setFormError('Please add at least one batter packet to place your order.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          deliveryAddress,
          deliverySlot,
          notes,
          items: cart,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || 'Could not submit your order. Please verify your details.');
        return;
      }

      onOrderConfirmed(data.order as OrderRecord);
      onClearCart();
      setNotes('');
    } catch {
      setFormError(
        'Network error while placing order. Please try again or tap Order on WhatsApp below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const draftWhatsAppUrl = buildOrderWhatsAppUrl({
    customerName: customerName.trim() || 'Customer',
    customerPhone: customerPhone.trim() || 'Not provided yet',
    deliveryAddress: deliveryAddress.trim() || 'Address to be shared',
    deliverySlot,
    items: resolvedItems,
    subtotal,
    deliveryFee,
    totalAmount,
    notes: notes.trim(),
  });

  return (
    <section id="order" className="py-16 lg:py-24 bg-[#FBF9F5] border-b border-[#E7E1D5]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs sm:text-sm font-medium text-[#8C560D] mb-2">
            Direct Doorstep Ordering · Cash or UPI on Delivery
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#151C18] text-balance">
            Order Fresh Idli &amp; Dosa Batter Now
          </h2>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">
            Select your batter packets, choose a morning or evening slot, and
            submit your delivery details. Free delivery on orders{' '}
            <span className="font-semibold text-[#151C18] tabular-nums">
              {formatINR(freeDeliveryThreshold)}+
            </span>
            .
          </p>
        </div>

        {lastConfirmedOrder ? (
          <div
            role="status"
            aria-live="polite"
            className="bg-white border border-[#E7E1D5] rounded-xl p-6 sm:p-8 max-w-3xl"
          >
            <div className="flex items-start gap-4 pb-6 border-b border-[#E7E1D5]">
              <div className="w-11 h-11 rounded-lg bg-[#EAF2EC] text-[#0F3224] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-mono text-stone-500">
                  Order Reference · {lastConfirmedOrder.orderId}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#151C18] mt-1">
                  Order Confirmation Recorded
                </h3>
                <p className="text-sm text-stone-600 mt-1">
                  Thank you, <span className="font-semibold text-[#151C18]">{lastConfirmedOrder.customerName}</span>.
                  Your batter order for{' '}
                  <span className="font-medium text-[#151C18]">{lastConfirmedOrder.deliverySlot}</span>{' '}
                  has been saved.
                </p>
              </div>
            </div>

            {/* Honest Notification Status Banner (never pretends delivery if unconfigured) */}
            {lastConfirmedOrder.notificationStatus.delivered ? (
              <div className="my-6 rounded-lg border border-[#0F3224]/25 bg-[#F2F7F3] p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0F3224] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-[#0F3224]">
                  <p className="font-semibold">
                    Owner Alert Delivered Successfully
                  </p>
                  <p className="mt-0.5 text-stone-700">
                    {lastConfirmedOrder.notificationStatus.channels
                      .filter((c) => c.status === 'sent')
                      .map((c) => `${c.label}: ${c.detail}`)
                      .join(' · ')}
                  </p>
                </div>
              </div>
            ) : (
              <div className="my-6 rounded-lg border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-amber-950">
                  <p className="font-semibold">
                    Automated Owner Alert Is Not Configured Yet
                  </p>
                  <p className="mt-1 text-amber-900 leading-relaxed">
                    Your order is saved in our system, but automated server
                    notifications (Telegram / Webhook / Email) are not connected
                    yet. To guarantee immediate dispatch, please tap{' '}
                    <strong>Send Order via WhatsApp</strong> below or call{' '}
                    <strong className="tabular-nums">{BUSINESS_PHONE}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenSetupGuide}
                    className="mt-2 text-xs font-semibold text-amber-950 underline underline-offset-4 hover:text-[#0F3224] cursor-pointer"
                  >
                    Owner: View Notification Setup Instructions
                  </button>
                </div>
              </div>
            )}

            {/* Itemized Receipt */}
            <div className="space-y-3 text-sm mb-6">
              {lastConfirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center justify-between gap-4 py-1.5 border-b border-stone-100"
                >
                  <span className="text-stone-700">
                    {item.productName} ({item.variantLabel}) ×{' '}
                    <span className="tabular-nums font-medium">{item.quantity}</span>
                  </span>
                  <span className="font-semibold text-[#151C18] tabular-nums">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between text-stone-600 pt-1">
                <span>Delivery Fee</span>
                <span className="tabular-nums">
                  {lastConfirmedOrder.deliveryFee === 0
                    ? 'FREE'
                    : formatINR(lastConfirmedOrder.deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between text-base font-bold text-[#0F3224] pt-2 border-t border-[#E7E1D5]">
                <span>Total Payable (Cash / UPI on Delivery)</span>
                <span className="tabular-nums">{formatINR(lastConfirmedOrder.totalAmount)}</span>
              </div>
            </div>

            <div className="text-xs text-stone-500 mb-6">
              Delivering to: {lastConfirmedOrder.deliveryAddress} · Mobile:{' '}
              <span className="tabular-nums">{lastConfirmedOrder.customerPhone}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={buildConfirmedOrderWhatsAppUrl(lastConfirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#0F3224] text-white text-sm font-semibold hover:bg-[#0A2218] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Order via WhatsApp ({BUSINESS_PHONE})</span>
              </a>

              <a
                href={`tel:+91${BUSINESS_PHONE}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg border border-[#D8CEBC] bg-white text-[#151C18] text-sm font-semibold hover:border-[#0F3224] transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#0F3224]" aria-hidden="true" />
                <span className="tabular-nums">Call {BUSINESS_PHONE}</span>
              </a>

              <button
                type="button"
                onClick={onResetConfirmation}
                className="px-4 py-3 min-h-[44px] rounded-lg text-sm font-medium text-stone-600 hover:text-[#151C18] hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Place Another Order
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-100 text-xs text-stone-600 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="font-medium text-stone-700">
                Alternate WhatsApp (Message Only):
              </span>
              {MESSAGE_ONLY_NUMBERS.map((entry) => (
                <a
                  key={entry.phone}
                  href={buildConfirmedOrderWhatsAppUrl(lastConfirmedOrder, entry.e164)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#0F3224] underline underline-offset-2 hover:text-[#0A2218] tabular-nums"
                >
                  {entry.preference}: {entry.phone}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Selected Batter Bag & Quick Adder */}
            <div className="lg:col-span-5 bg-white border border-[#E7E1D5] rounded-xl p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E7E1D5] mb-5">
                <h3 className="font-serif text-xl font-semibold text-[#151C18]">
                  Your Batter Selection
                </h3>
                {resolvedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-medium text-stone-500 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Quick Packet Picker */}
              {products.length > 0 && resolvedProduct && resolvedVariant && (
                <div className="mb-6 p-4 rounded-lg bg-[#F4F0E8] border border-[#E7E1D5]/80 space-y-3">
                  <div className="text-xs font-semibold text-[#0F3224]">
                    Quick Add Batter Packet
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      aria-label="Select batter product"
                      value={resolvedProduct.id}
                      onChange={(e) => {
                        const nextProd = products.find((p) => p.id === e.target.value);
                        setQuickProductId(e.target.value);
                        if (nextProd) {
                          const defaultVar =
                            nextProd.variants.find((v) => v.weightGrams === 1000) ??
                            nextProd.variants[0];
                          setQuickVariantId(defaultVar?.id ?? '');
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#D8CEBC] bg-white text-sm text-[#151C18] focus:outline-none focus:border-[#0F3224]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Select packet size"
                      value={resolvedVariant.id}
                      onChange={(e) => setQuickVariantId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D8CEBC] bg-white text-sm text-[#151C18] focus:outline-none focus:border-[#0F3224]"
                    >
                      {resolvedProduct.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label} — {formatINR(v.price)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart(resolvedProduct.id, resolvedVariant.id, 1)
                    }
                    className="w-full py-2.5 min-h-[40px] rounded-lg bg-[#0F3224] text-white text-sm font-semibold hover:bg-[#0A2218] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Add {resolvedVariant.label} ({formatINR(resolvedVariant.price)})
                    </span>
                  </button>
                </div>
              )}

              {resolvedItems.length === 0 ? (
                <div className="py-10 text-center text-stone-500">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-40" aria-hidden="true" />
                  <p className="text-sm font-medium text-stone-700">
                    No batter packets selected yet
                  </p>
                  <p className="text-xs mt-1">
                    Use the Quick Add selector above or pick from the catalog.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {resolvedItems.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center justify-between gap-3 pb-4 border-b border-stone-100"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#151C18] truncate">
                          {item.productName}
                        </div>
                        <div className="text-xs text-stone-500 tabular-nums">
                          {item.variantLabel} · {formatINR(item.unitPrice)} each
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-[#E7E1D5] rounded-lg bg-[#FBF9F5]">
                          <button
                            type="button"
                            aria-label={`Remove one ${item.productName} ${item.variantLabel}`}
                            onClick={() =>
                              onUpdateCartQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity - 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center text-stone-700 hover:bg-stone-200/70 rounded-l-lg cursor-pointer"
                          >
                            {item.quantity === 1 ? (
                              <Trash2 className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                            ) : (
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.productName} ${item.variantLabel}`}
                            onClick={() =>
                              onUpdateCartQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity + 1
                              )
                            }
                            className="w-8 h-8 flex items-center justify-center text-stone-700 hover:bg-stone-200/70 rounded-r-lg cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="w-16 text-right text-sm font-semibold text-[#151C18] tabular-nums">
                          {formatINR(item.lineTotal)}
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="space-y-2 pt-2 text-sm">
                    <div className="flex items-center justify-between text-stone-600">
                      <span>Subtotal</span>
                      <span className="tabular-nums font-medium">{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between text-stone-600">
                      <span>
                        Delivery Fee{' '}
                        {subtotal > 0 && subtotal < freeDeliveryThreshold
                          ? `(Free above ${formatINR(freeDeliveryThreshold)})`
                          : ''}
                      </span>
                      <span className="tabular-nums font-medium">
                        {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-base font-bold text-[#0F3224] pt-2 border-t border-[#E7E1D5]">
                      <span>Total Payable</span>
                      <span className="tabular-nums">{formatINR(totalAmount)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Delivery Details & Order Submission Form */}
            <form
              onSubmit={handleSubmitOrder}
              className="lg:col-span-7 bg-white border border-[#E7E1D5] rounded-xl p-6 sm:p-8 space-y-5"
            >
              <h3 className="font-serif text-xl font-semibold text-[#151C18] pb-4 border-b border-[#E7E1D5]">
                Delivery Details
              </h3>

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-sm font-medium text-stone-800 mb-1.5"
                  >
                    Your Full Name
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Anand Krishnan"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D8CEBC] text-sm text-[#151C18] placeholder:text-stone-400 focus:outline-none focus:border-[#0F3224]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-sm font-medium text-stone-800 mb-1.5"
                  >
                    Mobile Number (10 digits)
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D8CEBC] text-sm text-[#151C18] placeholder:text-stone-400 tabular-nums focus:outline-none focus:border-[#0F3224]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-slot"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  Preferred Delivery Slot
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {deliverySlots.map((slot) => {
                    const active = deliverySlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setDeliverySlot(slot)}
                        className={`px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-medium text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F3224] text-white border-[#0F3224]'
                            : 'bg-[#FBF9F5] text-stone-700 border-[#D8CEBC] hover:border-stone-400'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-address"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  Complete Delivery Address
                </label>
                <textarea
                  id="order-address"
                  required
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Door No., Apartment / Street Name, Landmark, Area"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CEBC] text-sm text-[#151C18] placeholder:text-stone-400 focus:outline-none focus:border-[#0F3224]"
                />
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  Special Instructions (Optional)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Freshly ground unfermented, call upon arrival"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D8CEBC] text-sm text-[#151C18] placeholder:text-stone-400 focus:outline-none focus:border-[#0F3224]"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting || resolvedItems.length === 0}
                  className="flex-1 px-6 py-3.5 min-h-[48px] rounded-lg bg-[#0F3224] text-white text-sm sm:text-base font-semibold hover:bg-[#0A2218] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Submitting Order...'
                    : `Place Order${totalAmount > 0 ? ` · ${formatINR(totalAmount)}` : ''}`}
                </button>

                {resolvedItems.length > 0 && (
                  <a
                    href={draftWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-lg border border-[#D8CEBC] bg-white text-[#0F3224] text-sm font-semibold hover:border-[#0F3224] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Order on WhatsApp</span>
                  </a>
                )}
              </div>

              {resolvedItems.length > 0 && (
                <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>Message-only WhatsApp:</span>
                  {MESSAGE_ONLY_NUMBERS.map((entry) => (
                    <a
                      key={entry.phone}
                      href={buildOrderWhatsAppUrl(
                        {
                          customerName: customerName.trim() || 'Customer',
                          customerPhone: customerPhone.trim() || 'Not provided yet',
                          deliveryAddress: deliveryAddress.trim() || 'Address to be shared',
                          deliverySlot,
                          items: resolvedItems,
                          subtotal,
                          deliveryFee,
                          totalAmount,
                          notes: notes.trim(),
                        },
                        entry.e164
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#0F3224] underline underline-offset-2 tabular-nums"
                    >
                      {entry.phone} ({entry.preference})
                    </a>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
