import { useState } from 'react';
import { Check, Minus, Pencil, Plus, ShoppingBag } from 'lucide-react';
import type { CartSelection, Product } from '../types';
import { formatINR } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';

interface ProductsSectionProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  cart: CartSelection[];
  onAddToCart: (productId: string, variantId: string, qty: number) => void;
  onUpdateCartQuantity: (productId: string, variantId: string, qty: number) => void;
  onOpenOwnerEditor: () => void;
  onRetryLoad: () => void;
}

export function ProductsSection({
  products,
  loading,
  error,
  cart,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenOwnerEditor,
  onRetryLoad,
}: ProductsSectionProps) {
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [recentlyAddedKey, setRecentlyAddedKey] = useState<string | null>(null);

  const getActiveVariantId = (product: Product): string => {
    const chosen = selectedVariants[product.id];
    if (chosen && product.variants.some((v) => v.id === chosen)) {
      return chosen;
    }
    const oneKg = product.variants.find((v) => v.weightGrams === 1000);
    return oneKg?.id ?? product.variants[0]?.id ?? '';
  };

  const getCartQuantity = (productId: string, variantId: string): number => {
    return (
      cart.find((item) => item.productId === productId && item.variantId === variantId)
        ?.quantity ?? 0
    );
  };

  const handleQuickAdd = (productId: string, variantId: string) => {
    onAddToCart(productId, variantId, 1);
    const key = `${productId}:${variantId}`;
    setRecentlyAddedKey(key);
    window.setTimeout(() => {
      setRecentlyAddedKey((curr) => (curr === key ? null : curr));
    }, 1200);
  };

  return (
    <section id="products" className="py-16 lg:py-24 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 lg:mb-12">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#8C560D] mb-2">
              Daily Stone-Ground Varieties
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#151C18] text-balance">
              Fresh Idli &amp; Dosa Batter Catalog
            </h2>
            <p className="mt-3 text-base text-[#535852] leading-relaxed">
              Choose your preferred batter and packet size. Packed hygienically in
              food-grade pouches immediately after natural fermentation.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenOwnerEditor}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg border border-[#D8CEBC] bg-white text-xs sm:text-sm font-medium text-[#3C423E] hover:border-[#8C560D] hover:text-[#0F3224] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3224]"
          >
            <Pencil className="w-3.5 h-3.5 text-[#8C560D]" aria-hidden="true" />
            <span>Edit Prices (Owner)</span>
          </button>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-xl border border-[#E7E1D5] bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EFEAE0]" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-28 bg-[#EFEAE0] rounded" />
                  <div className="h-6 w-48 bg-[#EFEAE0] rounded" />
                  <div className="h-14 w-full bg-[#F4F0E8] rounded" />
                  <div className="h-10 w-full bg-[#EFEAE0] rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-6 text-center max-w-lg mx-auto">
            <p className="text-sm font-medium text-red-900 mb-3">{error}</p>
            <button
              type="button"
              onClick={onRetryLoad}
              className="px-4 py-2 rounded-lg bg-[#0F3224] text-[#FBF9F5] text-sm font-medium hover:bg-[#0A2218] transition-colors cursor-pointer"
            >
              Retry Loading Products
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {products.map((product) => {
              const activeVariantId = getActiveVariantId(product);
              const activeVariant =
                product.variants.find((v) => v.id === activeVariantId) ??
                product.variants[0];
              const inCartQty = activeVariant
                ? getCartQuantity(product.id, activeVariant.id)
                : 0;
              const justAdded =
                activeVariant &&
                recentlyAddedKey === `${product.id}:${activeVariant.id}`;

              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#E7E1D5] rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:border-[#C6923A]/70 hover:shadow-md transition-all duration-150"
                >
                  <div className="aspect-[4/3] bg-[#F4F0E8] overflow-hidden">
                    <SafeImage
                      src={product.imageUrl}
                      alt={`${product.name} — ${product.tamilSubtitle}`}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    {/* Unboxed metadata kicker */}
                    <p className="text-xs text-[#8C560D] font-medium mb-1.5">
                      <span>{product.tamilSubtitle}</span>
                      <span aria-hidden="true"> · </span>
                      <span>Zero Soda</span>
                    </p>

                    <h3 className="font-serif text-xl font-semibold text-[#151C18] mb-2">
                      {product.name}
                    </h3>

                    <p className="text-sm text-[#535852] leading-relaxed mb-4">
                      {product.description}
                    </p>

                    <p className="text-xs text-[#535852] mb-5 pb-4 border-b border-[#EFEAE0]">
                      <span className="font-semibold text-[#151C18]">Ingredients: </span>
                      {product.ingredients}
                    </p>

                    {/* Packet Size Selector */}
                    <div className="mb-5">
                      <span className="block text-xs font-medium text-[#535852] mb-2">
                        Select Packet Size
                      </span>
                      <div
                        role="group"
                        aria-label={`Packet sizes for ${product.name}`}
                        className="grid grid-cols-2 gap-2"
                      >
                        {product.variants.map((variant) => {
                          const isSelected = variant.id === activeVariant?.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [product.id]: variant.id,
                                }))
                              }
                              className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium border text-left transition-colors duration-150 whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3224] ${
                                isSelected
                                  ? 'bg-[#0F3224] text-[#FBF9F5] border-[#0F3224]'
                                  : 'bg-[#FBF9F5] text-[#3C423E] border-[#E7E1D5] hover:border-[#C6923A]'
                              }`}
                            >
                              {variant.label} ·{' '}
                              <span className="tabular-nums">{formatINR(variant.price)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Price & Cart Controls pinned to bottom */}
                    {activeVariant && (
                      <div className="mt-auto pt-4 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
                        <div>
                          <div className="text-2xl font-bold text-[#0F3224] tabular-nums">
                            {formatINR(activeVariant.price)}
                          </div>
                          <div className="text-xs text-[#535852]">
                            {activeVariant.servingsHint}
                          </div>
                        </div>

                        {inCartQty > 0 ? (
                          <div className="flex items-center gap-1.5 bg-[#F4F0E8] border border-[#C6923A]/40 rounded-lg p-1">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${product.name} ${activeVariant.label}`}
                              onClick={() =>
                                onUpdateCartQuantity(
                                  product.id,
                                  activeVariant.id,
                                  inCartQty - 1
                                )
                              }
                              className="w-9 h-9 rounded-md bg-white text-[#0F3224] flex items-center justify-center hover:bg-[#FBF9F5] transition-colors cursor-pointer"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span className="w-7 text-center text-sm font-semibold text-[#151C18] tabular-nums">
                              {inCartQty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${product.name} ${activeVariant.label}`}
                              onClick={() =>
                                onUpdateCartQuantity(
                                  product.id,
                                  activeVariant.id,
                                  inCartQty + 1
                                )
                              }
                              className="w-9 h-9 rounded-md bg-[#0F3224] text-[#FBF9F5] flex items-center justify-center hover:bg-[#0A2218] transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickAdd(product.id, activeVariant.id)
                            }
                            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#0F3224] text-[#FBF9F5] border border-[#0F3224] hover:bg-[#0A2218] hover:border-[#C6923A]/70 text-sm font-semibold active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3224]"
                          >
                            {justAdded ? (
                              <>
                                <Check className="w-4 h-4 text-[#E6C47B]" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-4 h-4 text-[#E6C47B]" aria-hidden="true" />
                                <span>Add Packet</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
