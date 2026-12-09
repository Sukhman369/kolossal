/* eslint-disable @typescript-eslint/no-explicit-any */
import { CommerceAdapter, Product, Cart, CartItem } from './types';
import { MOCK_PRODUCTS } from './mock-data';
import { medusaSdk } from './medusa-client';

export class MedusaCommerceAdapter implements CommerceAdapter {
  private publishableApiKey: string;
  private defaultRegionId: string | undefined = undefined;

  constructor() {
    this.publishableApiKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || 'pk_d1d4eb809e191e41c5af08410e2e8b11214cdf8876e907fe3db4ed1cbd58c5d0';
  }

  private async getRegionId(): Promise<string | undefined> {
    if (this.defaultRegionId) return this.defaultRegionId;
    try {
      const { regions } = await medusaSdk.store.region.list({ limit: 1 });
      if (regions && regions.length > 0) {
        this.defaultRegionId = regions[0].id;
        return this.defaultRegionId;
      }
    } catch {
      // Fallback if region retrieval fails
    }
    return undefined;
  }

  private mapMedusaProduct(p: any): Product {
    const firstVariant = p.variants?.[0];
    const rawPrice = firstVariant?.calculated_price?.calculated_amount ?? firstVariant?.prices?.[0]?.amount ?? 5490;
    const currency = (firstVariant?.calculated_price?.currency_code || firstVariant?.prices?.[0]?.currency_code || 'INR').toUpperCase();
    const rawOriginalPrice = firstVariant?.calculated_price?.original_amount;
    const metadataCompareAt = p.metadata?.compare_at_price ?? p.metadata?.compareAtPrice;
    const compareAtAmount =
      typeof rawOriginalPrice === 'number' && rawOriginalPrice > rawPrice
        ? rawOriginalPrice
        : metadataCompareAt !== undefined && Number(metadataCompareAt) > rawPrice
        ? Number(metadataCompareAt)
        : undefined;

    // Dynamically derive sizes and colors from active variants first (so deleted variants never linger in UI)
    const sizeOption = (p.options || []).find((o: any) => o.title?.toLowerCase() === 'size');
    const colorOption = (p.options || []).find((o: any) => o.title?.toLowerCase() === 'color');
    const variantSizes = Array.from(
      new Set(p.variants?.flatMap((v: any) => v.options?.filter((o: any) => (o.option?.title || o.title)?.toLowerCase() === 'size').map((o: any) => o.value)) || [])
    ) as string[];
    const variantColors = Array.from(
      new Set(p.variants?.flatMap((v: any) => v.options?.filter((o: any) => (o.option?.title || o.title)?.toLowerCase() === 'color').map((o: any) => o.value)) || [])
    ) as string[];

    const derivedSizes = variantSizes.length > 0 ? variantSizes : (sizeOption?.values?.map((v: any) => v.value) || []) as string[];
    const derivedColors = variantColors.length > 0 ? variantColors : (colorOption?.values?.map((v: any) => v.value) || []) as string[];

    const finalSizes = (p.metadata?.sizes as string[]) || (derivedSizes.length > 0 ? derivedSizes : ['S', 'M', 'L', 'XL']);
    const finalColors = (p.metadata?.colors as string[]) || (derivedColors.length > 0 ? derivedColors : undefined);

    const images = (p.images && p.images.length > 0)
      ? p.images.map((img: any) => ({
          url: img.url,
          altText: p.title,
        }))
      : p.thumbnail
      ? [{ url: p.thumbnail, altText: p.title }]
      : [{ url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1200&auto=format&fit=crop', altText: p.title }];

    return {
      id: p.id,
      handle: p.handle,
      title: p.title,
      subtitle: p.subtitle || p.collection?.title || (p.categories?.[0]?.name),
      description: p.description || '',
      price: {
        amount: rawPrice,
        currencyCode: currency,
      },
      compareAtPrice: compareAtAmount
        ? {
            amount: compareAtAmount,
            currencyCode: currency,
          }
        : undefined,
      category: p.collection?.title || (p.categories?.[0]?.name) || p.type?.value || 'Streetwear',
      tags: (p.tags || []).map((t: any) => t.value || t),
      badge: (p.metadata?.badge as string) || undefined,
      model3dUrl: (p.metadata?.model_3d_url as string) || undefined,
      images,
      variants: (p.variants || []).map((v: any) => ({
        id: v.id,
        title: v.title,
        availableForSale: Boolean(v.allow_backorder) || v.manage_inventory === false || v.inventory_quantity === undefined || v.inventory_quantity > 0,
        price: {
          amount: v.calculated_price?.calculated_amount ?? v.prices?.[0]?.amount ?? rawPrice,
          currencyCode: currency,
        },
        selectedOptions: (v.options || []).map((opt: any) => ({
          name: opt.option?.title || opt.title || 'Option',
          value: opt.value || '',
        })),
      })),
      colors: finalColors,
      sizes: finalSizes,
    };
  }

  private mapMedusaCart(cart: any): Cart {
    const currencyCode = (cart.currency_code || 'INR').toUpperCase();
    const items: CartItem[] = (cart.items || []).map((item: any) => {
      const unitPrice = item.unit_price ?? item.unit_total ?? item.price ?? 0;
      return {
        id: item.id,
        productId: item.product_id || item.variant?.product_id || '',
        variantId: item.variant_id || item.variant?.id || '',
        title: item.title || item.product_title || 'Item',
        variantTitle: item.variant_title || item.variant?.title || 'Standard',
        quantity: item.quantity,
        price: {
          amount: unitPrice,
          currencyCode,
        },
        image: item.thumbnail || item.variant?.product?.thumbnail || item.variant?.product?.images?.[0]?.url || item.metadata?.image,
        size: item.metadata?.size || item.variant?.title,
        color: item.metadata?.color,
      };
    });

    const itemsSubtotal = items.reduce((sum, it) => sum + it.price.amount * it.quantity, 0);
    const subtotalAmount = cart.item_subtotal ?? itemsSubtotal;
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: cart.id,
      items,
      subtotal: {
        amount: subtotalAmount,
        currencyCode,
      },
      itemCount,
      checkoutUrl: '/checkout',
    };
  }

  async getProducts(options?: { limit?: number; collection?: string }): Promise<Product[]> {
    const isDev = process.env.NODE_ENV === 'development';

    if (!this.publishableApiKey) {
      return isDev ? MOCK_PRODUCTS.slice(0, options?.limit || 100) : [];
    }

    try {
      const region_id = await this.getRegionId();
      const queryParams: any = {
        limit: options?.limit || 100,
      };

      if (region_id) {
        queryParams.region_id = region_id;
        queryParams.fields = '+metadata,*variants,*variants.calculated_price,*variants.options,*variants.options.option,*images,*categories,*collection,*options,*options.values';
      } else {
        queryParams.fields = '+metadata,*variants,*variants.options,*variants.options.option,*images,*categories,*collection,*options,*options.values';
      }

      const response = await medusaSdk.store.product.list(queryParams);

      // In production: never fall back to mock data — show real empty state
      // In development: fall back to mocks so local dev works without a running backend
      if (!response?.products || response.products.length === 0) {
        return isDev ? MOCK_PRODUCTS.slice(0, options?.limit || 12) : [];
      }

      return response.products.map((p: any) => this.mapMedusaProduct(p));
    } catch (err) {
      if (isDev) {
        console.warn('[Medusa Adapter] getProducts failed, using mock data:', err);
        return MOCK_PRODUCTS.slice(0, options?.limit || 12);
      }
      console.error('[Medusa Adapter] getProducts failed in production:', err);
      return [];
    }
  }

  async getProductByHandle(handle: string): Promise<Product | null> {
    const isDev = process.env.NODE_ENV === 'development';

    if (!this.publishableApiKey) {
      if (isDev) {
        const products = await this.getProducts();
        return products.find((p) => p.handle === handle) || null;
      }
      return null;
    }

    try {
      const region_id = await this.getRegionId();
      const queryParams: any = {
        handle,
      };

      if (region_id) {
        queryParams.region_id = region_id;
        queryParams.fields = '+metadata,*variants,*variants.calculated_price,*variants.options,*variants.options.option,*images,*categories,*collection,*options,*options.values';
      } else {
        queryParams.fields = '+metadata,*variants,*variants.options,*variants.options.option,*images,*categories,*collection,*options,*options.values';
      }

      const response = await medusaSdk.store.product.list(queryParams);

      if (response?.products && response.products.length > 0) {
        return this.mapMedusaProduct(response.products[0]);
      }

      return null;
    } catch (err) {
      if (isDev) {
        console.warn('[Medusa Adapter] getProductByHandle failed, using mock data:', err);
        const products = await this.getProducts();
        return products.find((p) => p.handle === handle) || null;
      }
      console.error('[Medusa Adapter] getProductByHandle failed in production:', err);
      return null;
    }
  }

  async createCart(): Promise<Cart> {
    try {
      if (this.publishableApiKey) {
        const region_id = await this.getRegionId();
        const { cart } = await medusaSdk.store.cart.create(region_id ? { region_id } : {});
        if (cart) {
          return this.mapMedusaCart(cart);
        }
      }
    } catch {
      // Fallback to local memory cart if Medusa server is offline
    }

    return {
      id: 'medusa_cart_local_' + Math.random().toString(36).substring(7),
      items: [],
      subtotal: { amount: 0, currencyCode: 'INR' },
      itemCount: 0,
      checkoutUrl: '/checkout',
    };
  }

  async addToCart(cartId: string, item: Omit<CartItem, 'id'>): Promise<Cart> {
    try {
      if (this.publishableApiKey) {
        let activeCartId = cartId;
        if (!activeCartId || activeCartId === 'cart_local' || activeCartId.startsWith('medusa_cart_local_') || !activeCartId.startsWith('cart_01')) {
          const created = await this.createCart();
          activeCartId = created.id;
        }

        if (activeCartId && activeCartId.startsWith('cart_01')) {
          const { cart } = await medusaSdk.store.cart.createLineItem(activeCartId, {
            variant_id: item.variantId,
            quantity: item.quantity,
            metadata: {
              size: item.size,
              color: item.color,
              image: item.image,
            },
          });
          if (cart) {
            return this.mapMedusaCart(cart);
          }
        }
      }
    } catch (err) {
      console.warn('[Medusa Adapter] addToCart fallback:', err);
    }

    // Local fallback
    const newItem: CartItem = {
      ...item,
      id: 'medusa_item_' + Math.random().toString(36).substring(7),
    };
    return {
      id: cartId || 'medusa_cart_local_' + Math.random().toString(36).substring(7),
      items: [newItem],
      subtotal: {
        amount: item.price.amount * item.quantity,
        currencyCode: item.price.currencyCode,
      },
      itemCount: item.quantity,
      checkoutUrl: '/checkout',
    };
  }

  async removeFromCart(cartId: string, lineItemId: string): Promise<Cart> {
    try {
      if (this.publishableApiKey && cartId && !cartId.startsWith('medusa_cart_local_')) {
        const response = await medusaSdk.store.cart.deleteLineItem(cartId, lineItemId);
        const parentCart = (response as any)?.parent || response;
        if (parentCart) {
          return this.mapMedusaCart(parentCart);
        }
      }
    } catch {
      // Fallback
    }

    return this.createCart();
  }

  async updateCartItemQuantity(cartId: string, lineItemId: string, quantity: number): Promise<Cart> {
    try {
      if (this.publishableApiKey && cartId && !cartId.startsWith('medusa_cart_local_')) {
        const { cart } = await medusaSdk.store.cart.updateLineItem(cartId, lineItemId, {
          quantity,
        });
        if (cart) {
          return this.mapMedusaCart(cart);
        }
      }
    } catch {
      // Fallback
    }

    return this.createCart();
  }
}
