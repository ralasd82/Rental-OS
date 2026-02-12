
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, MapPin, Building2, Calendar, X, AlertTriangle, ChevronRight, Edit2 } from 'lucide-react';
import { Apartment } from '../types';

interface ApartmentManagerProps {
  apartments: Apartment[];
  onAdd: (apartment: Omit<Apartment, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, updates: Partial<Apartment>) => void;
  onDelete: (id: string) => void;
  initialOpenAdd?: boolean;
  onCloseAdd?: () => void;
}

const ApartmentManager: React.FC<ApartmentManagerProps> = ({ apartments, onAdd, onUpdate, onDelete, initialOpenAdd, onCloseAdd }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingApartmentId, setEditingApartmentId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<{id: string, name: string} | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    totalUnits: 1,
    monthlyRent: 0,
    rentDueDay: 1,
  });

  useEffect(() => {
    if (initialOpenAdd) setIsAdding(true);
  }, [initialOpenAdd]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingApartmentId) {
      onUpdate(editingApartmentId, formData);
      setEditingApartmentId(null);
    } else {
      onAdd(formData);
    }
    setFormData({ name: '', address: '', totalUnits: 1, monthlyRent: 0, rentDueDay: 1 });
    setIsAdding(false);
    if (onCloseAdd) onCloseAdd();
  };

  const handleEdit = (apt: Apartment) => {
    setFormData({
      name: apt.name,
      address: apt.address,
      totalUnits: apt.totalUnits,
      monthlyRent: apt.monthlyRent,
      rentDueDay: apt.rentDueDay || 1,
    });
    setEditingApartmentId(apt.id);
  };

  const triggerDelete = (id: string, name: string) => {
    setDeleteConfirmId({ id, name });
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      onDelete(deleteConfirmId.id);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-black text-slate-900">Property Inventory</h2>
        <button 
          onClick={() => {
            setFormData({ name: '', address: '', totalUnits: 1, monthlyRent: 0, rentDueDay: 1 });
            setEditingApartmentId(null);
            setIsAdding(true);
          }}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-[16px] shadow-lg shadow-indigo-200 font-bold transition-all active:scale-95 hover:bg-indigo-700"
        >
          <Plus size={18} />
          <span>New Property</span>
        </button>
      </div>

      {/* Add/Edit Property Modal */}
      {(isAdding || editingApartmentId) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-6">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50 shrink-0">
              <h3 className="text-lg font-black text-slate-900">{editingApartmentId ? 'Edit Property' : 'Register Property'}</h3>
              <button 
                onClick={() => { 
                  setIsAdding(false); 
                  setEditingApartmentId(null);
                  if (onCloseAdd) onCloseAdd(); 
                }}
                className="p-2 bg-white border border-slate-200 rounded-full text-slate-400 hover:text-slate-900 transition-all shadow-sm"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Building/Complex Name</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-indigo-600/5 transition-all shadow-inner"
                      placeholder="e.g. Azure Heights"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Unit Total</label>
                    <input 
                      required
                      type="number" 
                      value={formData.totalUnits}
                      onChange={e => setFormData({...formData, totalUnits: parseInt(e.target.value) || 1})}
                      className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white transition-all shadow-inner"
                      placeholder="e.g. 1"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Full Physical Address</label>
                  <input 
                    required
                    type="text" 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 font-bold text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-indigo-600/5 transition-all shadow-inner"
                    placeholder="Address, City, State"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Monthly Rent ($)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400 text-sm">$</span>
                      <input 
                        required
                        type="number" 
                        value={formData.monthlyRent || ''}
                        onChange={e => setFormData({...formData, monthlyRent: parseFloat(e.target.value) || 0})}
                        className="w-full bg-slate-100 border border-slate-200 rounded-2xl pl-8 pr-4 py-3 font-black text-slate-900 outline-none focus:bg-white transition-all shadow-inner text-sm"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Rent Due Day (1-31)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400 text-sm"><Calendar size={14} /></span>
                      <input 
                        required
                        type="number" 
                        min="1"
                        max="31"
                        value={formData.rentDueDay}
                        onChange={e => {
                          const val = Math.min(31, Math.max(1, parseInt(e.target.value) || 1));
                          setFormData({...formData, rentDueDay: val});
                        }}
                        className="w-full bg-slate-100 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 font-black text-slate-900 outline-none focus:bg-white transition-all shadow-inner text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-base shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 mt-2">
                {editingApartmentId ? 'Update Property' : 'Complete Registration'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200 p-8 text-center space-y-5">
            <div className="mx-auto w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center shadow-inner">
              <AlertTriangle size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">Delete Property?</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">
                This will purge <b>{deleteConfirmId.name}</b> and all associated resident data permanently.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button 
                onClick={confirmDelete}
                className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black text-sm transition-all hover:bg-rose-700 shadow-xl shadow-rose-200"
              >
                Delete Permanently
              </button>
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm transition-all hover:bg-slate-200"
              >
                Keep Records
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {apartments.map(apt => (
          <div key={apt.id} className="bg-white rounded-[24px] border-2 border-blue-400 shadow-sm p-7 relative group hover:border-blue-500 hover:shadow-xl hover:shadow-blue-50/50 transition-all flex flex-col h-full">
            <div className="flex justify-between items-start mb-8">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Building2 size={28} />
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => handleEdit(apt)}
                  className="p-3 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                  title="Edit Property"
                >
                  <Edit2 size={20} />
                </button>
                <button 
                  onClick={() => triggerDelete(apt.id, apt.name)}
                  className="p-3 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                  title="Delete Property"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{apt.name}</h3>
                <span className="bg-slate-100 text-slate-400 text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider">Unit {apt.totalUnits}</span>
              </div>
              <div className="flex items-start text-slate-400 text-xs font-bold leading-relaxed mb-4">
                <MapPin size={14} className="mr-2 mt-0.5 shrink-0" />
                {apt.address}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1.5 rounded-full w-fit">
                <Calendar size={12} />
                Due on day {apt.rentDueDay || 1}
              </div>
            </div>

            <div className="mt-10 pt-7 border-t border-slate-100 flex items-center justify-between">
               <div className="flex items-baseline space-x-1.5">
                  <span className="text-2xl font-black text-slate-900">${apt.monthlyRent.toLocaleString()}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">/ Month</span>
               </div>
               <div className="p-2 bg-slate-50 rounded-full text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                  <ChevronRight size={20} />
               </div>
            </div>
          </div>
        ))}
        {apartments.length === 0 && (
          <div className="col-span-full py-28 text-center bg-slate-50 rounded-[40px] border border-dashed border-slate-200">
             <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Building2 size={32} className="text-slate-300" />
             </div>
             <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Property inventory is empty</p>
             <button onClick={() => {
               setFormData({ name: '', address: '', totalUnits: 1, monthlyRent: 0, rentDueDay: 1 });
               setEditingApartmentId(null);
               setIsAdding(true);
             }} className="mt-6 text-indigo-600 font-black text-xs uppercase tracking-widest hover:underline decoration-2 underline-offset-4">Add your first unit</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApartmentManager;
