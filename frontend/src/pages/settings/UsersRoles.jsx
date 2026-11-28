import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Shield,
  Trash2,
  Check,
  Search,
  RotateCcw,
  Sparkles,
  LayoutDashboard,
  ShoppingBag,
  Layers,
  Sparkle,
  Award,
  Package,
  RotateCw,
  Ban,
  Users,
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
  Lock,
  Building2,
  Mail,
  Phone,
  KeyRound,
  Eye,
  Crown,
  Briefcase,
  SlidersHorizontal,
  Info,
  User
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { settingsService } from '../../services/settingsService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

// List of all 23 functions across the platform with default role assignments
const ALL_FUNCTIONS_LIST = [
  // MAIN HUB
  {
    id: 'dashboard',
    label: 'Dashboard / Store Hub',
    desc: 'Live store overview, revenue, KPIs & customer order hub',
    path: '/dashboard',
    category: 'Main Hub',
    categoryColor: 'bg-brand-100 text-brand-700 border-brand-200',
    icon: LayoutDashboard,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin', 'Manager', 'Staff', 'Customer'],
  },

  // STORE (CATALOG & STOCK)
  {
    id: 'products',
    label: 'Products (Browse & Catalog)',
    desc: 'Manage stock sizes & prices or browse shopping collection',
    path: '/products',
    category: 'Store Catalog',
    categoryColor: 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20',
    icon: ShoppingBag,
    iconColor: 'text-emeraldGreen-600 bg-emeraldGreen-50',
    defaultRoles: ['Admin', 'Manager', 'Staff', 'Customer'],
  },
  {
    id: 'categories',
    label: 'Categories',
    desc: 'Ethnic, Western, Kids & Formals taxonomy',
    path: '/categories',
    category: 'Store Catalog',
    categoryColor: 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20',
    icon: Layers,
    iconColor: 'text-warm-700 bg-warm-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'collections',
    label: 'Collections',
    desc: 'Seasonal & Festive outfit lookbooks',
    path: '/collections',
    category: 'Store Catalog',
    categoryColor: 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20',
    icon: Sparkles,
    iconColor: 'text-warm-700 bg-warm-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'brands',
    label: 'Brands',
    desc: 'Designer brands & partner labels',
    path: '/brands',
    category: 'Store Catalog',
    categoryColor: 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20',
    icon: Award,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin', 'Manager'],
  },

  // ORDERS (FULFILLMENT & SHIPPING)
  {
    id: 'orders',
    label: 'All Orders (My Orders & Dispatch)',
    desc: 'Order packing, courier tracking & customer order history',
    path: '/orders',
    category: 'Orders & Shipping',
    categoryColor: 'bg-warm-100 text-warm-800 border-warm-200',
    icon: Package,
    iconColor: 'text-warm-700 bg-warm-50',
    defaultRoles: ['Admin', 'Manager', 'Staff', 'Customer'],
  },
  {
    id: 'returns',
    label: 'Returns & Exchange',
    desc: '7-Day size exchange & doorstep RMA requests',
    path: '/returns',
    category: 'Orders & Shipping',
    categoryColor: 'bg-warm-100 text-warm-800 border-warm-200',
    icon: RotateCw,
    iconColor: 'text-coral-600 bg-coral-50',
    defaultRoles: ['Admin', 'Manager', 'Staff', 'Customer'],
  },
  {
    id: 'cancellations',
    label: 'Cancellations',
    desc: 'Refund approvals & auto restock triggers',
    path: '/cancellations',
    category: 'Orders & Shipping',
    categoryColor: 'bg-warm-100 text-warm-800 border-warm-200',
    icon: Ban,
    iconColor: 'text-roseDanger-600 bg-roseDanger-50',
    defaultRoles: ['Admin', 'Manager', 'Staff'],
  },

  // CUSTOMERS (CRM & REVIEWS)
  {
    id: 'customers',
    label: 'All Customers',
    desc: 'Buyer profiles, order history & LTV directory',
    path: '/customers',
    category: 'Customer CRM',
    categoryColor: 'bg-surface-blush text-brand-700 border-brand-200',
    icon: Users,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin', 'Manager', 'Staff'],
  },
  {
    id: 'customer_segments',
    label: 'Customer Segments',
    desc: 'VIP spenders & high-value buyer cohorts',
    path: '/customer-segments',
    category: 'Customer CRM',
    categoryColor: 'bg-surface-blush text-brand-700 border-brand-200',
    icon: UserCheck,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'reviews',
    label: 'Reviews Moderation',
    desc: 'Buyer photo reviews & star rating approval',
    path: '/reviews',
    category: 'Customer CRM',
    categoryColor: 'bg-surface-blush text-brand-700 border-brand-200',
    icon: MessageSquareQuote,
    iconColor: 'text-warm-700 bg-warm-50',
    defaultRoles: ['Admin', 'Manager'],
  },

  // MARKETING (GROWTH & OFFERS)
  {
    id: 'campaigns',
    label: 'Marketing Campaigns',
    desc: 'WhatsApp & Email promotional sales blasts',
    path: '/campaigns',
    category: 'Marketing',
    categoryColor: 'bg-coral-100 text-coral-700 border-coral-200',
    icon: Megaphone,
    iconColor: 'text-coral-600 bg-coral-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'coupons',
    label: 'Coupons & Discounts',
    desc: 'Discount promo codes (e.g. FESTIVE20)',
    path: '/coupons',
    category: 'Marketing',
    categoryColor: 'bg-coral-100 text-coral-700 border-coral-200',
    icon: Ticket,
    iconColor: 'text-emeraldGreen-600 bg-emeraldGreen-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'flash_sale',
    label: 'Flash Sale Engine',
    desc: 'Timed countdown markdowns & ticker deals',
    path: '/flash-sale',
    category: 'Marketing',
    categoryColor: 'bg-coral-100 text-coral-700 border-coral-200',
    icon: Zap,
    iconColor: 'text-roseDanger-600 bg-roseDanger-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'affiliates',
    label: 'Affiliate Program',
    desc: 'Influencer referral commissions & payouts',
    path: '/affiliates',
    category: 'Marketing',
    categoryColor: 'bg-coral-100 text-coral-700 border-coral-200',
    icon: Share2,
    iconColor: 'text-warm-700 bg-warm-50',
    defaultRoles: ['Admin', 'Manager'],
  },

  // ANALYTICS (REPORTS & AI)
  {
    id: 'analytics_sales',
    label: 'Sales Analytics',
    desc: 'Daily & monthly revenue growth graphs',
    path: '/analytics/sales',
    category: 'Analytics',
    categoryColor: 'bg-brand-100 text-brand-700 border-brand-200',
    icon: TrendingUp,
    iconColor: 'text-emeraldGreen-600 bg-emeraldGreen-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'analytics_products',
    label: 'Product Analytics',
    desc: 'Top selling outfits, velocity & conversions',
    path: '/analytics/products',
    category: 'Analytics',
    categoryColor: 'bg-brand-100 text-brand-700 border-brand-200',
    icon: BarChart2,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'analytics_customers',
    label: 'Customer Analytics',
    desc: 'Repeat order rate, AOV & cohort retention',
    path: '/analytics/customers',
    category: 'Analytics',
    categoryColor: 'bg-brand-100 text-brand-700 border-brand-200',
    icon: PieChart,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin', 'Manager'],
  },
  {
    id: 'reports',
    label: 'GST & Financial Reports',
    desc: 'Official GSTR-1, tax PDF & audit downloads',
    path: '/reports',
    category: 'Analytics',
    categoryColor: 'bg-brand-100 text-brand-700 border-brand-200',
    icon: FileText,
    iconColor: 'text-slate-700 bg-slate-100',
    defaultRoles: ['Admin'],
  },

  // SETTINGS (SYSTEM & SETUP)
  {
    id: 'store_settings',
    label: 'Store Settings',
    desc: 'Brand name, logo, contact & GSTIN info',
    path: '/settings/store',
    category: 'System Settings',
    categoryColor: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: Store,
    iconColor: 'text-amber-600 bg-amber-50',
    defaultRoles: ['Admin'],
  },
  {
    id: 'payment_settings',
    label: 'Payment Gateways',
    desc: 'Razorpay, UPI QR, Cards & COD limits',
    path: '/settings/payment',
    category: 'System Settings',
    categoryColor: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: CreditCard,
    iconColor: 'text-emerald-600 bg-emerald-50',
    defaultRoles: ['Admin'],
  },
  {
    id: 'shipping_settings',
    label: 'Shipping Logistics',
    desc: 'Courier rates, pincodes & free threshold',
    path: '/settings/shipping',
    category: 'System Settings',
    categoryColor: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: Truck,
    iconColor: 'text-warm-700 bg-warm-50',
    defaultRoles: ['Admin'],
  },
  {
    id: 'users_roles',
    label: 'Users & Access Roles',
    desc: 'Team RBAC security & checkbox permissions',
    path: '/settings/users-roles',
    category: 'System Settings',
    categoryColor: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: ShieldCheck,
    iconColor: 'text-brand-600 bg-brand-50',
    defaultRoles: ['Admin'],
  },
];

