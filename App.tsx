
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  History, 
  Settings,
  TrendingUp,
  Edit2,
  Trash2,
  X,
  Check
} from 'lucide-react';
import { Apartment, Tenant, Payment, AppState } from './types';
import Dashboard from './components/Dashboard';
import ApartmentManager from './components/ApartmentManager';
import TenantManager from './components/TenantManager';

const INITIAL_STATE: AppState = {
  apartments: [
    { id: '1', name: 'Pineview Estates', address: '456 Pine St', totalUnits: 12, monthlyRent: 1200, rentDueDay: 1, createdAt: Date.now() },
  ],
  tenants: [
    { 
      id: 't1', 
      apartmentId: '1', 
      name: 'Alice Johnson', 
      unitNumber: '101', 
      email: 'alice@example.com', 
      phone: '555-0101', 
      checkInDate: '2024-01-01', 
      advancePayment: 1200, 
      securityDeposit: 1200, 
      status: 'active' 
    },
  ],
  payments: [
    { id: 'p1', tenantId: 't1', amount: 1200, date: '2024-01-01', type: 'advance' },
    { id: 'p2', tenantId: 't1', amount: 1200, date: '2024-02-05', type: 'rent' },
    { id: 'p3', tenantId: 't1', amount: 1200, date: '2024-01-01', type: 'security' },
  ],
  expenses: []
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'apartments' | 'tenants' | 'history'>('dashboard');
  const [targetTenantId, setTargetTenantId] = useState<string | null>(null);
  const [openUnitAdd, setOpenUnitAdd] = useState(false);
  const [openTenantAdd, setOpenTenantAdd] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Payment>>({});
  
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('rentmaster_v14_state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem('rentmaster_v14_state', JSON.stringify(state));
  }, [state]);

  const handleAddApartment = (apt: Omit<Apartment, 'id' | 'createdAt'>) => {
    const newApt: Apartment = { 
      ...apt, 
      id: crypto.randomUUID(), 
      totalUnits: apt.totalUnits || 1, 
      createdAt: Date.now() 
    };
    setState(prev => ({ ...prev, apartments: [...prev.apartments, newApt] }));
    setOpenUnitAdd(false);
  };

  const handleUpdateApartment = (id: string, updates: Partial<Apartment>) => {
    setState(prev => ({
      ...prev,
      apartments: prev.apartments.map(a => a.id === id ? { ...a, ...updates } : a)
    }));
  };

  const handleRemoveApartment = (id: string) => {
    setState(prev => {
      const remainingApts = prev.apartments.filter(a => a.id !== id);
      const remainingTenants = prev.tenants.filter(t => t.apartmentId !== id);
      const remainingPayments = prev.payments.filter(p => remainingTenants.some(t => t.id === p.tenantId));
      return {
        ...prev,
        apartments: remainingApts,
        tenants: remainingTenants,
        payments: remainingPayments
      };
    });
  };

  const handleAddTenant = (tenant: Omit<Tenant, 'id'>, initialPaymentType?: Payment['type']) => {
    const newTenant: Tenant = { ...tenant, id: crypto.randomUUID() };
    const newPayments = [...state.payments];
    
    // Record initial security deposit if applicable
    if (tenant.securityDeposit > 0) {
      newPayments.push({
        id: crypto.randomUUID(),
        tenantId: newTenant.id,
        amount: tenant.securityDeposit,
        date: new Date().toISOString(),
        type: 'security',
        note: 'Initial Security Deposit'
      });
    }

    // Record other initial payments (Rent, Advance, etc.)
    if (tenant.advancePayment > 0) {
      newPayments.push({
        id: crypto.randomUUID(),
        tenantId: newTenant.id,
        amount: tenant.advancePayment,
        date: new Date().toISOString(),
        type: initialPaymentType || 'advance',
        note: `Initial ${initialPaymentType || 'Payment'}`
      });
    }

    setState(prev => ({ ...prev, tenants: [...prev.tenants, newTenant], payments: newPayments }));
    setOpenTenantAdd(false);
  };

  const handleRemoveTenant = (id: string) => {
    setState(prev => ({
      ...prev,
      tenants: prev.tenants.filter(t => t.id !== id),
      payments: prev.payments.filter(p => p.tenantId !== id)
    }));
  };

  const handleAddPayment = (payment: Omit<Payment, 'id'>) => {
    setState(prev => ({ 
      ...prev, 
      payments: [...prev.payments, { ...payment, id: crypto.randomUUID() }] 
    }));
  };

  const handleDeletePayment = (paymentId: string) => {
    setState(prev => ({
      ...prev,
      payments: prev.payments.filter(p => p.id !== paymentId)
    }));
  };

  const handleUpdatePayment = (paymentId: string, updates: Partial<Payment>) => {
    setState(prev => ({
      ...prev,
      payments: prev.payments.map(p => p.id === paymentId ? { ...p, ...updates } : p)
    }));
    setEditingPaymentId(null);
  };

  const startEditingPayment = (payment: Payment) => {
    setEditingPaymentId(payment.id);
    setEditFormData(payment);
  };

  const handleManageTenant = (tenantId: string) => {
    setTargetTenantId(tenantId);
    setActiveTab('tenants');
  };

  const handleQuickAddUnit = () => {
    setActiveTab('apartments');
    setOpenUnitAdd(true);
  };

  const handleQuickAddTenant = () => {
    setActiveTab('tenants');
    setOpenTenantAdd(true);
  };

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'apartments', label: 'Units', icon: Building2 },
    { id: 'tenants', label: 'Tenants', icon: Users },
    { id: 'history', label: 'Ledger', icon: History },
  ];

  return (
    <div className="flex h-screen bg-white lg:bg-slate-50 overflow-hidden font-['Inter']">
      {/* Sidebar - Desktop */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col hidden lg:flex border-r border-slate-800 shadow-2xl z-20">
        <div className="p-10 flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-[18px] flex items-center justify-center shadow-lg shadow-indigo-600/40 rotate-6">
            <TrendingUp className="text-white" size={24} />
          </div>
          <span className="text-2xl font-black tracking-tighter uppercase">RentMaster</span>
        </div>

        <nav className="flex-1 mt-6 px-6 space-y-3">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setTargetTenantId(null);
                setOpenUnitAdd(false);
                setOpenTenantAdd(false);
              }}
              className={`w-full flex items-center space-x-3 px-6 py-4 rounded-2xl transition-all font-black text-sm ${
                activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <item.icon size={20} strokeWidth={2.5} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 mt-auto border-t border-slate-800">
           <button className="flex items-center space-x-3 text-slate-500 hover:text-white transition-all font-bold group">
             <Settings size={20} className="group-hover:rotate-45 transition-transform" />
             <span>Settings</span>
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden relative pb-24 lg:pb-0">
        <header className="h-20 bg-white border-b border-slate-100 px-6 lg:px-10 flex items-center justify-between z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <div className="lg:hidden w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl lg:text-2xl font-black text-slate-900 capitalize tracking-tight">{activeTab}</h1>
              <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.2em]">Rental OS</p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10">
          {activeTab === 'dashboard' && (
            <Dashboard 
              tenants={state.tenants} 
              payments={state.payments}
              apartments={state.apartments}
              onManageTenant={handleManageTenant} 
              onAddUnit={handleQuickAddUnit}
              onAddTenant={handleQuickAddTenant}
            />
          )}
          
          {activeTab === 'apartments' && (
            <ApartmentManager 
              apartments={state.apartments} 
              onAdd={handleAddApartment} 
              onUpdate={handleUpdateApartment}
              onDelete={handleRemoveApartment} 
              initialOpenAdd={openUnitAdd}
              onCloseAdd={() => setOpenUnitAdd(false)}
            />
          )}

          {activeTab === 'tenants' && (
            <TenantManager 
              tenants={state.tenants} 
              apartments={state.apartments} 
              payments={state.payments} 
              onAdd={handleAddTenant} 
              onRemove={handleRemoveTenant}
              onAddPayment={handleAddPayment}
              onUpdatePayment={handleUpdatePayment}
              onDeletePayment={handleDeletePayment}
              initialTenantId={targetTenantId}
              initialOpenAdd={openTenantAdd}
              onManagerClose={() => { setTargetTenantId(null); setOpenTenantAdd(false); }}
            />
          )}

          {activeTab === 'history' && (
            <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
               <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                 <h2 className="text-xl font-black text-slate-900">Transaction Ledger</h2>
                 <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{state.payments.length} Records</span>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                      <tr>
                        <th className="px-8 py-4">Date</th>
                        <th className="px-8 py-4">Tenant</th>
                        <th className="px-8 py-4">Type</th>
                        <th className="px-8 py-4">Amount</th>
                        <th className="px-8 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
                      {[...state.payments].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(p => {
                        const t = state.tenants.find(ten => ten.id === p.tenantId);
                        const isEditing = editingPaymentId === p.id;
                        return (
                          <tr key={p.id} className={`text-xs hover:bg-slate-50 transition-all ${isEditing ? 'bg-indigo-50/50' : ''}`}>
                            <td className="px-8 py-5 text-slate-600 font-medium">
                              {isEditing ? (
                                <input 
                                  type="date" 
                                  value={editFormData.date?.split('T')[0]} 
                                  onChange={e => setEditFormData({...editFormData, date: new Date(e.target.value).toISOString()})}
                                  className="bg-white border border-slate-200 rounded p-1 text-slate-900"
                                />
                              ) : (
                                new Date(p.date).toLocaleDateString()
                              )}
                            </td>
                            <td className="px-8 py-5 text-slate-900 font-black">{t?.name || 'Deleted'}</td>
                            <td className="px-8 py-5">
                               {isEditing ? (
                                 <select 
                                   value={editFormData.type} 
                                   onChange={e => setEditFormData({...editFormData, type: e.target.value as any})}
                                   className="bg-white border border-slate-200 rounded p-1 text-slate-900"
                                 >
                                   <option value="rent">Rent</option>
                                   <option value="security">Security</option>
                                   <option value="advance">Advance</option>
                                   <option value="utility">Utility</option>
                                 </select>
                               ) : (
                                 <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${p.type === 'security' ? 'bg-amber-100 text-amber-700' : p.type === 'rent' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                                   {p.type}
                                 </span>
                               )}
                            </td>
                            <td className="px-8 py-5 font-black text-slate-900 text-sm">
                              {isEditing ? (
                                <input 
                                  type="number" 
                                  value={editFormData.amount} 
                                  onChange={e => setEditFormData({...editFormData, amount: parseFloat(e.target.value)})}
                                  className="bg-white border border-slate-200 rounded p-1 text-slate-900 w-24"
                                />
                              ) : (
                                `$${p.amount.toLocaleString()}`
                              )}
                            </td>
                            <td className="px-8 py-5 text-right">
                              <div className="flex justify-end gap-2">
                                {isEditing ? (
                                  <>
                                    <button 
                                      onClick={() => handleUpdatePayment(p.id, editFormData)}
                                      className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200"
                                    >
                                      <Check size={14} />
                                    </button>
                                    <button 
                                      onClick={() => setEditingPaymentId(null)}
                                      className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
                                    >
                                      <X size={14} />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button 
                                      onClick={() => startEditingPayment(p)}
                                      className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                    >
                                      <Edit2 size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleDeletePayment(p.id)}
                                      className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                 </table>
               </div>
            </div>
          )}
        </div>

        <nav className="lg:hidden fixed bottom-6 left-6 right-6 h-20 bg-slate-900/95 backdrop-blur-xl text-white rounded-[28px] px-6 flex items-center justify-around shadow-2xl z-50 border border-slate-800/50">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setTargetTenantId(null);
                setOpenUnitAdd(false);
                setOpenTenantAdd(false);
              }}
              className={`flex flex-col items-center justify-center space-y-1.5 relative transition-all active:scale-90 ${
                activeTab === item.id ? 'text-indigo-400' : 'text-slate-500'
              }`}
            >
              <item.icon size={22} strokeWidth={activeTab === item.id ? 3 : 2} />
              <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
              {activeTab === item.id && (
                <span className="absolute -top-3 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
              )}
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default App;
