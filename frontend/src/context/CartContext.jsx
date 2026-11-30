import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { useStore } from './StoreContext';
import { useToast } from './ToastContext';
import api from '../services/api';

const CartContext = createContext(null);

const GUEST_SESSION_STORAGE_KEY = 'laprimora_guest_session';
const LEGACY_CART_KEYS = ['kiaan_cart_items', 'laprimora_wishlist_ids'];

export const CartProvider = ({ children }) => {
  const toast = useToast();
  const { isAuthenticated, initializing: authInitializing } = useAuth();
  const { freeShippingThreshold, defaultShippingCharge } = useStore();

  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [summary, setSummary] = useState({
    itemCount: 0,
    subtotal: 0,
    totalMrp: 0,
    productDiscount: 0,
    discountAmount: 0,
    taxAmount: 0,
    deliveryFee: 0,
    finalTotal: 0,
  });

  const [cartLoading, setCartLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const wasAuthenticatedRef = useRef(isAuthenticated);

  useEffect(() => {
    LEGACY_CART_KEYS.forEach((key) => localStorage.removeItem(key));
  }, []);

  const syncCartState = useCallback((payload) => {
    const cart = payload?.cart || payload;
    if (!cart || typeof cart !== 'object') return;

    if (payload?.guestSessionId) {
      localStorage.setItem(GUEST_SESSION_STORAGE_KEY, payload.guestSessionId);
    }

    const normalizedItems = (cart.items || []).map((item) => ({
      ...item,
      id: item.productId || item.id,
      _id: item.productId || item._id,
      cartItemId: item.cartItemId || item.id,
    }));

    setCartItems(normalizedItems);
    setAppliedCoupon(cart.appliedCoupon || null);
    setSummary({
      itemCount: Number(cart.itemCount ?? normalizedItems.reduce((acc, i) => acc + i.quantity, 0)),
      subtotal: Number(cart.subtotal ?? 0),
      totalMrp: Number(cart.totalMrp ?? 0),
      productDiscount: Number(cart.productDiscount ?? 0),
      discountAmount: Number(cart.discountAmount ?? 0),
      taxAmount: Number(cart.taxAmount ?? 0),
      deliveryFee: Number(cart.deliveryFee ?? 0),
      finalTotal: Number(cart.finalTotal ?? 0),
    });
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      setCartLoading(true);
      const { data } = await api.get('/cart');
      if (data?.success && data.data) {
        syncCartState(data.data);
      }
    } catch {
      // Keep current cart on transient network errors
    } finally {
      setCartLoading(false);
    }
  }, [syncCartState]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      setWishlistIds([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      if (data?.success && data.data?.wishlist) {
        setWishlistItems(data.data.wishlist.items || []);
        setWishlistIds(data.data.wishlist.productIds || []);
      }
    } catch {
      setWishlistItems([]);
      setWishlistIds([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authInitializing) return;

    const initializeCart = async () => {
      const guestSessionId = localStorage.getItem(GUEST_SESSION_STORAGE_KEY);
      if (isAuthenticated && !wasAuthenticatedRef.current && guestSessionId) {
        try {
          const { data } = await api.post('/cart/merge', { guestSessionId });
          if (data?.success && data.data) {
            syncCartState(data.data);
          }
          localStorage.removeItem(GUEST_SESSION_STORAGE_KEY);
        } catch {
          await fetchCart();
        }
      } else {
        await fetchCart();
      }
      wasAuthenticatedRef.current = isAuthenticated;
      await fetchWishlist();
    };

    initializeCart();
  }, [authInitializing, isAuthenticated, fetchCart, fetchWishlist, syncCartState]);

  const addToCart = async (
    product,
    size = 'M',
    color = 'Default',
    quantity = 1,
    { openCart = true } = {}
  ) => {
    if (!product) return null;
    const prodId = product._id || product.id;
    const reqSize = size || product.size || 'M';
    const reqColor = color || 'Default';
    const reqQty = Number(quantity) || 1;

    // Client-side guard against known variant/product stock to prevent 409 conflicts
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const matchedVariant = variants.length
      ? variants.find(
          (v) =>
            v.size === reqSize &&
            (reqColor === 'Default' || v.color === reqColor)
        ) ||
        variants.find((v) => v.size === reqSize) ||
        variants[0]
      : null;

    if (matchedVariant || typeof product.stock === 'number') {
      const available = matchedVariant ? Number(matchedVariant.stock ?? 0) : Number(product.stock ?? 0);
      const effSize = matchedVariant?.size || reqSize;
      const effColor = matchedVariant?.color || reqColor;
      const existingInCart = cartItems.find(
        (ci) =>
          (ci.productId === prodId || ci.id === prodId) &&
          ci.size === effSize &&
          (effColor === 'Default' || ci.color === effColor)
      );
      const currentQty = existingInCart?.quantity || 0;
      if (available <= 0) {
        toast.error(`${product.name} (${effSize}) is currently out of stock`);
        return null;
      }
      if (currentQty + reqQty > available) {
        toast.error(
          currentQty > 0
            ? `Only ${available} unit(s) available for ${product.name} (${effSize}) — you already have ${currentQty} in your bag`
            : `Only ${available} unit(s) available for ${product.name} (${effSize})`
        );
        return null;
      }
    }

    try {
      const { data } = await api.post('/cart/items', {
        productId: prodId,
        variantId: matchedVariant?.id || undefined,
        size: reqSize,
        color: reqColor,
        quantity: reqQty,
      });

      if (data?.success && data.data) {
        syncCartState(data.data);
        toast.success(`Added ${product.name} (${reqSize}) to your bag`);
        if (openCart) {
          setIsCartOpen(true);
        }
        return data.data.cart;
      }
    } catch (err) {
      if (err?.response?.status === 409) {
        await fetchCart();
      }
      toast.error(err?.response?.data?.message || 'Unable to add item to bag');
    }
    return null;
  };

  const resolveCartItemId = (itemIdOrProductId, size) => {
    const match = cartItems.find(
      (item) =>
        item.cartItemId === itemIdOrProductId ||
        ((item.productId === itemIdOrProductId || item.id === itemIdOrProductId) &&
          (!size || item.size === size))
    );
    return match?.cartItemId || itemIdOrProductId;
  };

  const removeFromCart = async (itemIdOrProductId, size) => {
    const targetId = resolveCartItemId(itemIdOrProductId, size);
    try {
      const { data } = await api.delete(`/cart/items/${targetId}`);
      if (data?.success && data.data) {
        syncCartState(data.data);
        toast.info('Removed item from your bag');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to remove item');
    }
  };

  const updateQuantity = async (itemIdOrProductId, size, delta) => {
    const target = cartItems.find(
      (item) =>
        item.cartItemId === itemIdOrProductId ||
        ((item.productId === itemIdOrProductId || item.id === itemIdOrProductId) &&
          (!size || item.size === size))
    );
    if (!target) return;

    const nextQty = target.quantity + delta;
    if (nextQty <= 0) {
      await removeFromCart(target.cartItemId, target.size);
      return;
    }

    try {
      const { data } = await api.patch(`/cart/items/${target.cartItemId}`, {
        quantity: nextQty,
      });
      if (data?.success && data.data) {
        syncCartState(data.data);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update quantity');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart');
      if (data?.success && data.data) {
        syncCartState(data.data);
      } else {
        setCartItems([]);
        setAppliedCoupon(null);
      }
    } catch {
      setCartItems([]);
      setAppliedCoupon(null);
    }
  };

  const toggleWishlist = async (productOrId) => {
    const prodId = typeof productOrId === 'string' ? productOrId : productOrId?._id || productOrId?.id;
    const prodName = typeof productOrId === 'object' ? productOrId?.name : 'Piece';
    if (!prodId) return false;

    if (!isAuthenticated) {
      toast.info('Please sign in to save pieces to your wishlist');
      return false;
    }

    const exists = wishlistIds.includes(prodId);
    try {
      if (exists) {
        const { data } = await api.delete(`/wishlist/items/${prodId}`);
        if (data?.success && data.data?.wishlist) {
          setWishlistItems(data.data.wishlist.items || []);
          setWishlistIds(data.data.wishlist.productIds || []);
        }
        toast.info(`Removed ${prodName} from your wishlist`);
        return false;
      }

      const { data } = await api.post('/wishlist/items', { productId: prodId });
      if (data?.success && data.data?.wishlist) {
        setWishlistItems(data.data.wishlist.items || []);
        setWishlistIds(data.data.wishlist.productIds || []);
      }
      toast.success(`Saved ${prodName} to your wishlist`);
      return true;
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update wishlist');
      return exists;
    }
  };

  const applyCouponCode = async (code) => {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) {
      toast.error('Please enter a coupon code');
      return false;
    }

    try {
      const { data } = await api.post('/cart/coupon', { code: clean });
      if (data?.success && data.data) {
        syncCartState(data.data);
        toast.success(`Code ${clean} applied!`);
        return true;
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || `Code "${clean}" is invalid or ineligible`);
    }
    return false;
  };

  const removeCoupon = async () => {
    try {
      const { data } = await api.post('/cart/coupon', { code: '' });
      if (data?.success && data.data) {
        syncCartState(data.data);
      } else {
        setAppliedCoupon(null);
      }
      toast.info('Promo code removed');
    } catch {
      setAppliedCoupon(null);
    }
  };

  const threshold = Number(freeShippingThreshold || 999);
  const subtotal = summary.subtotal;
  const deliveryFee =
    cartItems.length === 0
      ? 0
      : Number(
          summary.deliveryFee ?? (subtotal >= threshold ? 0 : Number(defaultShippingCharge || 79))
        );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount: summary.itemCount,
        cartLoading,
        totalMrp: summary.totalMrp,
        productDiscount: summary.productDiscount,
        subtotal,
        discountAmount: summary.discountAmount,
        taxAmount: summary.taxAmount,
        deliveryFee,
        finalTotal: summary.finalTotal,
        freeShippingThreshold: threshold,
        appliedCoupon,
        wishlistIds,
        wishlistItems,
        wishlistCount: wishlistIds.length,
        toggleWishlist,
        fetchWishlist,
        fetchCart,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        quickViewProduct,
        setQuickViewProduct,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCouponCode,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
