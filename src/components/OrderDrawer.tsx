import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartSelection, OrderLineItem, Product } from '../types';
import {
  buildGeneralWhatsAppUrl,
  buildOrderWhatsAppUrl,
  BUSINESS_PHONE,
  formatINR,
  MESSAGE_ONLY_NUMBERS,
} from '../utils/whatsapp';

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  cart: CartSelection[];
  freeDeliveryThreshold: number;
  deliveryFeeAmount: number;
  onUpdateCartQuantity: (productId: string, variantId: string, qty: number) => void;
  onProceedToCheckout: () => void;
}

export function OrderDrawer({
  isOpen,
  onClose,
  products,
  cart,
  freeDeliveryThreshold,
  deliveryFeeAmount,
  onUpdateCartQuantity,
  onProceedToCheckout,
}: OrderDrawerProps) {
  if (!isOpen) return null;

  const items: OrderLineItem[] = cart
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

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    items.length === 0 ? 0 : subtotal >= freeDeliveryThreshold ? 0 : deliveryFeeAmount;
  const totalAmount = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - subtotal);

  const whatsAppUrl =
    items.length > 0
      ? buildOrderWhatsAppUrl({
          customerName: 'Customer',
          customerPhone: 'To be shared',
          deliveryAddress: 'To be shared',
          deliverySlot: 'Morning (6:00 AM - 9:00 AM)',
          items,
          subtotal,
          deliveryFee,
          totalAmount,
        })
      : buildGeneralWhatsAppUrl();

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Batter Order Bag"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-[#FBF9F5] h-full flex flex-col border-l border-[#E7E1D5] shadow-xl">
        <div className="px-6 py-4 border-b border-[#E7E1D5] bg-white flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#151C18]">
              Your Batter Bag
            </h2>
            <p className="text-xs text-[#8C560D]">
              Free delivery on orders {formatINR(freeDeliveryThreshold)}+
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#535852] hover:bg-[#F4F0E8] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="py-16 text-center text-[#535852]">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-40 text-[#8C560D]" aria-hidden="true" />
              <p className="text-base font-medium text-[#151C18]">
                Your batter bag is empty
              </p>
              <p className="text-sm mt-1 mb-6">
                Add fresh Idli Maavu, Dosa Maavu, or Millet Batter packets to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg bg-[#0F3224] text-[#FBF9F5] text-sm font-semibold hover:bg-[#0A2218] transition-colors cursor-pointer"
              >
                Browse Fresh Batters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {remainingForFree > 0 ? (
                <div className="rounded-lg border border-[#E7E1D5] bg-white px-4 py-3 text-xs text-[#3C423E]">
                  Add{' '}
                  <span className="font-semibold text-[#8C560D] tabular-nums">
                    {formatINR(remainingForFree)}
                  </span>{' '}
                  more to unlock free doorstep delivery.
                </div>
              ) : (
                <div className="rounded-lg border border-[#C6923A]/40 bg-[#F4F0E8] px-4 py-3 text-xs font-medium text-[#0F3224]">
                  Free doorstep delivery unlocked for this order.
                </div>
              )}

              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="bg-white border border-[#E7E1D5] rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#151C18] truncate">
                      {item.productName}
                    </div>
                    <div className="text-xs text-[#535852] mt-0.5 tabular-nums">
                      {item.variantLabel} · {formatINR(item.unitPrice)}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center border border-[#E7E1D5] rounded-lg bg-[#FBF9F5]">
                      <button
                        type="button"
                        aria-label={`Remove one ${item.productName}`}
                        onClick={() =>
                          onUpdateCartQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        className="w-8 h-8 flex items-center justify-center text-[#3C423E] hover:bg-[#F4F0E8] rounded-l-lg cursor-pointer"
                      >
                        {item.quantity === 1 ? (
                          <Trash2 className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add one ${item.productName}`}
                        onClick={() =>
                          onUpdateCartQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        className="w-8 h-8 flex items-center justify-center text-[#3C423E] hover:bg-[#F4F0E8] rounded-r-lg cursor-pointer"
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
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E7E1D5] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#535852]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#535852]">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0F3224] pt-2 border-t border-[#EFEAE0]">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 min-h-[48px] rounded-lg bg-[#0F3224] text-[#FBF9F5] border border-[#0F3224] hover:bg-[#0A2218] hover:border-[#C6923A]/70 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter Delivery Details</span>
              <ArrowRight className="w-4 h-4 text-[#E6C47B]" aria-hidden="true" />
            </button>

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 min-h-[44px] rounded-lg border border-[#C6923A]/60 text-[#0F3224] text-sm font-semibold hover:bg-[#F4F0E8] hover:border-[#8C560D] transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#8C560D]" aria-hidden="true" />
              <span>Quick Order on WhatsApp ({BUSINESS_PHONE})</span>
            </a>

            <div className="text-xs text-[#535852] text-center">
              Message only:{' '}
              {MESSAGE_ONLY_NUMBERS.map((entry, idx) => (
                <span key={entry.phone}>
                  {idx > 0 && <span aria-hidden="true"> · </span>}
                  <a
                    href={buildOrderWhatsAppUrl(
                      {
                        customerName: 'Customer',
                        customerPhone: 'To be shared',
                        deliveryAddress: 'To be shared',
                        deliverySlot: 'Morning (6:00 AM - 9:00 AM)',
                        items,
                        subtotal,
                        deliveryFee,
                        totalAmount,
                      },
                      entry.e164
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#0F3224] hover:text-[#8C560D] underline underline-offset-2 decoration-[#C6923A]/50 tabular-nums"
                  >
                    {entry.phone} ({entry.preference})
                  </a>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
