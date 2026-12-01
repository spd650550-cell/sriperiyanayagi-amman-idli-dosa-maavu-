import { useCallback, useEffect, useState } from 'react';
import { AboutQualitySection } from './components/AboutQualitySection';
import { ContactFooter } from './components/ContactFooter';
import { CursorEffects } from './components/CursorEffects';
import { DeliveryReviewsSection } from './components/DeliveryReviewsSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OrderDrawer } from './components/OrderDrawer';
import { OrderSection } from './components/OrderSection';
import { OwnerModal } from './components/OwnerModal';
import { ProductsSection } from './components/ProductsSection';
import type {
  CartSelection,
  OrderRecord,
  Product,
  StoreConfigMeta,
} from './types';

const DEFAULT_META: StoreConfigMeta = {
  businessName: 'SRI PERIYANAYAGI AMMAN IDLI AND DOSA MAAVU',
  contactNumber: '9360011560',
  freeDeliveryThreshold: 150,
  deliveryFee: 20,
  deliverySlots: [
    'Morning (6:00 AM - 9:00 AM)',
    'Evening (4:30 PM - 7:30 PM)',
  ],
};

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<StoreConfigMeta>(DEFAULT_META);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartSelection[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<OrderRecord | null>(null);

  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerModalTab, setOwnerModalTab] = useState<'prices' | 'notifications' | 'orders'>('prices');

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError(null);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) {
        throw new Error('Failed to load batter catalog');
      }
      const data = (await response.json()) as {
        products: Product[];
        meta?: StoreConfigMeta;
      };
      setProducts(data.products);
      if (data.meta) {
        setMeta(data.meta);
      }
    } catch {
      setProductsError('Unable to load the batter catalog right now. Please try again.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleAddToCart = (productId: string, variantId: string, qty: number) => {
    setLastConfirmedOrder(null);
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === productId && item.variantId === variantId
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: Math.min(50, item.quantity + qty) }
            : item
        );
      }
      return [...prev, { productId, variantId, quantity: Math.min(50, qty) }];
    });
  };

  const handleUpdateCartQuantity = (
    productId: string,
    variantId: string,
    qty: number
  ) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter(
          (item) => !(item.productId === productId && item.variantId === variantId)
        );
      }
      return prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity: Math.min(50, qty) }
          : item
      );
    });
  };

  const scrollToOrderSection = () => {
    const el = document.getElementById('order');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavbarOrderClick = () => {
    if (cart.length > 0) {
      setDrawerOpen(true);
    } else {
      scrollToOrderSection();
    }
  };

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#151C18]">
      <CursorEffects />
      <Navbar
        totalItemsCount={totalItemsCount}
        onOpenOrderDrawer={handleNavbarOrderClick}
      />

      <main className="flex-1">
        <HeroSection onOrderNowClick={scrollToOrderSection} />

        <ProductsSection
          products={products}
          loading={loadingProducts}
          error={productsError}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          onOpenOwnerEditor={() => {
            setOwnerModalTab('prices');
            setOwnerModalOpen(true);
          }}
          onRetryLoad={loadProducts}
        />

        <AboutQualitySection />

        <DeliveryReviewsSection
          freeDeliveryThreshold={meta.freeDeliveryThreshold}
          deliveryFee={meta.deliveryFee}
        />

        <OrderSection
          products={products}
          cart={cart}
          deliverySlots={meta.deliverySlots}
          freeDeliveryThreshold={meta.freeDeliveryThreshold}
          deliveryFeeAmount={meta.deliveryFee}
          onAddToCart={handleAddToCart}
          onUpdateCartQuantity={handleUpdateCartQuantity}
          onClearCart={() => setCart([])}
          lastConfirmedOrder={lastConfirmedOrder}
          onOrderConfirmed={(order) => setLastConfirmedOrder(order)}
          onResetConfirmation={() => setLastConfirmedOrder(null)}
          onOpenSetupGuide={() => {
            setOwnerModalTab('notifications');
            setOwnerModalOpen(true);
          }}
        />
      </main>

      <ContactFooter
        onOpenOwnerPortal={(tab) => {
          setOwnerModalTab(tab);
          setOwnerModalOpen(true);
        }}
      />

      <OrderDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        products={products}
        cart={cart}
        freeDeliveryThreshold={meta.freeDeliveryThreshold}
        deliveryFeeAmount={meta.deliveryFee}
        onUpdateCartQuantity={handleUpdateCartQuantity}
        onProceedToCheckout={() => {
          setDrawerOpen(false);
          scrollToOrderSection();
        }}
      />

      <OwnerModal
        isOpen={ownerModalOpen}
        initialTab={ownerModalTab}
        onClose={() => setOwnerModalOpen(false)}
        products={products}
        onProductsUpdated={(nextProducts) => setProducts(nextProducts)}
      />
    </div>
  );
}
