import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, AlertCircle, Layers, X, Loader2 } from 'lucide-react';
import { db } from '../services/database.ts';
import { SharedMaterial } from '../types';

interface InventoryManagementProps {
  notify: (msg: string, type?: 'success' | 'info') => void;
}

const SharedMaterials: React.FC<InventoryManagementProps> = ({ notify }) => {
  const [materials, setMaterials] = useState<SharedMaterial[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Brochure' as SharedMaterial['category'],
    stock: 0,
    unit: 'pcs'
  });

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    setLoading(true);
    const items = await db.getSharedMaterials();
    setMaterials(items);
    setLoading(false);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const id = `MAT-${Date.now()}`;
    const item: SharedMaterial = {
      ...newItem,
      id
    };
    
    try {
      await db.saveSharedMaterial(item);
      await loadMaterials();
      setIsModalOpen(false);
      notify(`${item.name} added to shared materials index.`, 'success');
      setNewItem({ name: '', category: 'Brochure', stock: 0, unit: 'pcs' });
    } catch (error) {
      console.error("Add material error:", error);
      notify("Failed to add material item", "info");
    } finally {
      setLoading(false);
    }
  };

  const adjustStock = async (id: string, delta: number) => {
    const item = materials.find(i => i.id === id);
    if (!item) return;
    
    const updatedStock = Math.max(0, item.stock + delta);
    const updatedItem = { ...item, stock: updatedStock };
    
    try {
      await db.saveSharedMaterial(updatedItem);
      await loadMaterials();
      notify(`Stock updated for ${item.name}: ${updatedStock} ${item.unit} remaining.`, 'info');
    } catch (error) {
      console.error("Adjust stock error:", error);
      notify("Failed to adjust stock", "info");
    }
  };

  const filtered = materials.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Shared Materials Index</h2>
          <p className="text-slate-500">Manage promotional, scientific literature, and sample distributions</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-indigo-700 shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Add Material / Sample
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 text-sm font-medium">Out of Stock Alerts</p>
            <AlertCircle className="w-5 h-5 text-rose-500" />
          </div>
          <h3 className="text-3xl font-bold text-rose-500">
            {materials.filter(i => i.stock === 0).length}
          </h3>
          <p className="text-xs text-slate-400 mt-2">Materials requiring immediate replenishment</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 text-sm font-medium">Literature Items</p>
            <Package className="w-5 h-5 text-indigo-500" />
          </div>
          <h3 className="text-3xl font-bold text-slate-800">
            {materials.filter(i => i.category === 'Brochure' || i.category === 'Clinical Study').length}
          </h3>
          <p className="text-xs text-slate-400 mt-2">Clinical files in representative database</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <p className="text-slate-500 text-sm font-medium">Sample Sets</p>
            <Layers className="w-5 h-5 text-emerald-500" />
          </div>
          <h3 className="text-3xl font-bold text-emerald-500">
            {materials.filter(i => i.category === 'Sample').length}
          </h3>
          <p className="text-xs text-slate-400 mt-2">Sample kits currently stored</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm relative min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          </div>
        )}

        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search shared materials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Material / Sample Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Stock Level</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-bold text-slate-800">{item.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono uppercase font-semibold">{item.id}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border bg-indigo-50 text-indigo-700 border-indigo-100">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-600">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${item.stock === 0 ? 'text-rose-500' : 'text-slate-700'}`}>
                        {item.stock}
                      </span>
                      <span className="text-xs text-slate-400">{item.unit}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {item.stock === 0 ? (
                      <span className="flex items-center gap-1 text-rose-600 text-[10px] font-black uppercase border border-rose-100 bg-rose-50 px-2.5 py-1 rounded-lg">
                        Low / Out of Stock
                      </span>
                    ) : (
                      <span className="text-emerald-600 text-[10px] font-black uppercase border border-emerald-100 bg-emerald-50 px-2.5 py-1 rounded-lg">In Stock</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        disabled={item.stock === 0}
                        onClick={() => adjustStock(item.id, -10)}
                        className="p-1.5 px-3 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors font-bold text-xs"
                      >
                        -10
                      </button>
                      <button 
                        onClick={() => adjustStock(item.id, 10)}
                        className="p-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-colors font-bold text-xs"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Add New CRM Material</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Material Name</label>
                <input required type="text" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="e.g. Cardivas GP brochure" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value as any})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <option>Brochure</option>
                    <option>Sample</option>
                    <option>Clinical Study</option>
                    <option>Presentation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Unit</label>
                  <input required type="text" value={newItem.unit} onChange={e => setNewItem({...newItem, unit: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="e.g. pcs, tabs, packs" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Initial Stock</label>
                <input required type="number" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: parseInt(e.target.value) || 0})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold transition-colors mt-4">
                Add Material
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SharedMaterials;
export { SharedMaterials as InventoryManagement };
