import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Ticket,
  Truck,
  Tag,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export const CartDrawer = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    cartCount,
    subtotal,
    totalMrp,
    productDiscount,
    discountAmount,
    taxAmount,
    deliveryFee,
    finalTotal,
    freeShippingThreshold,
    appliedCoupon,
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
    removeFromCart,
    updateQuantity,
    applyCouponCode,
    removeCoupon,
  } = useCart();

  const toast = useToast();
  const [couponInput, setCouponInput] = useState('');

  if (!isCartOpen) return null;

  const handleContinueShopping = () => {
    setIsCartOpen(false);
    navigate('/products');
  };

  const freeDeliveryThreshold = Number(freeShippingThreshold || 999);
  const progressPercent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));
  const amountLeftForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);

  const handleApplyCoupon = async (e) => {
    e?.preventDefault();
    if (!couponInput.trim()) {
      toast.error('Please enter a privilege code');
      return;
    }
    const success = await applyCouponCode(couponInput);
    if (success) setCouponInput('');
  };

  const hasStockConflict = cartItems.some(
    (item) => typeof item.availableStock === 'number' && item.quantity > item.availableStock
  );

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      toast.info('Your shopping bag is empty.');
      return;
    }
    if (hasStockConflict) {
      toast.error('Some items exceed available stock. Please adjust quantities in your bag.');
      return;
    }
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-slateText-main/55 backdrop-blur-sm animate-fade-in flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setIsCartOpen(false);
        }
      }}
    >
      <div
        className="relative w-full max-w-md bg-[#FCF9F6] h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-slide-left border-l border-surface-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header */}
        <div className="p-4 sm:p-5 border-b border-surface-border bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 border border-brand-200/70 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-slateText-main leading-tight">Shopping Bag</h3>
              <p className="text-xs text-slateText-muted">{cartCount} {cartCount === 1 ? 'piece' : 'pieces'} selected</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="w-9 h-9 rounded-xl bg-surface-bg hover:bg-surface-muted border border-surface-border text-slateText-main flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Free Delivery Progress */}
        <div className="bg-surface-blush/60 px-4 py-3 border-b border-surface-border shrink-0">
          <div className="flex items-center justify-between text-xs font-medium text-slateText-main mb-1.5">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-brand-600" />
              {amountLeftForFreeDelivery === 0 || appliedCoupon?.isFreeDelivery ? (
                <span className="text-emeraldGreen-700 font-semibold">Complimentary Express Delivery Unlocked</span>
              ) : (
                <span>Add ₹{amountLeftForFreeDelivery} more for <strong className="text-brand-700">Complimentary Delivery</strong></span>
              )}
            </span>
            <span className="text-[11px] font-semibold text-brand-700">{appliedCoupon?.isFreeDelivery ? '100%' : `${progressPercent}%`}</span>
          </div>
          <div className="w-full bg-white h-1.5 rounded-full overflow-hidden border border-surface-border">
            <div
              className={`h-full transition-all duration-300 ${
                progressPercent >= 100 || appliedCoupon?.isFreeDelivery ? 'bg-emeraldGreen-500' : 'bg-brand-500'
              }`}
              style={{ width: appliedCoupon?.isFreeDelivery ? '100%' : `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 3. Items List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {cartItems.length === 0 ? (
            <div className="text-center py-16 space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-serif text-xl font-medium text-slateText-main">Your Bag is Empty</h4>
                <p className="text-xs text-slateText-muted mt-1">Explore our curated couture and ready-to-wear edits.</p>
              </div>
              <button
                type="button"
                onClick={handleContinueShopping}
                className="px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs tracking-[0.16em] uppercase transition-all inline-flex items-center justify-center gap-2 mx-auto cursor-pointer"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            cartItems.map((item) => {
              const itemKey = `${item.id || item._id}-${item.size || 'M'}`;
              return (
                <div
                  key={itemKey}
                  className="p-3.5 rounded-xl bg-white border border-surface-border shadow-soft-sm flex gap-3.5 items-center relative"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 rounded-lg object-cover bg-surface-muted shrink-0 border border-surface-border"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-semibold text-slateText-main truncate">{item.name}</h4>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromCart(item.id || item._id, item.size);
                        }}
                        className="text-slateText-muted hover:text-roseDanger-600 p-1 rounded-lg hover:bg-roseDanger-50 transition-colors cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-surface-bg text-slateText-main border border-surface-border">
                        Size: {item.size}
                      </span>
                      {item.color && item.color !== 'Default' && (
                        <span className="text-[10px] text-slateText-muted font-medium">
                          {item.color}
                        </span>
                      )}
                      {typeof item.availableStock === 'number' && item.quantity > item.availableStock && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-roseDanger-50 text-roseDanger-700 border border-roseDanger-200">
                          Only {item.availableStock} left
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1.5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-bold text-slateText-main">₹{item.price}</span>
                        {item.originalPrice > item.price && (
                          <span className="text-[11px] text-slateText-muted line-through">₹{item.originalPrice}</span>
                        )}
                      </div>

                      <div className="flex items-center border border-surface-border rounded-lg bg-surface-bg overflow-hidden">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQuantity(item.id || item._id, item.size, -1);
                          }}
                          className="px-2.5 py-1.5 hover:bg-white text-slateText-main transition-colors cursor-pointer flex items-center justify-center"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-slateText-main select-none">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={typeof item.availableStock === 'number' && item.quantity >= item.availableStock}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQuantity(item.id || item._id, item.size, 1);
                          }}
                          className="px-2.5 py-1.5 hover:bg-white text-slateText-main transition-colors cursor-pointer flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 4. Summary & Checkout */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-surface-border bg-white space-y-3.5 shrink-0">
            {appliedCoupon ? (
              <div className="p-2.5 rounded-xl bg-emeraldGreen-50 border border-emeraldGreen-500/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-emeraldGreen-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  Code <strong>{appliedCoupon.code}</strong> Applied (-₹{discountAmount || (appliedCoupon.isFreeDelivery ? 'Free Ship' : 'Discount')})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-xs text-roseDanger-600 font-semibold hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1 min-w-0">
                    <Ticket className="w-3.5 h-3.5 text-slateText-muted absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Enter privilege / promo code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-surface-bg border border-surface-border text-xs font-semibold uppercase outline-none focus:border-brand-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slateText-main hover:bg-brand-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              </div>
            )}

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slateText-muted">
                <span>Total MRP</span>
                <span>₹{totalMrp}</span>
              </div>
              {productDiscount > 0 && (
                <div className="flex justify-between text-emeraldGreen-600 font-medium">
                  <span>Atelier Savings</span>
                  <span>-₹{productDiscount}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-emeraldGreen-600 font-medium">
                  <span>Privilege Discount</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-slateText-muted">
                <span>Estimated GST Tax</span>
                <span>₹{taxAmount || 0}</span>
              </div>
              <div className="flex justify-between text-slateText-muted">
                <span>Express Delivery</span>
                <span>
                  {deliveryFee === 0 ? (
                    <strong className="text-emeraldGreen-600 uppercase font-semibold">Complimentary</strong>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>
              <div className="pt-2 border-t border-surface-border flex justify-between text-sm font-bold text-slateText-main">
                <span>Estimated Total</span>
                <span className="text-base text-brand-700">₹{finalTotal}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 px-4 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-all shadow-brand-glow cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
