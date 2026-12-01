export interface PacketVariant {
  id: string;
  label: string;
  weightGrams: number;
  price: number;
  servingsHint: string;
}

export interface Product {
  id: string;
  name: string;
  tamilSubtitle: string;
  category: 'idli' | 'dosa' | 'millet';
  description: string;
  ingredients: string;
  shelfLife: string;
  imageUrl: string;
  variants: PacketVariant[];
}

export interface CartSelection {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type DeliverySlot =
  | 'Morning (6:00 AM - 9:00 AM)'
  | 'Evening (4:30 PM - 7:30 PM)';

export interface ChannelDispatchResult {
  id: 'telegram' | 'webhook' | 'resend';
  label: string;
  status: 'sent' | 'failed' | 'not_configured';
  detail: string;
}

export interface NotificationDispatchStatus {
  delivered: boolean;
  configuredChannelsCount: number;
  channels: ChannelDispatchResult[];
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliverySlot: DeliverySlot;
  notes: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  notificationStatus: NotificationDispatchStatus;
}

export interface StoreConfigMeta {
  businessName: string;
  contactNumber: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  deliverySlots: DeliverySlot[];
}

export interface NotificationChannelConfig {
  id: 'telegram' | 'webhook' | 'resend';
  label: string;
  configured: boolean;
  requiredEnvVars: string[];
  setupSummary: string;
}
