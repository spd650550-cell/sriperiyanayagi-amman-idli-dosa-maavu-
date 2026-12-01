import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Lock, Save, X } from 'lucide-react';
import type {
  NotificationChannelConfig,
  OrderRecord,
  Product,
} from '../types';
import { formatINR } from '../utils/whatsapp';

interface OwnerModalProps {
  isOpen: boolean;
  initialTab: 'prices' | 'notifications' | 'orders';
  onClose: () => void;
  products: Product[];
  onProductsUpdated: (nextProducts: Product[]) => void;
}

interface OwnerAuthStatus {
  envPasscodeSet: boolean;
  hasClaimedPasscode: boolean;
  authenticated: boolean;
}

export function OwnerModal({
  isOpen,
  initialTab,
  onClose,
  products,
  onProductsUpdated,
}: OwnerModalProps) {
  const [activeTab, setActiveTab] = useState<'prices' | 'notifications' | 'orders'>(
    initialTab
  );
  // Bearer token kept strictly in React memory (never localStorage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<OwnerAuthStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [priceDrafts, setPriceDrafts] = useState<Record<string, Record<string, string>>>({});
  const [savingProductId, setSavingProductId] = useState<string | null>(null);
  const [priceNotice, setPriceNotice] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);

  const [notificationChannels, setNotificationChannels] = useState<NotificationChannelConfig[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!isOpen) return;

    const initialDrafts: Record<string, Record<string, string>> = {};
    for (const p of products) {
      initialDrafts[p.id] = {};
      for (const v of p.variants) {
        initialDrafts[p.id][v.id] = String(v.price);
      }
    }
    setPriceDrafts(initialDrafts);
    setPriceNotice(null);
    setPriceError(null);
    setAuthError(null);

    fetch('/api/owner/status', {
      headers: ownerToken ? { Authorization: `Bearer ${ownerToken}` } : {},
    })
      .then((res) => res.json())
      .then((data: OwnerAuthStatus) => setAuthStatus(data))
      .catch(() => {});

    fetch('/api/notifications/status')
      .then((res) => res.json())
      .then((data: { channels?: NotificationChannelConfig[] }) => {
        if (Array.isArray(data.channels)) {
          setNotificationChannels(data.channels);
        }
      })
      .catch(() => {});
  }, [isOpen, products, ownerToken]);

  useEffect(() => {
    if (!isOpen || !ownerToken || activeTab !== 'orders') return;
    setOrdersLoading(true);
    fetch('/api/orders', {
      headers: { Authorization: `Bearer ${ownerToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Unauthorized'))))
      .then((data: { orders?: OrderRecord[] }) => {
        setRecentOrders(Array.isArray(data.orders) ? data.orders : []);
      })
      .catch(() => {})
      .finally(() => setOrdersLoading(false));
  }, [isOpen, ownerToken, activeTab]);

  if (!isOpen) return null;

  const isFirstRunSetup =
    authStatus && !authStatus.envPasscodeSet && !authStatus.hasClaimedPasscode;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      const endpoint = isFirstRunSetup ? '/api/owner/claim' : '/api/owner/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setOwnerToken(data.token);
      setPasscodeInput('');
      setAuthStatus((prev) =>
        prev ? { ...prev, hasClaimedPasscode: true, authenticated: true } : prev
      );
    } catch {
      setAuthError('Unable to reach server. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProductPrices = async (productId: string) => {
    if (!ownerToken) return;
    setSavingProductId(productId);
    setPriceNotice(null);
    setPriceError(null);

    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const variantUpdates = product.variants.map((v) => ({
      id: v.id,
      price: Number(priceDrafts[productId]?.[v.id] ?? v.price),
    }));

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/prices`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ variants: variantUpdates }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          setOwnerToken(null);
        }
        setPriceError(data.error || 'Failed to update prices.');
        return;
      }

      const updatedProduct = data.product as Product;
      onProductsUpdated(
        products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
      );
      setPriceNotice(`Updated prices saved for ${updatedProduct.name}.`);
    } catch {
      setPriceError('Network error while saving updated prices.');
    } finally {
      setSavingProductId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Management and Setup Portal"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-[#FBF9F5] rounded-xl border border-[#E7E1D5] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E7E1D5] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#151C18]">
              Owner Management &amp; Notification Setup
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Edit packet prices, review orders, and configure real owner alerts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 bg-white border-b border-[#E7E1D5] flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('prices')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'prices'
                ? 'border-[#0F3224] text-[#0F3224]'
                : 'border-transparent text-stone-600 hover:text-[#151C18]'
            }`}
          >
            Edit Product Prices
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'notifications'
                ? 'border-[#0F3224] text-[#0F3224]'
                : 'border-transparent text-stone-600 hover:text-[#151C18]'
            }`}
          >
            Notification Setup Guide
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'orders'
                ? 'border-[#0F3224] text-[#0F3224]'
                : 'border-transparent text-stone-600 hover:text-[#151C18]'
            }`}
          >
            Submitted Orders
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E7E1D5] bg-white p-5">
                <h3 className="font-serif text-lg font-semibold text-[#151C18] mb-1">
                  Live Notification Channel Status
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed mb-4">
                  Customers always receive an immediate on-screen receipt and a
                  1-tap WhatsApp order link to 9360011560 (plus alternate message-only numbers). To receive automatic
                  background alerts on your phone or email the instant a
                  customer submits the form, configure any of the server-side
                  integrations below using environment secrets.
                </p>

                <div className="space-y-3">
                  {notificationChannels.map((channel) => (
                    <div
                      key={channel.id}
                      className="rounded-lg border border-[#E7E1D5] bg-[#FBF9F5] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="font-semibold text-sm text-[#151C18]">
                          {channel.label}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            channel.configured
                              ? 'text-[#0F3224]'
                              : 'text-amber-800'
                          }`}
                        >
                          {channel.configured
                            ? 'Configured & Active'
                            : 'Not Configured'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed mb-2">
                        {channel.setupSummary}
                      </p>
                      <div className="font-mono text-xs text-stone-700 bg-white border border-[#E7E1D5] rounded px-3 py-2 overflow-x-auto">
                        {channel.requiredEnvVars.map((envVar) => `${envVar}=...`).join('   ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'prices' || activeTab === 'orders') && !ownerToken && (
            <form
              onSubmit={handleAuthSubmit}
              className="bg-white border border-[#E7E1D5] rounded-xl p-6 max-w-md mx-auto space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#F4F0E8] text-[#0F3224] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#151C18]">
                    {isFirstRunSetup
                      ? 'Set Initial Owner Passcode'
                      : 'Owner Sign-In Required'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {isFirstRunSetup
                      ? 'Create a passcode (min. 6 characters) to protect price edits and customer order logs.'
                      : 'Enter your owner passcode to edit packet prices or view submitted orders.'}
                  </p>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
                >
                  {authError}
                </div>
              )}

              <div>
                <label
                  htmlFor="owner-passcode"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  {isFirstRunSetup ? 'Choose Owner Passcode' : 'Owner Passcode'}
                </label>
                <input
                  id="owner-passcode"
                  type="password"
                  required
                  minLength={6}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#0F3224]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 min-h-[44px] rounded-lg bg-[#0F3224] text-white text-sm font-semibold hover:bg-[#0A2218] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {authLoading
                  ? 'Verifying...'
                  : isFirstRunSetup
                    ? 'Save Passcode & Unlock'
                    : 'Unlock Owner Tools'}
              </button>
            </form>
          )}

          {activeTab === 'prices' && ownerToken && (
            <div className="space-y-5">
              {priceNotice && (
                <div className="rounded-lg border border-[#0F3224]/25 bg-[#F2F7F3] px-4 py-3 text-sm text-[#0F3224] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{priceNotice}</span>
                </div>
              )}
              {priceError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                  {priceError}
                </div>
              )}

              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-[#E7E1D5] rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#151C18]">
                        {product.name}
                      </h3>
                      <p className="text-xs text-stone-500">{product.tamilSubtitle}</p>
                    </div>
                    <button
                      type="button"
                      disabled={savingProductId === product.id}
                      onClick={() => handleSaveProductPrices(product.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-lg bg-[#0F3224] text-white text-xs font-semibold hover:bg-[#0A2218] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {savingProductId === product.id ? 'Saving...' : 'Save Prices'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.variants.map((variant) => (
                      <div
                        key={variant.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#E7E1D5] bg-[#FBF9F5] px-3.5 py-2.5"
                      >
                        <label
                          htmlFor={`price-${variant.id}`}
                          className="text-sm font-medium text-stone-800"
                        >
                          {variant.label}
                        </label>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm text-stone-500">₹</span>
                          <input
                            id={`price-${variant.id}`}
                            type="number"
                            min={5}
                            max={10000}
                            value={priceDrafts[product.id]?.[variant.id] ?? variant.price}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [product.id]: {
                                  ...(prev[product.id] ?? {}),
                                  [variant.id]: e.target.value,
                                },
                              }))
                            }
                            className="w-24 px-2.5 py-1.5 rounded-md border border-[#D8CEBC] bg-white text-sm font-semibold text-right tabular-nums focus:outline-none focus:border-[#0F3224]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'orders' && ownerToken && (
            <div className="space-y-4">
              {ordersLoading ? (
                <p className="text-sm text-stone-500 py-8 text-center">
                  Loading submitted orders...
                </p>
              ) : recentOrders.length === 0 ? (
                <div className="bg-white border border-[#E7E1D5] rounded-xl p-8 text-center text-stone-500">
                  <p className="text-sm font-medium text-stone-800">
                    No customer orders submitted yet
                  </p>
                  <p className="text-xs mt-1">
                    Orders placed via the website form appear here with their full itemized breakdown.
                  </p>
                </div>
              ) : (
                recentOrders.map((order) => (
                  <div
                    key={order.orderId}
                    className="bg-white border border-[#E7E1D5] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                      <div>
                        <span className="font-mono text-xs text-stone-500">
                          {order.orderId}
                        </span>
                        <h4 className="font-semibold text-sm text-[#151C18]">
                          {order.customerName} ·{' '}
                          <a
                            href={`tel:+91${order.customerPhone}`}
                            className="text-[#0F3224] underline tabular-nums"
                          >
                            {order.customerPhone}
                          </a>
                        </h4>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-bold text-[#0F3224] tabular-nums">
                          {formatINR(order.totalAmount)}
                        </div>
                        <div className="text-xs text-stone-500">
                          {order.deliverySlot}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-stone-700 space-y-1">
                      {order.items.map((item) => (
                        <div key={`${item.productId}-${item.variantId}`}>
                          • {item.productName} ({item.variantLabel}) × {item.quantity} ={' '}
                          <span className="tabular-nums">{formatINR(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="text-xs text-stone-500 pt-2 border-t border-stone-100 flex flex-wrap justify-between gap-2">
                      <span>Address: {order.deliveryAddress}</span>
                      <span>
                        Alert:{' '}
                        {order.notificationStatus.delivered
                          ? 'Dispatched'
                          : 'Manual WhatsApp/Call Required'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