// Helper to build default map
const buildDefaultPermissionsMap = () => {
  const map = {};
  ALL_FUNCTIONS_LIST.forEach((fn) => {
    map[fn.path] = [...fn.defaultRoles];
  });
  return map;
};

export const UsersRoles = () => {
  const toast = useToast();
  const { user: currentUser, refreshSession } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingRbac, setSavingRbac] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Visual Sidebar Preview Role State (strictly UI preview for Admin; never changes actual auth)
  const [activePreviewRole, setActivePreviewRole] = useState('Admin');

  const handlePreviewRoleChange = (role) => {
    setActivePreviewRole(role);
    window.dispatchEvent(new CustomEvent('sidebar-preview-role-changed', { detail: { role } }));
    toast.success(`Sidebar preview switched to "${role}" view!`);
  };

  // Permission Map State backed by backend RolePermission table
  const [permissionsMap, setPermissionsMap] = useState(() => buildDefaultPermissionsMap());

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Staff',
    phone: '',
    department: 'Order Fulfillment',
    status: 'Active',
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await settingsService.getUsers({ limit: 100 });
      if (res.success && Array.isArray(res.data)) {
        setUsers(res.data);
      } else {
        toast.error(res.message || 'Failed to load team members');
      }
    } catch {
      toast.error('Failed to load team members');
    } finally {
      setLoading(false);
    }
  };

  const fetchRbac = async () => {
    try {
      const res = await settingsService.getRbacMatrix();
      if (res.success && res.data?.permissionsMap) {
        setPermissionsMap(res.data.permissionsMap);
      } else if (res.message) {
        toast.error(res.message);
      }
    } catch {
      toast.error('Failed to load permission matrix');
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRbac();
  }, []);

  // Save permissions to backend database and refresh active session permissions
  const updatePermissionsMap = async (newMap, feedbackMessage) => {
    const previousMap = permissionsMap;
    setPermissionsMap(newMap);
    setSavingRbac(true);
    try {
      const res = await settingsService.updateRbacMatrix(newMap);
      if (res.success && res.data?.permissionsMap) {
        setPermissionsMap(res.data.permissionsMap);
        await refreshSession();
        if (feedbackMessage) {
          toast.success(feedbackMessage);
        }
      } else {
        setPermissionsMap(previousMap);
        toast.error(res.message || 'Failed to update permissions');
      }
    } catch {
      setPermissionsMap(previousMap);
      toast.error('Failed to save permissions to server');
    } finally {
      setSavingRbac(false);
    }
  };

  // Checkbox Toggle for a specific role and function path
  const handleToggleRoleCheckbox = (fnPath, roleKey, fnLabel) => {
    if (roleKey === 'Admin' && (fnPath === '/settings/users-roles' || fnPath === '/dashboard')) {
      toast.error('Admin superuser access to core dashboard cannot be disabled.');
      return;
    }

    const currentRolesForPath = permissionsMap[fnPath] || [];
    const isCurrentlyChecked = currentRolesForPath.includes(roleKey);

    let updatedRoles;
    if (isCurrentlyChecked) {
      updatedRoles = currentRolesForPath.filter((r) => r !== roleKey);
    } else {
      updatedRoles = [...currentRolesForPath, roleKey];
    }

    const newMap = {
      ...permissionsMap,
      [fnPath]: updatedRoles,
    };

    const statusText = !isCurrentlyChecked
      ? `"${fnLabel}" is now visible to ${roleKey}`
      : `"${fnLabel}" is now hidden from ${roleKey}`;

    updatePermissionsMap(newMap, statusText);
  };

  // Bulk Actions: Select All / Deselect All for a role
  const handleBulkToggleRole = (roleKey, selectAll = true) => {
    const newMap = { ...permissionsMap };
    ALL_FUNCTIONS_LIST.forEach((fn) => {
      const current = newMap[fn.path] || [];
      if (selectAll) {
        if (!current.includes(roleKey)) {
          newMap[fn.path] = [...current, roleKey];
        }
      } else {
        // Deselect
        if (roleKey === 'Admin' && (fn.path === '/settings/users-roles' || fn.path === '/dashboard')) {
          newMap[fn.path] = ['Admin'];
        } else {
          newMap[fn.path] = current.filter((r) => r !== roleKey);
        }
      }
    });

    updatePermissionsMap(
      newMap,
      selectAll
        ? `All functions granted to ${roleKey}!`
        : `All functions hidden from ${roleKey}!`
    );
  };

  // Reset to default system permissions
  const handleResetDefaults = () => {
    const defaultMap = buildDefaultPermissionsMap();
    updatePermissionsMap(defaultMap, 'Reset all permissions to standard default!');
  };

  // Filtered Functions List based on search and category
  const filteredFunctions = useMemo(() => {
    return ALL_FUNCTIONS_LIST.filter((fn) => {
      const matchesCategory = categoryFilter === 'All' || fn.category === categoryFilter;
      if (!matchesCategory) return false;

      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        fn.label.toLowerCase().includes(q) ||
        fn.desc.toLowerCase().includes(q) ||
        fn.path.toLowerCase().includes(q) ||
        fn.category.toLowerCase().includes(q)
      );
    });
  }, [searchTerm, categoryFilter]);

  // Categories count
  const categories = ['All', 'Main Hub', 'Store Catalog', 'Orders & Shipping', 'Customer CRM', 'Marketing', 'Analytics', 'System Settings'];

  // Calculate live counts of visible functions per role
  const roleCounts = useMemo(() => {
    let admin = 0;
    let manager = 0;
    let staff = 0;
    let customer = 0;

    ALL_FUNCTIONS_LIST.forEach((fn) => {
      const roles = permissionsMap[fn.path] || [];
      if (roles.includes('Admin')) admin++;
      if (roles.includes('Manager')) manager++;
      if (roles.includes('Staff')) staff++;
      if (roles.includes('Customer')) customer++;
    });

    return { admin, manager, staff, customer, total: ALL_FUNCTIONS_LIST.length };
  }, [permissionsMap]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (creatingUser || !newUser.email.trim()) return;

    if (
      newUser.password.length < 8 ||
      !/[A-Za-z]/.test(newUser.password) ||
      !/\d/.test(newUser.password)
    ) {
      toast.error('Password must be at least 8 characters and include a letter and a number.');
      return;
    }

    setCreatingUser(true);
    try {
      const res = await settingsService.addUser(newUser);
      if (res.success) {
        toast.success(`User ${newUser.name} created successfully!`);
        setShowModal(false);
        setNewUser({
          name: '',
          email: '',
          password: '',
          role: 'Staff',
          phone: '',
          department: 'Order Fulfillment',
          status: 'Active',
        });
        await fetchUsers();
      } else {
        toast.error(res.message || 'Failed to create user');
      }
    } catch {
      toast.error('Failed to create user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      const res = await settingsService.deleteUser(id);
      if (res.success) {
        setUsers((prev) => prev.filter((u) => (u.id || u._id) !== id));
        toast.success('User removed from system');
      } else {
        toast.error(res.message || 'Error removing user');
      }
    } catch {
      toast.error('Error removing user');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    const res = await settingsService.updateUserRole(userId, { role: newRole });
    if (res.success && res.data) {
      setUsers((prev) =>
        prev.map((u) => ((u.id || u._id) === userId ? { ...u, ...res.data } : u))
      );
      toast.success(`Role updated to ${newRole}`);
      await refreshSession();
    } else {
      toast.error(res.message || 'Failed to update role');
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    const res = await settingsService.updateUserRole(userId, { status: newStatus });
    if (res.success && res.data) {
      setUsers((prev) =>
        prev.map((u) => ((u.id || u._id) === userId ? { ...u, ...res.data } : u))
      );
      toast.success(`Account status updated to ${newStatus}`);
    } else {
      toast.error(res.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <PageHeader
        title="Role Permissions & Menu Visibility"
        subtitle="Manage access permissions for Admin, Manager, Staff, and Customer accounts"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Settings' }, { label: 'Users & Roles' }]}
        badge={`${ALL_FUNCTIONS_LIST.length} Functions Configured`}
      >
        <Button variant="primary" icon={UserPlus} onClick={() => setShowModal(true)}>
          Invite Team Member
        </Button>
      </PageHeader>

      {/* LIVE DEMO ROLE TESTER & PREVIEW BAR */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#78163B] via-[#8E1544] to-[#A71950] text-white shadow-soft-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-black">Live Sidebar Visibility Tester</h4>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950">
                4 Roles Active
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              Click any role to see the sidebar adapt in real time according to your checkboxes:
            </p>
          </div>
        </div>

        {/* Role Preview Switch Buttons */}
        <div className="flex items-center gap-1.5 bg-white/10 p-1.5 rounded-xl border border-white/20 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => handlePreviewRoleChange('Admin')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activePreviewRole === 'Admin'
                ? 'bg-white text-brand-900 shadow-sm'
                : 'text-white/90 hover:bg-white/15'
            }`}
            title="Preview sidebar as Admin"
          >
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            Admin ({roleCounts.admin})
          </button>

          <button
            type="button"
            onClick={() => handlePreviewRoleChange('Manager')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activePreviewRole === 'Manager'
                ? 'bg-white text-brand-900 shadow-sm'
                : 'text-white/90 hover:bg-white/15'
            }`}
            title="Preview sidebar as Manager"
          >
            <Briefcase className="w-3.5 h-3.5 text-coral-500" />
            Manager ({roleCounts.manager})
          </button>

          <button
            type="button"
            onClick={() => handlePreviewRoleChange('Staff')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activePreviewRole === 'Staff'
                ? 'bg-white text-brand-900 shadow-sm'
                : 'text-white/90 hover:bg-white/15'
            }`}
            title="Preview sidebar as Staff"
          >
            <Package className="w-3.5 h-3.5 text-warm-600" />
            Staff ({roleCounts.staff})
          </button>

          <button
            type="button"
            onClick={() => handlePreviewRoleChange('Customer')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activePreviewRole === 'Customer'
                ? 'bg-white text-brand-900 shadow-sm'
                : 'text-white/90 hover:bg-white/15'
            }`}
            title="Preview sidebar as Customer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            Customer ({roleCounts.customer})
          </button>
        </div>
      </div>

      {/* COMPACT PERMISSION CHECKBOX MATRIX TABLE */}
      <div className="commerce-card overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 sm:p-5 border-b border-surface-border bg-surface-muted/20 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slateText-main flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-brand-600" />
                Role Permissions & Checkbox Controls
              </h3>
              <p className="text-xs text-slateText-muted mt-0.5">
                Tick karne par use menu dikhega, untick karne par sidebar se hide ho jayega.
              </p>
            </div>

            {/* Reset Button */}
            <div className="flex items-center gap-2">
              {savingRbac && (
                <span className="text-[11px] font-semibold text-brand-600 animate-pulse">
                  Saving changes...
                </span>
              )}
              <button
                type="button"
                disabled={savingRbac}
                onClick={handleResetDefaults}
                className="px-3 py-1.5 text-xs font-bold text-slateText-main bg-white hover:bg-surface-muted border border-surface-border rounded-xl transition-all shadow-soft-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Reset to default permissions"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slateText-muted" />
                Reset Defaults
              </button>
            </div>
          </div>

          {/* Search & Category Filter Pills */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slateText-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search function, coupon, order..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-surface-border bg-white outline-none focus:border-brand-500 font-medium"
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-brand-600 text-white shadow-soft-xs'
                      : 'bg-white text-slateText-main hover:bg-surface-muted border border-surface-border'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clean, Unified Checkbox Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border text-[11px] font-extrabold uppercase bg-surface-muted/60 text-slateText-muted tracking-wider">
                <th className="py-3 px-3 w-10 text-center">#</th>
                <th className="py-3 px-4 min-w-[220px]">Function / Menu</th>
                <th className="py-3 px-3">Module</th>
                <th className="py-3 px-3">Route</th>

                {/* Admin Column */}
                <th className="py-3 px-3 text-center w-28 bg-brand-50/50 border-x border-brand-100/60">
                  <div className="flex flex-col items-center">
                    <span className="text-brand-700 font-black flex items-center gap-1 text-[11px]">
                      <Crown className="w-3 h-3 text-amber-500" />
                      ADMIN
                    </span>
                    <span className="text-[9px] text-brand-600/70 font-semibold">
                      ({roleCounts.admin}/{roleCounts.total})
                    </span>
                  </div>
                </th>

                {/* Manager Column */}
                <th className="py-3 px-3 text-center w-32 bg-coral-50/50 border-r border-coral-100/60">
                  <div className="flex flex-col items-center">
                    <span className="text-coral-700 font-black flex items-center gap-1 text-[11px]">
                      <Briefcase className="w-3 h-3 text-coral-600" />
                      MANAGER
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <button
                        type="button"
                        onClick={() => handleBulkToggleRole('Manager', true)}
                        className="text-[9px] font-bold text-coral-600 hover:underline cursor-pointer"
                      >
                        All
                      </button>
                      <span className="text-[9px] text-slateText-muted">•</span>
                      <button
                        type="button"
                        onClick={() => handleBulkToggleRole('Manager', false)}
                        className="text-[9px] font-bold text-slateText-muted hover:underline cursor-pointer"
                      >
                        None
                      </button>
                    </div>
                  </div>
                </th>

                {/* Staff Column */}
                <th className="py-3 px-3 text-center w-32 bg-warm-50/60 border-r border-warm-200/70">
                  <div className="flex flex-col items-center">
                    <span className="text-warm-800 font-black flex items-center gap-1 text-[11px]">
                      <Package className="w-3 h-3 text-warm-700" />
                      STAFF
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <button
                        type="button"
                        onClick={() => handleBulkToggleRole('Staff', true)}
                        className="text-[9px] font-bold text-warm-700 hover:underline cursor-pointer"
                      >
                        All
                      </button>
                      <span className="text-[9px] text-slateText-muted">•</span>
                      <button
                        type="button"
                        onClick={() => handleBulkToggleRole('Staff', false)}
                        className="text-[9px] font-bold text-slateText-muted hover:underline cursor-pointer"
                      >
                        None
                      </button>
                    </div>
                  </div>
                </th>

                {/* Customer Column */}
                <th className="py-3 px-3 text-center w-32 bg-emerald-50/50 border-r border-emerald-100/60">
                  <div className="flex flex-col items-center">
                    <span className="text-emerald-800 font-black flex items-center gap-1 text-[11px]">
                      <ShoppingBag className="w-3 h-3 text-emerald-600" />
                      CUSTOMER
                    </span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <button
                        type="button"
                        onClick={() => handleBulkToggleRole('Customer', true)}
                        className="text-[9px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        All
                      </button>
                      <span className="text-[9px] text-slateText-muted">•</span>
                      <button
                        type="button"
                        onClick={() => handleBulkToggleRole('Customer', false)}
                        className="text-[9px] font-bold text-slateText-muted hover:underline cursor-pointer"
                      >
                        None
                      </button>
                    </div>
                  </div>
                </th>

                <th className="py-3 px-4 text-center">Active Roles</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-surface-border text-xs font-medium">
              {filteredFunctions.map((fn, idx) => {
                const ItemIcon = fn.icon;
                const assignedRoles = permissionsMap[fn.path] || [];
                const isAdminChecked = assignedRoles.includes('Admin');
                const isManagerChecked = assignedRoles.includes('Manager');
                const isStaffChecked = assignedRoles.includes('Staff');
                const isCustomerChecked = assignedRoles.includes('Customer');

                return (
                  <tr
                    key={fn.id}
                    className="hover:bg-brand-50/20 transition-colors group"
                  >
                    {/* Row Number */}
                    <td className="py-3 px-3 text-center font-bold text-slateText-muted">
                      {idx + 1}
                    </td>

                    {/* Function Name & Desc */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-soft-xs border border-surface-border ${fn.iconColor}`}>
                          <ItemIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-extrabold text-slateText-main text-xs">
                            {fn.label}
                          </p>
                          <p className="text-[11px] text-slateText-muted leading-tight mt-0.5">
                            {fn.desc}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category Badge */}
                    <td className="py-3 px-3">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg border ${fn.categoryColor}`}>
                        {fn.category}
                      </span>
                    </td>

                    {/* URL Route */}
                    <td className="py-3 px-3 font-mono text-[11px] text-slateText-muted">
                      {fn.path}
                    </td>

                    {/* ADMIN CHECKBOX */}
                    <td className="py-3 px-3 text-center align-middle bg-brand-50/30 border-x border-brand-100/50">
                      <label className="inline-flex items-center justify-center cursor-pointer p-1">
                        <input
                          type="checkbox"
                          checked={isAdminChecked}
                          onChange={() => handleToggleRoleCheckbox(fn.path, 'Admin', fn.label)}
                          className="w-4 h-4 rounded border-brand-300 text-brand-600 focus:ring-brand-500 cursor-pointer accent-brand-600"
                        />
                      </label>
                    </td>

                    {/* MANAGER CHECKBOX */}
                    <td className="py-3 px-3 text-center align-middle bg-coral-50/30 border-r border-coral-100/50">
                      <label className="inline-flex items-center justify-center cursor-pointer p-1">
                        <input
                          type="checkbox"
                          checked={isManagerChecked}
                          onChange={() => handleToggleRoleCheckbox(fn.path, 'Manager', fn.label)}
                          className="w-4 h-4 rounded border-coral-300 text-coral-600 focus:ring-coral-500 cursor-pointer accent-coral-600"
                        />
                      </label>
                    </td>

                    {/* STAFF CHECKBOX */}
                    <td className="py-3 px-3 text-center align-middle bg-warm-50/40 border-r border-warm-200/60">
                      <label className="inline-flex items-center justify-center cursor-pointer p-1">
                        <input
                          type="checkbox"
                          checked={isStaffChecked}
                          onChange={() => handleToggleRoleCheckbox(fn.path, 'Staff', fn.label)}
                          className="w-4 h-4 rounded border-warm-300 text-warm-700 focus:ring-warm-500 cursor-pointer accent-warm-600"
                        />
                      </label>
                    </td>

                    {/* CUSTOMER CHECKBOX */}
                    <td className="py-3 px-3 text-center align-middle bg-emerald-50/30 border-r border-emerald-100/50">
                      <label className="inline-flex items-center justify-center cursor-pointer p-1">
                        <input
                          type="checkbox"
                          checked={isCustomerChecked}
                          onChange={() => handleToggleRoleCheckbox(fn.path, 'Customer', fn.label)}
                          className="w-4 h-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                        />
                      </label>
                    </td>

                    {/* Active Visibility Status Tag */}
                    <td className="py-3 px-4 text-center">
                      {assignedRoles.length === 4 ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ✓ All 4 Roles
                        </span>
                      ) : assignedRoles.length === 0 ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          ✕ Hidden Everywhere
                        </span>
                      ) : (
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          {assignedRoles.map((r) => (
                            <span
                              key={r}
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                                r === 'Admin'
                                  ? 'bg-brand-100 text-brand-700'
                                  : r === 'Manager'
                                  ? 'bg-coral-100 text-coral-700'
                                  : r === 'Staff'
                                  ? 'bg-warm-100 text-warm-800'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Info Banner */}
        <div className="p-3.5 bg-surface-muted/40 border-t border-surface-border flex items-center justify-between text-xs text-slateText-muted">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              Admin, Manager, Staff ya Customer ke checkbox tick/untick karte hi unka sidebar access turant update ho jata hai.
            </span>
          </div>
          <span className="font-bold text-slateText-main">
            Showing {filteredFunctions.length} of {ALL_FUNCTIONS_LIST.length} Functions
          </span>
        </div>
      </div>

      {/* USERS & CUSTOMER ACCOUNTS DIRECTORY */}
      <div className="commerce-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-surface-border bg-surface-muted/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slateText-main flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" />
              Users & Customer Accounts ({users.length})
            </h3>
            <p className="text-xs text-slateText-muted mt-0.5">
              Assigned logins with current security roles
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border text-[11px] font-extrabold uppercase bg-surface-muted/50 text-slateText-muted tracking-wider">
                <th className="py-3 px-4">Account / User</th>
                <th className="py-3 px-4">Department / Account Type</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Contact Phone</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-sm font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slateText-muted">
                    Loading users from server...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slateText-muted">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const uid = u.id || u._id;
                  const isSelf = uid === (currentUser?.id || currentUser?._id);
                  return (
                    <tr key={uid} className="hover:bg-brand-50/20 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatarUrl || u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                            alt={u.name}
                            className="w-8 h-8 rounded-xl object-cover ring-1 ring-surface-border shrink-0"
                          />
                          <div>
                            <p className="text-xs font-bold text-slateText-main">{u.name}</p>
                            <p className="text-[11px] text-slateText-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs font-semibold text-slateText-main">
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-muted text-slateText-main border border-surface-border">
                          {u.department || (u.role === 'Customer' ? 'Registered Shopper' : 'Operations')}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(uid, e.target.value)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border outline-none cursor-pointer disabled:opacity-60 ${
                            u.role === 'Admin'
                              ? 'bg-brand-100 text-brand-700 border-brand-200'
                              : u.role === 'Manager'
                              ? 'bg-coral-50 text-coral-700 border-coral-200'
                              : u.role === 'Staff'
                              ? 'bg-warm-50 text-warm-800 border-warm-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          <option value="Admin">Admin</option>
                          <option value="Manager">Manager</option>
                          <option value="Staff">Staff</option>
                          <option value="Customer">Customer</option>
                        </select>
                      </td>

                      <td className="py-3 px-4">
                        <select
                          value={u.status || 'Active'}
                          disabled={isSelf}
                          onChange={(e) => handleStatusChange(uid, e.target.value)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border outline-none cursor-pointer disabled:opacity-60 ${
                            (u.status || 'Active') === 'Active'
                              ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-200'
                              : 'bg-roseDanger-50 text-roseDanger-700 border-roseDanger-200'
                          }`}
                        >
                          <option value="Active">Active</option>
                          <option value="Suspended">Suspended</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </td>

                      <td className="py-3 px-4 text-xs font-semibold text-slateText-muted">
                        {u.phone || '—'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {!isSelf && u.role !== 'Admin' && (
                          <button
                            onClick={() => handleDeleteUser(uid)}
                            className="p-1.5 rounded-lg text-slateText-muted hover:text-roseDanger-600 hover:bg-roseDanger-50 transition-colors cursor-pointer"
                            title="Remove Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Invite Team Member / Customer">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Full Name *</label>
            <input
              type="text"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="e.g. Vikram Sharma"
              required
              className="w-full px-4 py-2 rounded-xl border text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Work / Customer Email *</label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              placeholder="vikram@laprimora.com"
              required
              className="w-full px-4 py-2 rounded-xl border text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Initial Password *</label>
            <input
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="Min 8 chars, include letters & numbers"
              required
              className="w-full px-4 py-2 rounded-xl border text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Contact Phone</label>
              <input
                type="tel"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                placeholder="+91 98000 00000"
                className="w-full px-4 py-2 rounded-xl border text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Department</label>
              <input
                type="text"
                value={newUser.department}
                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                placeholder="Order Fulfillment"
                className="w-full px-4 py-2 rounded-xl border text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Security Role *</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border text-sm font-bold outline-none focus:border-brand-500 bg-white"
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Staff">Staff</option>
                <option value="Customer">Customer</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" icon={UserPlus} loading={creatingUser} disabled={creatingUser}>
              Create Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
