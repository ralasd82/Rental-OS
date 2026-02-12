
import React, { useMemo, useState } from 'react';
import { Search, ChevronRight, Plus, UserPlus, Building2, X, Users, TrendingUp, Wallet, AlertCircle } from 'lucide-react';
import { Tenant, Payment, Apartment } from '../types';

interface DashboardProps {
  tenants: Tenant[];
  payments: Payment[];
  apartments: Apartment[];
  onManageTenant: (tenantId: string) => void;
  onAddUnit: () => void;
  onAddTenant: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ tenants, payments, apartments, onManageTenant, onAddUnit, onAddTenant }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddMenu, setShowAddMenu] = useState(false);

  const stats = useMemo(() => {
    const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
    const activeTenants = tenants.filter(t => t.status === 'active').length;
    const totalProperties = apartments.length;
    
    // Simple calculation for monthly health
    const monthlyTarget = apartments.reduce((sum, a) => sum + a.monthlyRent, 0);
    
    return { totalCollected, activeTenants, totalProperties, monthlyTarget };
  }, [tenants, payments, apartments]);

  const displayTenants = useMemo(() => {
    if (!searchTerm) return tenants;
    return tenants.filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.unitNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tenants, searchTerm]);

  return (
    <div className="max-w-2xl mx-auto py-4 px-4 relative min-h-full pb-32">
      {/* Header Summary Cards */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-indigo-600 p-5 rounded-[32px] text-white shadow-xl shadow-indigo-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-white/20 rounded-xl">
              <Wallet size={18} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Revenue</span>
          </div>
          <p className="text-2xl font-black">${stats.totalCollected.toLocaleString()}</p>
          <p className="text-[9px] font-bold opacity-70 mt-1 uppercase">Total Collections</p>
        </div>
        <div className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <TrendingUp size={18} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active</span>
          </div>
          <p className="text-2xl font-black text-slate-900">{stats.activeTenants}</p>
          <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Occupied Units</p>
        </div>
      </div>

      {/* Search Input Area */}
      <div className="relative mb-8">
        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400">
          <Search size={20} />
        </div>
        <input 
          type="text" 
          placeholder="Search residents..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-14 pr-6 py-5 bg-white border border-slate-200 rounded-[24px] outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-900 shadow-sm placeholder:text-slate-300"
        />
      </div>

      {/* Tenants List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2 mb-2">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
             <Users size={14} /> 
             {searchTerm ? 'Results' : 'Resident Directory'}
           </h3>
           <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{displayTenants.length}</span>
        </div>
        
        <div className="space-y-3">
          {displayTenants.length > 0 ? (
            displayTenants.map(tenant => (
              <button 
                key={tenant.id}
                onClick={() => onManageTenant(tenant.id)}
                className="w-full flex items-center justify-between p-5 bg-white border border-slate-100 rounded-3xl hover:border-indigo-400 transition-all group shadow-sm active:scale-[0.97]"
              >
                <div className="flex items-center space-x-4 text-left">
                  <div className="w-14 h-14 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-[20px] flex items-center justify-center font-black text-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    {tenant.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-slate-900 text-lg">{tenant.name}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit {tenant.unitNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   {tenant.status === 'evicted' && <AlertCircle size={16} className="text-rose-500" />}
                   <ChevronRight size={20} className="text-slate-200 group-hover:text-indigo-400 transition-all" />
                </div>
              </button>
            ))
          ) : (
            <div className="py-20 text-center bg-slate-50 border border-dashed border-slate-200 rounded-[32px]">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs italic">
                {searchTerm ? `No results for "${searchTerm}"` : 'Your resident list is empty'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Plus Button Hub */}
      <div className="fixed bottom-28 right-6 lg:bottom-10 lg:right-10 flex flex-col items-end space-y-3 z-40">
        {showAddMenu && (
          <div className="bg-white p-2 rounded-[32px] shadow-2xl border border-slate-200 mb-2 space-y-1 animate-in slide-in-from-bottom-4 duration-200 min-w-[220px]">
            <button 
              onClick={() => { onAddTenant(); setShowAddMenu(false); }}
              className="flex items-center space-x-3 px-5 py-4 text-slate-700 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all w-full text-left group"
            >
              <UserPlus size={18} className="text-indigo-500 group-hover:text-white" />
              <span className="font-black text-[11px] uppercase tracking-wider">New Resident</span>
            </button>
            <div className="h-[1px] bg-slate-100 mx-2"></div>
            <button 
              onClick={() => { onAddUnit(); setShowAddMenu(false); }}
              className="flex items-center space-x-3 px-5 py-4 text-slate-700 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all w-full text-left group"
            >
              <Building2 size={18} className="text-slate-400 group-hover:text-white" />
              <span className="font-black text-[11px] uppercase tracking-wider">New Property</span>
            </button>
          </div>
        )}
        <button 
          onClick={() => setShowAddMenu(!showAddMenu)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-90 border-4 border-white ${showAddMenu ? 'bg-slate-900 text-white rotate-45' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
        >
          {showAddMenu ? <X size={24} /> : <Plus size={32} />}
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
