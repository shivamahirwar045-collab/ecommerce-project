import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  Sparkles,
  Award,
  Package,
  RotateCcw,
  Ban,
  UserCheck,
  MessageSquareQuote,
  Megaphone,
  Ticket,
  Zap,
  Share2,
  TrendingUp,
  BarChart2,
  PieChart,
  FileText,
  Store,
  CreditCard,
  Truck,
  ShieldCheck,
  ExternalLink,
  Crown,
  ChevronRight,
  ChevronLeft,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { LaPrimoraLogo } from '../common/KiaanLogo';

export const Sidebar = ({ isMobileOpen, setIsMobileOpen, isCollapsed, toggleCollapse }) => {
  const { user, permissionsMap, hasPermission } = useAuth();
  const toast = useToast();
  const location = useLocation();

  const userRole = user?.role || null;

  const [previewRole, setPreviewRole] = React.useState(null);

  const isTestingPreview = userRole === 'Admin' && location.pathname.includes('/settings/users-roles');
  const currentRole = (isTestingPreview && previewRole) ? previewRole : userRole;

  React.useEffect(() => {
    const handleRolePreviewChange = (event) => {
      const nextRole = event?.detail?.role || null;
      setPreviewRole(nextRole);
    };

    window.addEventListener('sidebar-preview-role-changed', handleRolePreviewChange);
    return () => {
      window.removeEventListener('sidebar-preview-role-changed', handleRolePreviewChange);
    };
  }, []);

  const customerNavSections = [
    {
      title: 'MY ACCOUNT',
      items: [
        {
          label: 'My Account Hub',
          desc: 'Orders, Addresses & Credit',
          path: '/customer',
          icon: LayoutDashboard,
          roles: ['Customer']
        },
      ],
    },
    {
      title: 'BOUTIQUE & ORDERS',
      items: [
        {
          label: 'Browse Boutique',
          desc: 'Curated Couture & Ready-to-Wear',
          path: '/products',
          icon: ShoppingBag,
          badge: 'New',
          roles: ['Customer']
        },
        {
          label: 'My Orders',
          desc: 'Live Courier Tracking',
          path: '/orders',
          icon: Package,
          roles: ['Customer']
        },
        {
          label: 'Returns & Exchanges',
          desc: '7-Day Doorstep Exchange',
          path: '/returns',
          icon: RotateCcw,
          roles: ['Customer']
        },
      ],
    },
  ];

  const allNavSections = [
    {
      title: 'ATELIER OVERVIEW',
      items: [
        {
          label: 'Dashboard',
          desc: 'Sales & Boutique Operations',
          path: '/dashboard',
          icon: LayoutDashboard,
          roles: ['Admin', 'Manager', 'Staff']
        },
      ],
    },
    {
      title: 'CATALOG & COLLECTIONS',
      items: [
        {
          label: 'Products',
          desc: 'Manage Stock, Sizes & Pricing',
          path: '/products',
          icon: ShoppingBag,
          roles: ['Admin', 'Manager', 'Staff']
        },
        {
          label: 'Categories',
          desc: 'Ethnic, Western & Couture',
          path: '/categories',
          icon: Layers,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Collections',
          desc: 'Seasonal Editorial Edits',
          path: '/collections',
          icon: Sparkles,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Brands',
          desc: 'Partner Houses & Labels',
          path: '/brands',
          icon: Award,
          roles: ['Admin', 'Manager']
        },
      ],
    },
    {
      title: 'ORDERS & FULFILLMENT',
      items: [
        {
          label: 'All Orders',
          desc: 'Packing, Invoices & Dispatch',
          path: '/orders',
          icon: Package,
          roles: ['Admin', 'Manager', 'Staff']
        },
        {
          label: 'Returns',
          desc: 'Size Exchanges & RMA',
          path: '/returns',
          icon: RotateCcw,
          roles: ['Admin', 'Manager', 'Staff']
        },
        {
          label: 'Cancellations',
          desc: 'Refunds & Auto-Restock',
          path: '/cancellations',
          icon: Ban,
          roles: ['Admin', 'Manager', 'Staff']
        },
      ],
    },
    {
      title: 'CLIENTELE & REVIEWS',
      items: [
        {
          label: 'Segments',
          desc: 'VIP & Loyalty Cohorts',
          path: '/customer-segments',
          icon: UserCheck,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Reviews',
          desc: 'Client Feedback Moderation',
          path: '/reviews',
          icon: MessageSquareQuote,
          roles: ['Admin', 'Manager']
        },
      ],
    },
    {
      title: 'MARKETING & CAMPAIGNS',
      items: [
        {
          label: 'Campaigns',
          desc: 'WhatsApp & Editorial Blasts',
          path: '/campaigns',
          icon: Megaphone,
          badge: 'Live',
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Coupons',
          desc: 'Privilege Codes (FESTIVE20)',
          path: '/coupons',
          icon: Ticket,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Flash Sale',
          desc: 'Private Limited-Time Offers',
          path: '/flash-sale',
          icon: Zap,
          badge: 'Live',
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Affiliates',
          desc: 'Stylist & Creator Referrals',
          path: '/affiliates',
          icon: Share2,
          roles: ['Admin', 'Manager']
        },
      ],
    },
    {
      title: 'ANALYTICS & REPORTS',
      items: [
        {
          label: 'Sales Analytics',
          desc: 'Revenue Growth & Margins',
          path: '/analytics/sales',
          icon: TrendingUp,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Product Analytics',
          desc: 'Bestsellers & Inventory Velocity',
          path: '/analytics/products',
          icon: BarChart2,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Customer Analytics',
          desc: 'Retention & Average Order Value',
          path: '/analytics/customers',
          icon: PieChart,
          roles: ['Admin', 'Manager']
        },
        {
          label: 'Reports',
          desc: 'GST, Tax & Financial Exports',
          path: '/reports',
          icon: FileText,
          roles: ['Admin']
        },
      ],
    },
    {
      title: 'BOUTIQUE SETTINGS',
      items: [
        {
          label: 'Store Settings',
          desc: 'Brand Profile, Contact & Currency',
          path: '/settings/store',
          icon: Store,
          roles: ['Admin']
        },
        {
          label: 'Payment',
          desc: 'UPI, Cards & COD Gateway',
          path: '/settings/payment',
          icon: CreditCard,
          roles: ['Admin']
        },
        {
          label: 'Shipping',
          desc: 'Courier Rates & Free Over ₹999',
          path: '/settings/shipping',
          icon: Truck,
          roles: ['Admin']
        },
        {
          label: 'Users & Roles',
          desc: 'Atelier Team Permissions',
          path: '/settings/users-roles',
          icon: ShieldCheck,
          roles: ['Admin']
        },
      ],
    },
  ];

  const isItemVisible = (item) => {
    if (!currentRole) return false;
    if (currentRole === 'Customer') {
      if (item.path === '/customer') return true;
      if (permissionsMap && permissionsMap[item.path]) {
        return permissionsMap[item.path].includes('Customer');
      }
      return item.roles && item.roles.includes('Customer');
    }
    if (permissionsMap && permissionsMap[item.path]) {
      return permissionsMap[item.path].includes(currentRole);
    }
    if (!isTestingPreview) {
      return hasPermission(item.path);
    }
    return !item.roles || item.roles.includes(currentRole);
  };

  const navSections = !currentRole
    ? []
    : currentRole === 'Customer'
    ? customerNavSections
        .map((section) => ({
          ...section,
          items: section.items.filter(isItemVisible),
        }))
        .filter((section) => section.items.length > 0)
    : allNavSections
        .map((section) => ({
          ...section,
          items: section.items.filter(isItemVisible),
        }))
        .filter((section) => section.items.length > 0);

  const handleUpgradeClick = () => {
    toast.success('La Primorà Atelier Suite Active — Unlimited Collections & Priority Dispatch Ready.');
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slateText-main/40 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-[#FAF5F4] border-r border-surface-border shadow-[4px_0_24px_rgba(41,35,38,0.04)] transition-all duration-300 ease-in-out lg:translate-x-0 ${
          isCollapsed ? 'w-24' : 'w-72'
        } ${isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}
        aria-label="Sidebar Navigation"
      >
        {/* Collapse Toggle */}
        <button
          type="button"
          onClick={toggleCollapse}
          className="hidden lg:flex items-center justify-center absolute -right-3.5 top-[18px] z-50 w-7 h-7 rounded-full bg-white hover:bg-brand-50 text-slateText-muted hover:text-brand-600 border border-surface-border shadow-soft-sm transition-all cursor-pointer active:scale-95"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Official Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-surface-border shrink-0 bg-[#FAF5F4] ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <NavLink
            to={currentRole === 'Customer' ? '/customer' : '/dashboard'}
            className="flex items-center justify-center shrink-0 min-w-0"
          >
            <LaPrimoraLogo size={isCollapsed ? 'xs' : 'sidebar'} />
          </NavLink>

          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slateText-muted hover:text-slateText-main hover:bg-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5 scrollbar-none">
          {navSections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-1">
              {section.title && !isCollapsed && (
                <p className="px-3 text-[10px] font-bold text-slateText-muted tracking-[0.14em] uppercase">
                  {section.title}
                </p>
              )}
              {isCollapsed && sIdx > 0 && (
                <div className="w-6 h-[1px] bg-surface-border mx-auto my-2" />
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileOpen(false)}
                      title={isCollapsed ? `${item.label} (${item.desc})` : undefined}
                      className={`flex items-center rounded-xl transition-all duration-150 group ${
                        isCollapsed
                          ? 'justify-center p-2.5'
                          : 'justify-between px-3 py-2'
                      } ${
                        isActive
                          ? 'bg-brand-100/80 text-brand-700 border border-brand-200/80 shadow-soft-sm font-semibold'
                          : 'text-slateText-muted hover:text-slateText-main hover:bg-white/90 border border-transparent'
                      }`}
                    >
                      <div className={`flex items-center gap-3 min-w-0 ${isCollapsed ? 'justify-center' : ''}`}>
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 border ${
                            isActive
                              ? 'bg-brand-500 text-white border-brand-500 shadow-soft-sm'
                              : 'bg-white text-slateText-muted border-surface-border group-hover:border-brand-200 group-hover:text-brand-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        {!isCollapsed && (
                          <div className="flex flex-col min-w-0">
                            <span className={`text-xs leading-snug truncate ${isActive ? 'font-bold text-brand-700' : 'font-semibold text-slateText-main'}`}>
                              {item.label}
                            </span>
                            {item.desc && (
                              <span className={`text-[10px] leading-tight truncate mt-0.5 ${isActive ? 'text-brand-600/80' : 'text-slateText-muted'}`}>
                                {item.desc}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {!isCollapsed && item.badge && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ml-1.5 ${
                            isActive
                              ? 'bg-white text-brand-700 border border-brand-200'
                              : item.badge === 'Live'
                              ? 'bg-emeraldGreen-50 text-emeraldGreen-600 border border-emeraldGreen-500/20'
                              : 'bg-white text-brand-600 border border-surface-border'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Quick Storefront Link & Atelier Badge */}
        <div className="p-2.5 border-t border-surface-border shrink-0 bg-[#FAF5F4] space-y-2">
          {!isCollapsed && (
            <Link
              to="/"
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-brand-50 border border-surface-border text-xs font-semibold text-slateText-main hover:text-brand-700 transition-colors"
            >
              <span>Visit Public Storefront</span>
              <ExternalLink className="w-3.5 h-3.5 text-brand-500" />
            </Link>
          )}

          {currentRole === 'Customer' ? (
            <div
              onClick={() => toast.success('You have ₹450 (1,280 Loyalty Points) ready for your next La Primorà order.')}
              className={`rounded-xl bg-gradient-to-r from-[#78163B] to-[#A71950] text-white cursor-pointer hover:shadow-brand-glow transition-all duration-200 group ${
                isCollapsed ? 'p-2 flex justify-center' : 'p-3'
              }`}
              title="₹450 Boutique Credit"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-champagne-200" />
                  </div>
                  {!isCollapsed && (
                    <div>
                      <h5 className="text-xs font-bold leading-none">₹450 Boutique Credit</h5>
                      <p className="text-[10px] text-white/80 mt-0.5">La Primorà Privé Member</p>
                    </div>
                  )}
                </div>
                {!isCollapsed && <ChevronRight className="w-4 h-4 text-white/75 group-hover:translate-x-0.5 transition-transform" />}
              </div>
            </div>
          ) : (
            <div
              onClick={handleUpgradeClick}
              className={`rounded-xl bg-gradient-to-r from-[#78163B] to-[#A71950] text-white cursor-pointer hover:shadow-brand-glow transition-all duration-200 group ${
                isCollapsed ? 'p-2 flex justify-center' : 'p-3'
              }`}
              title="La Primorà Atelier Suite"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                    <Crown className="w-4 h-4 text-champagne-200" />
                  </div>
                  {!isCollapsed && (
                    <div>
                      <h5 className="text-xs font-bold leading-none">La Primorà Atelier</h5>
                      <p className="text-[10px] text-white/80 mt-0.5">Maison Operations Suite</p>
                    </div>
                  )}
                </div>
                {!isCollapsed && <ChevronRight className="w-4 h-4 text-white/75 group-hover:translate-x-0.5 transition-transform" />}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
