
import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Search, X, Home, Trash2, ChevronRight, Edit2, Check, DollarSign, FileText, Calendar, AlertTriangle } from 'lucide-react';
import { Apartment, Tenant, Payment } from '../types';

interface TenantManagerProps {
  tenants: Tenant[];
  apartments: Apartment[];
  payments: Payment[];
  onAdd: (tenant: Omit<Tenant, 'id'>, initialType?: Payment['type']) => void;
  onRemove: (id: string) => void;
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
  onUpdatePayment: (id: string, updates: Partial<Payment>) => void;
  onDeletePayment: (id: string) => void;
  initialTenantId?: string | null;
  initialOpenAdd?: boolean;
  onManagerClose?: () => void;
}

const TenantManager: React.FC<TenantManagerProps> = ({ 
  tenants, 
  apartments, 
  payments, 
  onAdd, 
  onRemove, 
  onAddPayment,
  onUpdatePayment,
  onDeletePayment,
  initialTenantId,
  initialOpenAdd,
  onManagerClose
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [activeManagerTenantId, setActiveManagerTenantId] = useState<string | null>(null);
  const [deleteConfirmTenant, setDeleteConfirmTenant] = useState<{id: string, name: string} | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showLedger, setShowLedger] = useState(false);
  
  // Enrollment-specific state (using string for the input to allow reliable decimal typing)
  const [enrollmentInitialAmount, setEnrollmentInitialAmount] = useState<string>('');
  const [enrollmentPaymentType, setEnrollmentPaymentType] = useState<Payment['type']>('security');

  // Edit Payment State
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Payment>>({});

  useEffect(() => {
    if (initialTenantId) {
      setActiveManagerTenantId(initialTenantId);
    }
  }, [initialTenantId]);

  useEffect(() => {
    if (initialOpenAdd) setIsAdding(true);
  }, [initialOpenAdd]);

  const activeTenant = useMemo(() => 
    tenants.find(t => t.id === activeManagerTenantId), 
    [tenants, activeManagerTenantId]
  );

  const tenantPayments = useMemo(() => {
    if (!activeTenant) return [];
    return payments
      .filter(p => p.tenantId === activeTenant.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [activeTenant, payments]);

  const [formData, setFormData] = useState({
    apartmentId: '',
    name: '',
    unitNumber: '',
    email: '',
    phone: '',
    checkInDate: new Date().toISOString().split('T')[0],
    advancePayment: 0,
    securityDeposit: 0,
    status: 'active' as const,
  });

  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentType, setPaymentType] = useState<Payment['type']>('rent');

  const financialStats = useMemo(() => {
    if (!activeTenant) return { billed: 0, paid: 0, overdue: 0, security: 0 };
    const apt = apartments.find(a => a.id === activeTenant.apartmentId);
    if (!apt) return { billed: 0, paid: 0, overdue: 0, security: 0 };

    const startDate = new Date(activeTenant.checkInDate);
    const today = new Date();
    const monthsElapsed = Math.max(1, (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth()) + 1);
    
    const totalBilled = monthsElapsed * apt.monthlyRent;
    const totalPaid = tenantPayments
      .filter(p => p.type !== 'security')
      .reduce((acc, p) => acc + p.amount, 0);

    const securityHeld = tenantPayments
      .filter(p => p.type === 'security')
      .reduce((acc, p) => acc + p.amount, 0);

    return { 
      billed: totalBilled, 
      paid: totalPaid, 
      overdue: Math.max(0, totalBilled - totalPaid),
      security: securityHeld
    };
  }, [activeTenant, apartments, tenantPayments]);

  const filteredTenants = useMemo(() => {
    return tenants.filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.unitNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tenants, searchTerm]);

  const handlePostPayment = () => {
    if (!activeTenant || !paymentAmount) return;
    onAddPayment({ 
      tenantId: activeTenant.id, 
      amount: paymentAmount, 
      type: paymentType, 
      date: new Date().toISOString() 
    });
    setPaymentAmount(0);
  };

  const handleEnrollTenant = (e: React.FormEvent) => {
    e.preventDefault();
    
    const amountNum = parseFloat(enrollmentInitialAmount) || 0;

    // Construct tenant object with correctly allocated initial funds
    const finalTenantData = {
      ...formData,
      securityDeposit: enrollmentPaymentType === 'security' ? amountNum : 0,
      advancePayment: enrollmentPaymentType !== 'security' ? amountNum : 0,
    };
    
    // Pass the payment type so handleAddTenant can categorize it correctly in the ledger
    onAdd(finalTenantData, enrollmentPaymentType);
    
    setIsAdding(false);
    setEnrollmentInitialAmount('');
    setEnrollmentPaymentType('security');
    setFormData({
      apartmentId: '',
      name: '',
      unitNumber: '',
      email: '',
      phone: '',
      checkInDate: new Date().toISOString().split('T')[0],
      advancePayment: 0,
      securityDeposit: 0,
      status: 'active' as const,
    });
    if (onManagerClose) onManagerClose();
  };

  const startEditingPayment = (payment: Payment) => {
    setEditingPaymentId(payment.id);
    setEditFormData(payment);
  };

  const saveEditedPayment = () => {
    if (editingPaymentId) {
      onUpdatePayment(editingPaymentId, editFormData);
      setEditingPaymentId(null);
    }
  };

  const initiateDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (activeTenant) {
      setDeleteConfirmTenant({ id: activeTenant.id, name: activeTenant.name });
    }
  };

  const confirmDeleteAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (deleteConfirmTenant) {
      onRemove(deleteConfirmTenant.id);
      setDeleteConfirmTenant(null);
      setActiveManagerTenantId(null);
      if (onManagerClose) onManagerClose();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900">Residents</h2>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 shadow-lg font-bold transition-all active:scale-95"
          >
            <Plus size={18} />
            <span>Add Tenant</span>
          </button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search name, room or phone..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-900 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 pb-20">
        {filteredTenants.map(tenant => {
          const apt = apartments.find(a => a.id === tenant.apartmentId);
          return (
            <div 
              key={tenant.id} 
              onClick={() => { setActiveManagerTenantId(tenant.id); setShowLedger(false); }}
              className="bg-white rounded-[20px] border-2 border-blue-400 p-5 hover:border-blue-500 hover:shadow-md transition-all shadow-sm cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-[18px] flex items-center justify-center font-black text-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    {tenant.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{tenant.name}</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mt-1">
                      <Home size={10} /> Unit {tenant.unitNumber} • {apt?.name}
                    </p>
                  </div>
                </div>
                <div className="bg-slate-50 p-2 rounded-full text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-400 transition-all">
                  <ChevronRight size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tenant Detail Modal */}
      {activeTenant && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[150] flex items-center justify-center p-6">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-xl max-h-[85vh] overflow-hidden animate-in zoom-in-95 border border-slate-200 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50 shrink-0">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-indigo-600 text-white rounded-[16px] flex items-center justify-center font-black text-xl shadow-lg">
                  {activeTenant.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-tight">{activeTenant.name}</h3>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Resident Profile</p>
                </div>
              </div>
              <button 
                onClick={() => { setActiveManagerTenantId(null); setEditingPaymentId(null); if (onManagerClose) onManagerClose(); }}
                className="p-2 bg-white border border-slate-200 rounded-full text-slate-400 hover:text-slate-900 transition-all shadow-sm"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Tabs */}
              <div className="flex bg-slate-100 p-1 rounded-[16px]">
                 <button onClick={() => setShowLedger(false)} className={`flex-1 py-2 rounded-[12px] font-black text-[10px] uppercase tracking-widest transition-all ${!showLedger ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Overview</button>
                 <button onClick={() => setShowLedger(true)} className={`flex-1 py-2 rounded-[12px] font-black text-[10px] uppercase tracking-widest transition-all ${showLedger ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Ledger</button>
              </div>

              {!showLedger ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-4 rounded-[20px] border border-slate-100">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Billed</p>
                      <p className="text-lg font-black text-slate-900">${financialStats.billed.toLocaleString()}</p>
                    </div>
                    <div className="bg-emerald-50 p-4 rounded-[20px] border border-emerald-100">
                      <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">Paid</p>
                      <p className="text-lg font-black text-emerald-700">${financialStats.paid.toLocaleString()}</p>
                    </div>
                    <div className={`p-4 rounded-[20px] border ${financialStats.overdue > 0 ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                      <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${financialStats.overdue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>Balance</p>
                      <p className={`text-lg font-black ${financialStats.overdue > 0 ? 'text-rose-700' : 'text-slate-900'}`}>${financialStats.overdue.toLocaleString()}</p>
                    </div>
                    <div className="bg-amber-50 p-4 rounded-[20px] border border-amber-100">
                      <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mb-1">Security</p>
                      <p className="text-lg font-black text-amber-700">${financialStats.security.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-4 bg-slate-50 p-6 rounded-[24px] border border-slate-100">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <DollarSign size={12} className="text-indigo-600" /> New Payment
                    </h4>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">$</span>
                        <input 
                          type="number" 
                          placeholder="0.00" 
                          value={paymentAmount || ''}
                          onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                          className="w-full pl-8 pr-4 py-3 bg-white border border-slate-200 rounded-2xl font-black text-lg outline-none focus:ring-4 focus:ring-indigo-600/10 text-slate-900 shadow-sm transition-all"
                        />
                      </div>
                      <button 
                        disabled={!paymentAmount}
                        onClick={handlePostPayment}
                        className="px-6 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-30 disabled:shadow-none"
                      >
                        Post
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(['rent', 'utility', 'advance', 'security'] as const).map(type => (
                        <button 
                          key={type}
                          onClick={() => setPaymentType(type)}
                          className={`flex-1 py-2 px-3 rounded-lg font-black text-[8px] uppercase tracking-widest transition-all ${paymentType === type ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white text-slate-400 border border-slate-200 hover:border-slate-300'}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <button 
                      onClick={initiateDelete}
                      className="flex items-center space-x-2 text-rose-500 font-bold hover:bg-rose-50 px-4 py-3 rounded-xl transition-all"
                    >
                      <Trash2 size={16} />
                      <span className="text-[10px] uppercase font-black tracking-wider">Terminate</span>
                    </button>
                    <div className="text-right">
                       <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-0.5">Onboarded</p>
                       <p className="text-xs font-black text-slate-800">{new Date(activeTenant.checkInDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="border border-slate-100 rounded-[24px] overflow-hidden bg-white shadow-sm">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                        <tr>
                          <th className="px-4 py-4">Date</th>
                          <th className="px-4 py-4">Category</th>
                          <th className="px-4 py-4">Amount</th>
                          <th className="px-4 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {tenantPayments.map(p => {
                          const isEditing = editingPaymentId === p.id;
                          return (
                            <tr key={p.id} className={`font-bold text-slate-700 hover:bg-slate-50 transition-colors ${isEditing ? 'bg-indigo-50/50' : ''}`}>
                              <td className="px-4 py-4 text-slate-600">
                                 {isEditing ? (
                                   <input type="date" value={editFormData.date?.split('T')[0]} onChange={e => setEditFormData({...editFormData, date: new Date(e.target.value).toISOString()})} className="bg-white border border-slate-200 rounded p-1 text-[10px] w-full" />
                                 ) : new Date(p.date).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-4">
                                 {isEditing ? (
                                   <select value={editFormData.type} onChange={e => setEditFormData({...editFormData, type: e.target.value as any})} className="bg-white border border-slate-200 rounded p-1 text-[10px] w-full">
                                     <option value="rent">Rent</option>
                                     <option value="security">Security</option>
                                     <option value="advance">Advance</option>
                                     <option value="utility">Utility</option>
                                   </select>
                                 ) : (
                                   <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-black ${p.type === 'security' ? 'bg-amber-100 text-amber-700' : p.type === 'rent' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                                     {p.type}
                                   </span>
                                 )}
                              </td>
                              <td className="px-4 py-4 font-black">
                                 {isEditing ? (
                                   <input type="number" value={editFormData.amount} onChange={e => setEditFormData({...editFormData, amount: parseFloat(e.target.value)})} className="bg-white border border-slate-200 rounded p-1 text-[10px] w-full" />
                                 ) : `$${p.amount.toLocaleString()}`}
                              </td>
                              <td className="px-4 py-4 text-right">
                                <div className="flex justify-end gap-1.5">
                                  {isEditing ? (
                                    <>
                                      <button onClick={saveEditedPayment} className="p-1.5 bg-emerald-100 text-emerald-600 rounded-md"><Check size={12}/></button>
                                      <button onClick={() => setEditingPaymentId(null)} className="p-1.5 bg-slate-100 text-slate-400 rounded-md"><X size={12}/></button>
                                    </>
                                  ) : (
                                    <>
                                      <button onClick={() => startEditingPayment(p)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md"><Edit2 size={12}/></button>
                                      <button onClick={() => onDeletePayment(p.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md"><Trash2 size={12}/></button>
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
          </div>
        </div>
      )}

      {/* Delete Resident Confirm */}
      {deleteConfirmTenant && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl z-[250] flex items-center justify-center p-6">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200 p-8 text-center space-y-5">
            <div className="mx-auto w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center shadow-inner">
              <AlertTriangle size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">Purge Resident?</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">
                Removing <b>{deleteConfirmTenant.name}</b> will delete all historical records permanently.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={confirmDeleteAction} className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black transition-all hover:bg-rose-700 active:scale-95 text-sm">Purge Records</button>
              <button onClick={() => setDeleteConfirmTenant(null)} className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black transition-all hover:bg-slate-200 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Resident Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[150] flex items-center justify-center p-6">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-8">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50 shrink-0">
              <h3 className="text-lg font-black text-slate-900">Enroll Resident</h3>
              <button 
                onClick={() => { setIsAdding(false); if (onManagerClose) onManagerClose(); }}
                className="p-2 bg-white border border-slate-200 rounded-full text-slate-400 hover:text-slate-900 transition-all shadow-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEnrollTenant} className="p-6 space-y-5 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Full Legal Name</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white text-sm" placeholder="e.g. Michael Smith" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Property</label>
                    <select required value={formData.apartmentId} onChange={e => setFormData({...formData, apartmentId: e.target.value})} className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white text-xs">
                      <option value="">Select...</option>
                      {apartments.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Unit ID</label>
                    <input required value={formData.unitNumber} onChange={e => setFormData({...formData, unitNumber: e.target.value})} className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white text-sm" placeholder="e.g. A-12" />
                  </div>
                </div>

                <div className="space-y-3 bg-slate-50 p-5 rounded-3xl border border-slate-100">
                  <div>
                    <label className="block text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1.5">Initial Fee ($)</label>
                    <input 
                      required 
                      type="text" 
                      inputMode="decimal"
                      value={enrollmentInitialAmount} 
                      onChange={e => {
                        const val = e.target.value;
                        if (val === '' || /^\d*\.?\d*$/.test(val)) {
                          setEnrollmentInitialAmount(val);
                        }
                      }} 
                      className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 font-black outline-none focus:ring-4 focus:ring-indigo-500/10 text-slate-900 text-sm" 
                      placeholder="0.00" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Category</label>
                    <div className="flex flex-wrap gap-1.5">
                      {(['security', 'advance', 'rent', 'utility'] as const).map(type => (
                        <button 
                          key={type}
                          type="button"
                          onClick={() => setEnrollmentPaymentType(type)}
                          className={`flex-1 py-2 px-2 rounded-lg font-black text-[8px] uppercase tracking-wider transition-all border-2 ${enrollmentPaymentType === type ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-400 border-slate-200'}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Date</label>
                  <input required type="date" value={formData.checkInDate} onChange={e => setFormData({...formData, checkInDate: e.target.value})} className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white text-sm" />
                </div>
              </div>
              
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-base shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 mt-2">Complete Enrollment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantManager;
