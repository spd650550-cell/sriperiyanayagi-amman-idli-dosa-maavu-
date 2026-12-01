import type { DeliverySlot, OrderLineItem, OrderRecord } from '../types';

export const BUSINESS_NAME = 'SRI PERIYANAYAGI AMMAN IDLI AND DOSA MAAVU';
export const BUSINESS_TAGLINE = 'Freshness in Every Drop, Softness in Every Idli!';
export const BUSINESS_PHONE = '9360011560';
export const BUSINESS_PHONE_E164 = '919360011560';

export const MESSAGE_ONLY_NUMBERS = [
  {
    preference: '2nd Preference',
    phone: '6369380572',
    e164: '916369380572',
  },
  {
    preference: '3rd Preference',
    phone: '9342633966',
    e164: '919342633966',
  },
] as const;

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildGeneralWhatsAppUrl(
  customNote?: string,
  phoneE164: string = BUSINESS_PHONE_E164
): string {
  const text =
    customNote ??
    `Hello ${BUSINESS_NAME}, I would like to order fresh Idli/Dosa Maavu. Please share today's availability.`;
  return `https://wa.me/${phoneE164}?text=${encodeURIComponent(text)}`;
}

export function buildOrderWhatsAppUrl(
  params: {
    orderId?: string;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    deliverySlot: DeliverySlot;
    items: OrderLineItem[];
    subtotal: number;
    deliveryFee: number;
    totalAmount: number;
    notes?: string;
  },
  phoneE164: string = BUSINESS_PHONE_E164
): string {
  const lines = [
    `*NEW ORDER — ${BUSINESS_NAME}*`,
    params.orderId ? `Order Ref: ${params.orderId}` : null,
    `Name: ${params.customerName}`,
    `Mobile: ${params.customerPhone}`,
    `Slot: ${params.deliverySlot}`,
    `Address: ${params.deliveryAddress}`,
    '',
    '*Batter Selection:*',
    ...params.items.map(
      (item) =>
        `• ${item.productName} (${item.variantLabel}) × ${item.quantity} = ${formatINR(item.lineTotal)}`
    ),
    '',
    `Subtotal: ${formatINR(params.subtotal)}`,
    `Delivery: ${params.deliveryFee === 0 ? 'FREE' : formatINR(params.deliveryFee)}`,
    `*Total Payable: ${formatINR(params.totalAmount)}*`,
    params.notes ? `Note: ${params.notes}` : null,
  ].filter(Boolean);

  return `https://wa.me/${phoneE164}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildConfirmedOrderWhatsAppUrl(
  order: OrderRecord,
  phoneE164: string = BUSINESS_PHONE_E164
): string {
  return buildOrderWhatsAppUrl(
    {
      orderId: order.orderId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      deliverySlot: order.deliverySlot,
      items: order.items,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      totalAmount: order.totalAmount,
      notes: order.notes,
    },
    phoneE164
  );
}
