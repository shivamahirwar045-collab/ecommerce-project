import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Megaphone,
  User,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export const MobileNavigation = () => {
  const { user } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const currentRole = user?.role || 'Customer';

  const customerNavItems = [
    { label: 'Shop', path: '/products', icon: ShoppingBag },
    { label: 'Categories', path: '/categories', icon: Layers },
    { label: 'Orders', path: '/orders', icon: Package },
    { label: 'Account', path: '/customer', icon: User },
  ];

  const adminNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Products', path: '/products', icon: ShoppingBag },
    { label: 'Orders', path: '/orders', icon: Package },
    { label: 'Clients', path: '/customers', icon: Users },
    { label: 'Marketing', path: '/campaigns', icon: Megaphone },
  ];

  const navItems = currentRole === 'Customer' ? customerNavItems : adminNavItems;

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-surface-border lg:hidden px-1 sm:px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_16px_rgba(41,35,38,0.05)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-1.5 sm:px-2.5 rounded-xl transition-all duration-150 relative min-w-0 ${
                  isActive
                    ? 'text-brand-600 font-bold'
                    : 'text-slateText-muted hover:text-slateText-main font-medium'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5 mb-0.5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-brand-500 text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight mt-0.5">{item.label}</span>
            </NavLink>
          );
        })}

        {currentRole === 'Customer' && (
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-slateText-muted hover:text-brand-600 transition-all cursor-pointer relative"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 mb-0.5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-brand-500 text-white">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium leading-tight mt-0.5">Bag</span>
          </button>
        )}
      </nav>
    </>
  );
};

export default MobileNavigation;
