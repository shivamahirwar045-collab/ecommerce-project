import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  CreditCard,
  Ticket,
  ChevronRight,
  Sparkles,
  MapPin,
  RotateCcw,
  HelpCircle,
  Plus,
  Edit2,
  Trash2,
  User,
  Phone,
  Home,
  Briefcase,
  Copy,
  Check,
  Wallet,
  QrCode,
  Camera,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { orderService } from '../../services/orderService';
import { customerService } from '../../services/customerService';
import { marketingService } from '../../services/marketingService';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export const CustomerDashboard = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('hub');
  const [addresses, setAddresses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [promoCheckCode, setPromoCheckCode] = useState('');
  const [checkedPromo, setCheckedPromo] = useState(null);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gender: user?.gender || '',
    birthday: '',
    avatar:
      user?.avatar ||
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    walletBalance: Number(user?.walletBalance ?? 0),
    rewardPoints: Number(user?.rewardPoints ?? 0),
  });

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    type: 'Home',
    house: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  const [showUpiModal, setShowUpiModal] = useState(false);
  const [newUpiHandle, setNewUpiHandle] = useState('');
  const [showCardModal, setShowCardModal] = useState(false);
  const [newCardForm, setNewCardForm] = useState({
    bank: '',
    cardNumber: '',
    expiry: '',
    network: 'Visa',
  });

  const [copiedCode, setCopiedCode] = useState('');

  const mapApiAddress = (addr) => ({
    id: addr.id,
    name: addr.recipientName || addr.fullName || addr.name || user?.name || '',
    phone: addr.phone || user?.phone || '',
    type: addr.type || 'Home',
    house: addr.house || '',
    street: addr.street || '',
    landmark: addr.landmark || '',
    city: addr.city || '',
    state: addr.state || '',
    pincode: addr.pincode || addr.zipCode || '',
    isDefault: Boolean(addr.isDefault),
  });

  const loadAccountResources = async () => {
    const [profRes, addrRes, walletRes, payRes] = await Promise.all([
      customerService.getOwnProfile(),
      customerService.getAddresses(),
      customerService.getWallet(),
      customerService.getSavedPaymentMethods(),
    ]);

    if (profRes?.success && profRes.data) {
      const p = profRes.data;
      setProfileData((prev) => ({
        ...prev,
        name: p.name || prev.name,
        email: p.email || prev.email,
        phone: p.phone || prev.phone,
        avatar: p.avatar || prev.avatar,
        walletBalance: Number(walletRes?.data?.balance ?? p.walletBalance ?? prev.walletBalance),
        rewardPoints: Number(walletRes?.data?.rewardPoints ?? p.rewardPoints ?? prev.rewardPoints),
      }));
    } else if (walletRes?.success && walletRes.data) {
      setProfileData((prev) => ({
        ...prev,
        walletBalance: Number(walletRes.data.balance ?? 0),
        rewardPoints: Number(walletRes.data.rewardPoints ?? 0),
      }));
    }

    if (addrRes?.success) {
      setAddresses((addrRes.data || []).map(mapApiAddress));
    }

    if (payRes?.success) {
      setPayments(payRes.data || []);
    }
  };

  useEffect(() => {
    if (user?.id || user?._id || user?.email) {
      loadAccountResources();
    }
  }, [user?.id, user?._id, user?.email]);

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    toast.success(`Privilege code "${code}" copied for checkout.`);
    setTimeout(() => setCopiedCode(''), 3000);
  };

  const handleValidatePrivilege = async (e) => {
    e.preventDefault();
    if (!promoCheckCode.trim()) return;
    const res = await marketingService.validateCoupon(promoCheckCode.trim(), 0);
    if (res.success && res.data?.coupon) {
      setCheckedPromo(res.data.coupon);
      toast.success(`Privilege code "${res.data.coupon.code}" is active!`);
    } else {
      setCheckedPromo(null);
      toast.error(res.message || 'Privilege code is invalid or expired');
    }
  };

  const handleOpenAddressModal = (addr = null) => {
    if (addr) {
      setEditingAddressId(addr.id);
      setAddressForm({ ...addr });
    } else {
      setEditingAddressId(null);
      setAddressForm({
        name: profileData.name,
        phone: profileData.phone,
        type: 'Home',
        house: '',
        street: '',
        landmark: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: addresses.length === 0,
      });
    }
    setShowAddressModal(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!addressForm.house.trim() || !addressForm.street.trim()) {
      toast.error('Please enter complete street and building details');
      return;
    }

    const payload = {
      type: addressForm.type || 'Home',
      recipientName: addressForm.name,
      phone: addressForm.phone,
      house: addressForm.house,
      street: addressForm.street,
      landmark: addressForm.landmark || undefined,
      city: addressForm.city,
      state: addressForm.state || 'India',
      pincode: addressForm.pincode,
      country: 'India',
      isDefault: Boolean(addressForm.isDefault),
    };

    const res = editingAddressId
      ? await customerService.updateAddress(editingAddressId, payload)
      : await customerService.createAddress(payload);

    if (res.success) {
      toast.success(editingAddressId ? 'Address updated' : 'New delivery address saved');
      setShowAddressModal(false);
      await loadAccountResources();
    } else {
      toast.error(res.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id) => {
    const res = await customerService.deleteAddress(id);
    if (res.success) {
      toast.success('Address removed');
      await loadAccountResources();
    } else {
      toast.error(res.message || 'Failed to delete address');
    }
  };

  const handleSetDefaultAddress = async (id) => {
    const res = await customerService.setDefaultAddress(id);
    if (res.success) {
      toast.success('Default delivery address updated');
      await loadAccountResources();
    } else {
      toast.error(res.message || 'Failed to update default address');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await customerService.updateCustomerProfile({
      name: profileData.name,
      phone: profileData.phone,
      avatarUrl: profileData.avatar || undefined,
    });
    if (res.success) {
      updateUser({
        ...user,
        name: res.data?.name || profileData.name,
        phone: res.data?.phone || profileData.phone,
        avatar: res.data?.avatarUrl || res.data?.avatar || profileData.avatar,
      });
      toast.success('Profile updated successfully');
    } else {
      toast.error(res.message || 'Failed to update profile');
    }
  };

  const handleAddUpi = async (e) => {
    e.preventDefault();
    if (!newUpiHandle.includes('@')) {
      toast.error('Please enter a valid UPI ID (e.g. mobile@upi)');
      return;
    }
    const res = await customerService.addSavedPaymentMethod({
      type: 'UPI',
      providerOrBank: 'Verified UPI ID',
      upiHandle: newUpiHandle.trim(),
    });
    if (res.success) {
      setNewUpiHandle('');
      setShowUpiModal(false);
      toast.success('UPI ID linked');
      await loadAccountResources();
    } else {
      toast.error(res.message || 'Failed to save UPI ID');
    }
  };

  const handleAddCard = async (e) => {
    e.preventDefault();
    const digits = newCardForm.cardNumber.replace(/\D/g, '');
    if (digits.length < 12) {
      toast.error('Please enter a valid card number');
      return;
    }
    const res = await customerService.addSavedPaymentMethod({
      type: 'Card',
      providerOrBank: newCardForm.bank.trim() || 'Bank Card',
      cardLast4: digits.slice(-4),
      cardNetwork: newCardForm.network,
      cardExpiry: newCardForm.expiry.trim(),
    });
    if (res.success) {
      setShowCardModal(false);
      setNewCardForm({ bank: '', cardNumber: '', expiry: '', network: 'Visa' });
      toast.success('Card securely saved for checkout');
      await loadAccountResources();
    } else {
      toast.error(res.message || 'Failed to save card');
    }
  };

  const [customerOrders, setCustomerOrders] = useState([]);
  const [customerReturns, setCustomerReturns] = useState([]);

  useEffect(() => {
    const uid = user?.id || user?._id;
    const loadCustomerHubData = async () => {
      if (!user?.email && !uid) return;
      try {
        const [ordRes, retRes] = await Promise.all([
          orderService.getOrders({ customerEmail: user?.email, customerId: uid }),
          orderService.getReturns({ customerEmail: user?.email }),
        ]);
        if (ordRes.success) setCustomerOrders(ordRes.data || []);
        if (retRes.success) setCustomerReturns(retRes.data || []);
      } catch (err) {
        console.error('Failed to load customer hub orders:', err);
      }
    };

    loadCustomerHubData();
    window.addEventListener('kiaan-orders-updated', loadCustomerHubData);
    return () => window.removeEventListener('kiaan-orders-updated', loadCustomerHubData);
  }, [user?.email, user?.id, user?._id]);

  const activeOrder =
    customerOrders.find((o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Delivered') ||
    customerOrders[0] ||
    null;
  const activeOrdersCount = customerOrders.filter(
    (o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Delivered'
  ).length;

  return (
    <div className="space-y-5 max-w-4xl mx-auto pb-24 lg:pb-12">
      {/* Profile Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#78163B] via-[#8E1544] to-[#A71950] text-white p-5 sm:p-7 shadow-soft-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <img
                src={profileData.avatar}
                alt={profileData.name}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-white/80 shadow-md"
              />
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white text-brand-600 flex items-center justify-center shadow-xs cursor-pointer"
                title="Edit Photo"
              >
                <Camera className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-semibold text-white">{profileData.name}</h1>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 bg-[#C8A77B] text-[#292326] rounded-full uppercase tracking-wider">
                  La Primorà Privé
                </span>
              </div>
              <p className="text-xs text-white/90">{profileData.phone}</p>
              <p className="text-[11px] text-white/75 truncate max-w-[220px]">{profileData.email}</p>
            </div>
          </div>

          <div
            onClick={() => setActiveTab('payments')}
            className="flex items-center gap-3 bg-white/15 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 cursor-pointer hover:bg-white/20 transition-all self-stretch sm:self-auto justify-between sm:justify-start"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 text-[#F2D2DD] flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-white/80 font-semibold uppercase tracking-wider">Boutique Credit</p>
                <h4 className="text-base font-bold text-white">₹{profileData.walletBalance}</h4>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/80" />
          </div>
        </div>
      </div>

      {activeTab !== 'hub' && (
        <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-surface-border shadow-soft-sm">
          <button
            type="button"
            onClick={() => setActiveTab('hub')}
            className="flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer px-2 py-1 rounded-lg hover:bg-brand-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Account Hub</span>
          </button>
          <span className="text-xs font-semibold text-slateText-muted uppercase tracking-wider pr-2">
            {activeTab === 'addresses'
              ? 'Address Book'
              : activeTab === 'profile'
              ? 'Edit Profile'
              : activeTab === 'payments'
              ? 'Saved Payments'
              : 'Privilege Codes'}
          </span>
        </div>
      )}

      {activeTab === 'hub' && (
        <div className="space-y-5 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              to="/orders"
              className="p-4 rounded-xl bg-white border border-surface-border shadow-soft-sm hover:border-brand-300 transition-all flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 border border-brand-200/70">
                <Package className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slateText-main truncate">Your Orders</p>
                <p className="text-[10px] text-emeraldGreen-600 font-semibold truncate">{activeOrdersCount > 0 ? `${activeOrdersCount} Active` : `${customerOrders.length} Total`}</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setActiveTab('coupons')}
              className="p-4 rounded-xl bg-white border border-surface-border shadow-soft-sm hover:border-brand-300 transition-all flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-surface-blush text-brand-700 flex items-center justify-center shrink-0 border border-brand-200">
                <Ticket className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slateText-main truncate">Privileges</p>
                <p className="text-[10px] text-brand-600 font-semibold truncate">Check Promo Code</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('addresses')}
              className="p-4 rounded-xl bg-white border border-surface-border shadow-soft-sm hover:border-brand-300 transition-all flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emeraldGreen-50 text-emeraldGreen-600 flex items-center justify-center shrink-0 border border-emeraldGreen-500/20">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slateText-main truncate">Addresses</p>
                <p className="text-[10px] text-emeraldGreen-600 font-semibold truncate">{addresses.length} Saved</p>
              </div>
            </button>

            <Link
              to="/returns"
              className="p-4 rounded-xl bg-white border border-surface-border shadow-soft-sm hover:border-brand-300 transition-all flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-warm-50 text-warm-700 flex items-center justify-center shrink-0 border border-warm-200">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slateText-main truncate">Exchanges</p>
                <p className="text-[10px] text-slateText-muted truncate">{customerReturns.length > 0 ? `${customerReturns.length} Requests` : '7-Day Window'}</p>
              </div>
            </Link>
          </div>

          {activeOrder ? (
            <div className="bg-white rounded-2xl border border-surface-border p-4 sm:p-5 shadow-soft-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={activeOrder.items?.[0]?.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80'}
                  alt={activeOrder.items?.[0]?.name || 'Active Order'}
                  className="w-12 h-14 rounded-lg object-cover ring-1 ring-surface-border shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emeraldGreen-50 text-emeraldGreen-600 border border-emeraldGreen-500/20">
                      {activeOrder.orderStatus}
                    </span>
                    <span className="text-xs font-bold text-slateText-main">Order #{activeOrder.orderNumber}</span>
                  </div>
                  <p className="text-[11px] text-slateText-muted mt-0.5">
                    Courier: <strong className="text-slateText-main">{activeOrder.courierPartner || 'BlueDart Express'}</strong>
                  </p>
                </div>
              </div>

              <Link
                to={`/orders/${activeOrder._id}`}
                className="px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-semibold hover:bg-brand-600 transition-colors shrink-0"
              >
                Track Order
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-surface-border p-5 shadow-soft-sm flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slateText-main">No Active Orders Yet</p>
                <p className="text-[11px] text-slateText-muted mt-0.5">Explore our boutique to place your first order.</p>
              </div>
              <Link
                to="/products"
                className="px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-semibold hover:bg-brand-600 transition-colors shrink-0"
              >
                Browse Boutique
              </Link>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-soft-sm">
            <div className="p-4 border-b border-surface-border bg-surface-bg">
              <h3 className="text-xs font-bold uppercase text-slateText-muted tracking-wider">
                Account Preferences
              </h3>
            </div>

            <div className="divide-y divide-surface-border text-xs font-semibold text-slateText-main">
              <button
                type="button"
                onClick={() => setActiveTab('addresses')}
                className="w-full p-4 flex items-center justify-between hover:bg-surface-bg transition-colors text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-emeraldGreen-50 text-emeraldGreen-600 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slateText-main group-hover:text-brand-600 transition-colors">
                      Saved Delivery Addresses
                    </p>
                    <p className="text-[11px] text-slateText-muted font-normal">
                      Manage {addresses.length} delivery destinations
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slateText-muted group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('payments')}
                className="w-full p-4 flex items-center justify-between hover:bg-surface-bg transition-colors text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slateText-main group-hover:text-brand-600 transition-colors">
                      Saved Payments &amp; Boutique Credit
                    </p>
                    <p className="text-[11px] text-slateText-muted font-normal">
                      UPI handles, tokenized cards &amp; wallet balance
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slateText-muted group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="w-full p-4 flex items-center justify-between hover:bg-surface-bg transition-colors text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-warm-50 text-warm-700 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slateText-main group-hover:text-brand-600 transition-colors">
                      Personal Information
                    </p>
                    <p className="text-[11px] text-slateText-muted font-normal">
                      Name, mobile number, email &amp; preferences
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slateText-muted group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => toast.info('Concierge desk is ready via the chat icon in the header.')}
                className="w-full p-4 flex items-center justify-between hover:bg-surface-bg transition-colors text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-surface-blush text-brand-700 flex items-center justify-center">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slateText-main group-hover:text-brand-600 transition-colors">
                      La Primorà Client Care
                    </p>
                    <p className="text-[11px] text-slateText-muted font-normal">
                      Styling concierge &amp; exchange assistance
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slateText-muted group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-surface-border shadow-soft-sm">
            <div>
              <h2 className="text-base font-bold text-slateText-main flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-600" /> Saved Addresses ({addresses.length})
              </h2>
              <p className="text-xs text-slateText-muted">Select your default destination for express delivery</p>
            </div>

            <Button variant="primary" icon={Plus} size="sm" onClick={() => handleOpenAddressModal()}>
              Add Address
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between bg-white ${
                  addr.isDefault ? 'border-brand-500 ring-1 ring-brand-500/20' : 'border-surface-border'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-surface-bg text-slateText-main border border-surface-border">
                      {addr.type === 'Home' ? <Home className="w-3 h-3 text-brand-600" /> : <Briefcase className="w-3 h-3 text-brand-600" />}
                      {addr.type}
                    </span>

                    {addr.isDefault ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                        Default
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="text-[11px] font-semibold text-brand-600 hover:underline cursor-pointer"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slateText-main">{addr.name}</h4>
                    <p className="text-xs text-slateText-muted mt-0.5 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {addr.phone}
                    </p>
                  </div>

                  <p className="text-xs text-slateText-main leading-relaxed bg-surface-bg p-3 rounded-xl border border-surface-border">
                    {addr.house}, {addr.street}
                    {addr.landmark ? `, Near ${addr.landmark}` : ''}
                    <br />
                    <strong>{addr.city}, {addr.state} — {addr.pincode}</strong>
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t border-surface-border mt-4">
                  <button
                    type="button"
                    onClick={() => handleOpenAddressModal(addr)}
                    className="p-2 rounded-lg text-slateText-muted hover:text-brand-600 hover:bg-brand-50 flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="p-2 rounded-lg text-slateText-muted hover:text-roseDanger-600 hover:bg-roseDanger-50 flex items-center gap-1 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="commerce-card p-6 sm:p-8 max-w-2xl mx-auto space-y-5 animate-fade-in">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-slateText-main flex items-center gap-2">
              <User className="w-5 h-5 text-brand-600" /> Personal Information
            </h2>
            <p className="text-xs text-slateText-muted mt-0.5">Update your contact details and portrait</p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-surface-bg border border-surface-border">
              <img
                src={profileData.avatar}
                alt={profileData.name}
                className="w-14 h-14 rounded-xl object-cover ring-2 ring-brand-200"
              />
              <div className="space-y-1 flex-1">
                <label className="block text-xs font-bold text-slateText-main">Profile Photo URL</label>
                <input
                  type="url"
                  value={profileData.avatar}
                  onChange={(e) => setProfileData({ ...profileData, avatar: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border bg-white outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1">Full Name *</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-surface-border bg-white outline-none focus:border-brand-500 font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-surface-border bg-white outline-none focus:border-brand-500 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1">Email Address *</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-surface-border bg-white outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slateText-main mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={profileData.birthday}
                  onChange={(e) => setProfileData({ ...profileData, birthday: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-surface-border bg-white outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-surface-border flex justify-end">
              <Button variant="primary" type="submit">Save Profile Changes</Button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-surface-border shadow-soft-sm">
            <div>
              <h2 className="text-base font-bold text-slateText-main flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-600" /> Saved UPI &amp; Cards ({payments.length})
              </h2>
              <p className="text-xs text-slateText-muted">Secure tokenized payment methods for instant checkout</p>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" icon={QrCode} onClick={() => setShowUpiModal(true)}>
                Link UPI
              </Button>
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setShowCardModal(true)}>
                Add Card
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#78163B] to-[#A71950] text-white shadow-soft-md space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-widest bg-white/15 px-2.5 py-0.5 rounded-full">
                  La Primorà Boutique Credit
                </span>
                <Sparkles className="w-4 h-4 text-[#C8A77B]" />
              </div>
              <div>
                <h4 className="font-serif text-3xl font-semibold">₹{profileData.walletBalance}</h4>
                <p className="text-xs text-white/80 mt-0.5">Available Balance ({profileData.rewardPoints} Privé Points)</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl border border-surface-border bg-white flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-surface-bg flex items-center justify-center shrink-0 border border-surface-border">
                      {p.type === 'UPI' ? <QrCode className="w-4 h-4 text-emeraldGreen-600" /> : <CreditCard className="w-4 h-4 text-brand-600" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slateText-main">
                        {p.type === 'UPI'
                          ? p.upiHandle || p.handle
                          : `${p.providerOrBank || p.bank} (${p.cardNetwork || p.network || 'Card'})`}
                      </p>
                      <p className="text-[10px] text-slateText-muted">
                        {p.type === 'UPI'
                          ? p.providerOrBank || p.provider
                          : `•••• •••• •••• ${p.cardLast4 || ''} • Exp: ${p.cardExpiry || p.expiry || ''}`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      const res = await customerService.deleteSavedPaymentMethod(p.id);
                      if (res.success) {
                        toast.success('Payment method removed');
                        await loadAccountResources();
                      } else {
                        toast.error(res.message || 'Failed to remove payment method');
                      }
                    }}
                    className="p-1.5 text-slateText-muted hover:text-roseDanger-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-surface-border shadow-soft-sm space-y-3">
            <div>
              <h2 className="text-base font-bold text-slateText-main flex items-center gap-2">
                <Ticket className="w-5 h-5 text-brand-600" /> Privé Privilege Codes
              </h2>
              <p className="text-xs text-slateText-muted">Validate an invitation or boutique privilege code before checkout</p>
            </div>
            <form onSubmit={handleValidatePrivilege} className="flex gap-2">
              <input
                type="text"
                value={promoCheckCode}
                onChange={(e) => setPromoCheckCode(e.target.value.toUpperCase())}
                placeholder="Enter privilege code..."
                className="flex-1 px-3.5 py-2 text-xs font-mono uppercase rounded-xl border border-surface-border outline-none focus:border-brand-500"
              />
              <Button variant="primary" size="sm" type="submit">Validate</Button>
            </form>
          </div>

          {checkedPromo ? (
            <div className="p-5 rounded-2xl border border-surface-border bg-white space-y-3 max-w-md">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                  {checkedPromo.discountType === 'percentage'
                    ? `${checkedPromo.discountValue}% PRIVILEGE OFF`
                    : `₹${checkedPromo.discountValue} OFF`}
                </span>
                <span className="text-emeraldGreen-600 text-[10px] font-semibold">Verified Active</span>
              </div>
              <div className="p-2.5 bg-surface-bg rounded-xl border border-dashed border-brand-300 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-brand-700 tracking-wider">{checkedPromo.code}</span>
                <button
                  type="button"
                  onClick={() => handleCopyCoupon(checkedPromo.code)}
                  className="px-2.5 py-1 rounded-lg bg-brand-500 text-white text-xs font-semibold hover:bg-brand-600 flex items-center gap-1 cursor-pointer"
                >
                  {copiedCode === checkedPromo.code ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode === checkedPromo.code ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              {checkedPromo.description && (
                <p className="text-xs text-slateText-muted leading-relaxed">{checkedPromo.description}</p>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl border border-surface-border bg-white text-center text-xs text-slateText-muted">
              Enter any active privilege code above to verify eligibility and discount value.
            </div>
          )}
        </div>
      )}

      {/* Address Modal */}
      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title={editingAddressId ? 'Edit Delivery Address' : 'Add Delivery Address'}
      >
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Full Name *</label>
              <input
                type="text"
                value={addressForm.name}
                onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Mobile Phone *</label>
              <input
                type="tel"
                value={addressForm.phone}
                onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500 font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Residence / Building *</label>
            <input
              type="text"
              value={addressForm.house}
              onChange={(e) => setAddressForm({ ...addressForm, house: e.target.value })}
              required
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Street / Area *</label>
            <input
              type="text"
              value={addressForm.street}
              onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
              required
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Landmark</label>
              <input
                type="text"
                value={addressForm.landmark}
                onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">City *</label>
              <input
                type="text"
                value={addressForm.city}
                onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Pincode *</label>
              <input
                type="text"
                value={addressForm.pincode}
                onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500 font-semibold"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              {['Home', 'Work', 'Other'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAddressForm({ ...addressForm, type: t })}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg border cursor-pointer ${
                    addressForm.type === t
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white text-slateText-main border-surface-border'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slateText-main cursor-pointer">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                className="w-4 h-4 accent-brand-500"
              />
              <span>Default</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowAddressModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save Address</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showUpiModal} onClose={() => setShowUpiModal(false)} title="Link UPI ID">
        <form onSubmit={handleAddUpi} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Virtual Payment Address</label>
            <input
              type="text"
              value={newUpiHandle}
              onChange={(e) => setNewUpiHandle(e.target.value)}
              placeholder="e.g. name@okaxis"
              required
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-surface-border outline-none focus:border-brand-500 font-mono"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowUpiModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save UPI</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showCardModal} onClose={() => setShowCardModal(false)} title="Save Card">
        <form onSubmit={handleAddCard} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Bank Name</label>
            <input
              type="text"
              value={newCardForm.bank}
              onChange={(e) => setNewCardForm({ ...newCardForm, bank: e.target.value })}
              required
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slateText-main mb-1">Card Number</label>
            <input
              type="text"
              value={newCardForm.cardNumber}
              onChange={(e) => setNewCardForm({ ...newCardForm, cardNumber: e.target.value })}
              maxLength={19}
              required
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Expiry</label>
              <input
                type="text"
                value={newCardForm.expiry}
                onChange={(e) => setNewCardForm({ ...newCardForm, expiry: e.target.value })}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slateText-main mb-1">Network</label>
              <select
                value={newCardForm.network}
                onChange={(e) => setNewCardForm({ ...newCardForm, network: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-surface-border outline-none bg-white"
              >
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
                <option value="RuPay">RuPay</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-surface-border">
            <Button variant="secondary" onClick={() => setShowCardModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save Card</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CustomerDashboard;
