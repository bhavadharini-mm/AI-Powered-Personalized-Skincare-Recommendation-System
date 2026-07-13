import React, { useState, useEffect } from 'react';
import { useApp } from './AppContext';
import { User, Product, Article } from '../types';
import { Users, Eye, Plus, Trash2, Key, Star, FileText, BarChart, Settings, RefreshCw, ShoppingBag } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { token, showToast, triggerRefresh, products, articles } = useApp();
  
  const [activeTab, setActiveTab] = useState<'metrics' | 'users' | 'products' | 'articles'>('metrics');
  const [analytics, setAnalytics] = useState<any>(null);
  const [userList, setUserList] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Forms for Add Product
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Moisturizer');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdSkin, setNewProdSkin] = useState('All');
  const [newProdBenefits, setNewProdBenefits] = useState('');
  const [newProdImageUrl, setNewProdImageUrl] = useState('');

  // Forms for Add Article
  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtExcerpt, setNewArtExcerpt] = useState('');
  const [newArtContent, setNewArtContent] = useState('');
  const [newArtCategory, setNewArtCategory] = useState('General');

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      if (activeTab === 'metrics') {
        const res = await fetch('/api/admin/analytics', { headers });
        if (res.ok) setAnalytics(await res.json());
      } else if (activeTab === 'users') {
        const res = await fetch('/api/admin/users', { headers });
        if (res.ok) setUserList(await res.json());
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to fetch administration logs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = async (userId: string, currentRole: 'admin' | 'user') => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: nextRole })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`User role successfully updated to ${nextRole}.`, 'success');
      setUserList(prev => prev.map(u => u.id === userId ? { ...u, role: nextRole } : u));
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUserDelete = async (userId: string) => {
    if (!window.confirm('Are you absolutely certain you want to purge this user? All skin scans and diaries will be irreversibly erased.')) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast('User database record successfully deleted.', 'success');
      setUserList(prev => prev.filter(u => u.id !== userId));
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) {
      showToast('Product name and price are required.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newProdName,
          category: newProdCategory,
          price: parseFloat(newProdPrice),
          suitableSkinType: [newProdSkin],
          benefits: newProdBenefits.split(',').map(b => b.trim()),
          imageUrl: newProdImageUrl || undefined
        })
      });

      if (res.ok) {
        showToast('New premium skincare formulation added!', 'success');
        setNewProdName('');
        setNewProdPrice('');
        setNewProdBenefits('');
        setNewProdImageUrl('');
        triggerRefresh(); // Refresh global products list
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to create product formulation.', 'error');
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!window.confirm('Delete this product from catalog?')) return;
    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Skincare formulation removed from catalog.', 'success');
        triggerRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArtTitle || !newArtExcerpt || !newArtContent) {
      showToast('Please fulfill all required article logs.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newArtTitle,
          excerpt: newArtExcerpt,
          content: newArtContent,
          category: newArtCategory
        })
      });

      if (res.ok) {
        showToast('Clinical skincare article published!', 'success');
        setNewArtTitle('');
        setNewArtExcerpt('');
        setNewArtContent('');
        triggerRefresh();
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to publish article.', 'error');
    }
  };

  const handleDeleteArticle = async (artId: string) => {
    if (!window.confirm('Delete this article from library?')) return;
    try {
      const res = await fetch(`/api/articles/${artId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        showToast('Article successfully removed.', 'success');
        triggerRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] p-8 shadow-sm space-y-8 max-w-6xl mx-auto transition-all duration-300">
      
      {/* 1. ADMIN HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-purple-100 dark:border-purple-950/40 pb-5">
        <div>
          <h2 className="text-2xl font-serif italic text-[#2D1B4E] dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-pink-500" /> Admin Diagnostics Panel
          </h2>
          <p className="text-xs text-purple-400 dark:text-purple-300/60 mt-1">
            Global diagnostic statistics, user databases, product catalogs, and skincare guides
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-2 bg-purple-50 dark:bg-[#0E071E] p-1.5 rounded-full border border-purple-100 dark:border-purple-900/40 text-xs">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-4 py-2 rounded-full font-bold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'metrics' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm' : 'text-purple-400 dark:text-purple-300 hover:text-[#2D1B4E] dark:hover:text-white'}`}
          >
            <BarChart className="w-4 h-4" /> Global Metrics
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-full font-bold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'users' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm' : 'text-purple-400 dark:text-purple-300 hover:text-[#2D1B4E] dark:hover:text-white'}`}
          >
            <Users className="w-4 h-4" /> Users Database
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-full font-bold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'products' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm' : 'text-purple-400 dark:text-purple-300 hover:text-[#2D1B4E] dark:hover:text-white'}`}
          >
            <ShoppingBag className="w-4 h-4" /> Products Catalog
          </button>
          <button
            onClick={() => setActiveTab('articles')}
            className={`px-4 py-2 rounded-full font-bold transition flex items-center gap-1.5 cursor-pointer ${activeTab === 'articles' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm' : 'text-purple-400 dark:text-purple-300 hover:text-[#2D1B4E] dark:hover:text-white'}`}
          >
            <FileText className="w-4 h-4" /> Skincare Library
          </button>
        </div>
      </div>

      {/* 2. TAB CONTEXT */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-xs text-purple-400">
          <RefreshCw className="w-8 h-8 text-pink-500 animate-spin" />
          <span>Synchronizing administrative directories...</span>
        </div>
      )}

      {!loading && (
        <>
          {/* TAB: METRICS */}
          {activeTab === 'metrics' && analytics && (
            <div className="space-y-8 animate-fade-in">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                
                <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-950/40 rounded-[32px] shadow-sm text-center">
                  <span className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white block">{analytics.totalUsers}</span>
                  <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest block mt-1">Total Users</span>
                </div>

                <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-950/40 rounded-[32px] shadow-sm text-center">
                  <span className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white block">{analytics.totalScans}</span>
                  <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest block mt-1">Total AI Scans</span>
                </div>

                <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-950/40 rounded-[32px] shadow-sm text-center">
                  <span className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white block">{analytics.avgHealthScore}/100</span>
                  <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest block mt-1">Avg Health Score</span>
                </div>

                <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-950/40 rounded-[32px] shadow-sm text-center">
                  <span className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white block">{analytics.totalProducts + analytics.totalArticles}</span>
                  <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest block mt-1">Total Formulations</span>
                </div>

              </div>

              {/* Concern Breakdown Frequencies */}
              <div className="grid md:grid-cols-2 gap-8">
                
                <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-950/40 rounded-[32px] space-y-4">
                  <h4 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100 tracking-wider">Concern Frequency breakdown</h4>
                  <div className="space-y-3 pt-2">
                    {Object.keys(analytics.concernCounts).length === 0 ? (
                      <p className="text-xs text-purple-400 text-center py-6">No skin concern coordinates detected yet.</p>
                    ) : (
                      Object.entries(analytics.concernCounts).map(([concern, count]: [string, any]) => {
                        const pct = Math.min((count / analytics.totalScans) * 100, 100);
                        return (
                          <div key={concern} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-[#2D1B4E] dark:text-purple-100">
                              <span>{concern}</span>
                              <span className="text-pink-500">{count} Scans ({Math.round(pct)}%)</span>
                            </div>
                            <div className="w-full bg-purple-100/40 dark:bg-purple-950 h-2 rounded-full overflow-hidden">
                              <div style={{ width: `${pct}%` }} className="h-full bg-gradient-to-r from-purple-600 to-pink-500" />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-950/40 rounded-[32px] space-y-4">
                  <h4 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100 tracking-wider">Recent AI Scan Streams</h4>
                  <div className="space-y-3 divide-y divide-purple-100 dark:divide-purple-950 pt-2">
                    {analytics.recentAnalyses.length === 0 ? (
                      <p className="text-xs text-purple-400 text-center py-6">No diagnostics processed yet.</p>
                    ) : (
                      analytics.recentAnalyses.map((an: any) => (
                        <div key={an.id} className="flex justify-between items-center text-xs pt-3 first:pt-0">
                          <div>
                            <span className="font-serif italic text-sm text-[#2D1B4E] dark:text-purple-100 block">{an.userName}</span>
                            <span className="text-[10px] text-purple-400 block">{an.userEmail} • {new Date(an.date).toLocaleDateString()}</span>
                          </div>
                          <span className="px-3 py-1 bg-purple-100/40 dark:bg-purple-950 text-[#2D1B4E] dark:text-purple-300 font-bold rounded-full">
                            Score: {an.healthScore}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB: USERS DATABASE */}
          {activeTab === 'users' && (
            <div className="overflow-x-auto rounded-[32px] border border-purple-100 dark:border-purple-950/45 bg-[#FAF9FF] dark:bg-[#0E071E]/40">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-purple-50 dark:bg-[#0E071E] text-purple-450 font-bold uppercase tracking-widest border-b border-purple-100 dark:border-purple-950/45">
                    <th className="px-6 py-4 font-serif italic text-sm text-[#2D1B4E] dark:text-white">Name</th>
                    <th className="px-6 py-4">Email Coordinates</th>
                    <th className="px-6 py-4">Skin type</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-150/40 dark:divide-purple-950/45">
                  {userList.map(u => (
                    <tr key={u.id} className="hover:bg-purple-50/20 dark:hover:bg-[#120B24]/40 text-[#2D1B4E] dark:text-purple-200">
                      <td className="px-6 py-4 font-bold">{u.name}</td>
                      <td className="px-6 py-4">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 bg-[#FAF9FF] dark:bg-purple-950 border border-purple-100/50 dark:border-purple-900/40 font-bold rounded-full text-[10px]">
                          {u.skinType || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase ${u.role === 'admin' ? 'bg-pink-100 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400' : 'bg-purple-100 dark:bg-purple-950 text-[#2D1B4E] dark:text-purple-300'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex gap-2 justify-end">
                        <button
                          onClick={() => handleRoleToggle(u.id, u.role)}
                          className="px-3 py-1 bg-[#FAF9FF] hover:bg-purple-50 dark:bg-purple-950/60 text-[10px] font-bold rounded-full border border-purple-100 dark:border-purple-900/40 text-purple-600 dark:text-purple-300 cursor-pointer"
                        >
                          Toggle Role
                        </button>
                        <button
                          onClick={() => handleUserDelete(u.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB: PRODUCTS CATALOG */}
          {activeTab === 'products' && (
            <div className="grid md:grid-cols-3 gap-8">
              
              {/* Product Creator Form */}
              <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E]/40 rounded-[32px] border border-purple-100 dark:border-purple-950/45 space-y-4 h-fit">
                <h3 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100 flex items-center gap-1.5"><Plus className="w-4 h-4 text-pink-500" /> New formulation</h3>
                
                <form onSubmit={handleAddProduct} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Product Name</label>
                    <input
                      type="text"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="e.g. Cleansing Milky Balm"
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Category</label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                      >
                        <option value="Cleanser">Cleanser</option>
                        <option value="Serum">Serum</option>
                        <option value="Moisturizer">Moisturizer</option>
                        <option value="Sunscreen">Sunscreen</option>
                        <option value="Treatment">Treatment</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        placeholder="19.99"
                        className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Suitable Skin Type</label>
                    <select
                      value={newProdSkin}
                      onChange={(e) => setNewProdSkin(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                    >
                      <option value="All Skin Types">All Skin Types</option>
                      <option value="Oily">Oily Skin</option>
                      <option value="Dry">Dry Skin</option>
                      <option value="Combination">Combination Skin</option>
                      <option value="Sensitive">Sensitive Skin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Benefits (comma separated)</label>
                    <input
                      type="text"
                      value={newProdBenefits}
                      onChange={(e) => setNewProdBenefits(e.target.value)}
                      placeholder="e.g. Soothes redness, Hydrates"
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Image URL (Optional)</label>
                    <input
                      type="text"
                      value={newProdImageUrl}
                      onChange={(e) => setNewProdImageUrl(e.target.value)}
                      placeholder="Unsplash direct link..."
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full text-xs transition cursor-pointer"
                  >
                    Add Product formulation
                  </button>
                </form>
              </div>

              {/* Product list */}
              <div className="md:col-span-2 space-y-3.5 max-h-[500px] overflow-y-auto pr-2">
                {products.map(p => (
                  <div key={p.id} className="p-4 bg-[#FAF9FF] dark:bg-[#0E071E]/40 border border-purple-100 dark:border-purple-950/40 rounded-[32px] flex justify-between items-center text-xs">
                    <div className="flex gap-3 items-center">
                      <img src={p.imageUrl} alt="Prod" className="w-10 h-10 object-cover rounded-xl border border-purple-100 dark:border-purple-900" referrerPolicy="no-referrer" />
                      <div>
                        <span className="font-serif italic text-sm text-[#2D1B4E] dark:text-purple-100 block">{p.name}</span>
                        <span className="text-[10px] text-purple-400 block">{p.category} • {p.suitableSkinType.join(', ')} • ${p.price}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB: SKINCARE LIBRARY */}
          {activeTab === 'articles' && (
            <div className="grid md:grid-cols-3 gap-8">
              
              {/* Article creator form */}
              <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E]/40 rounded-[32px] border border-purple-100 dark:border-purple-950/45 space-y-4 h-fit">
                <h3 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100 flex items-center gap-1.5"><Plus className="w-4 h-4 text-pink-500" /> Publish Article</h3>
                
                <form onSubmit={handleAddArticle} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Article Title</label>
                    <input
                      type="text"
                      value={newArtTitle}
                      onChange={(e) => setNewArtTitle(e.target.value)}
                      placeholder="e.g. The Science of Hydration"
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Short Excerpt</label>
                    <input
                      type="text"
                      value={newArtExcerpt}
                      onChange={(e) => setNewArtExcerpt(e.target.value)}
                      placeholder="Summary sentence..."
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Category</label>
                    <select
                      value={newArtCategory}
                      onChange={(e) => setNewArtCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                    >
                      <option value="Ingredients">Ingredients</option>
                      <option value="Anti-Aging">Anti-Aging</option>
                      <option value="Barrier Repair">Barrier Repair</option>
                      <option value="Acne Guides">Acne Guides</option>
                      <option value="General">General Wellness</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest">Full Markdown Content</label>
                    <textarea
                      rows={5}
                      value={newArtContent}
                      onChange={(e) => setNewArtContent(e.target.value)}
                      placeholder="Write markdown compatible content here..."
                      className="w-full px-3 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-white dark:bg-[#120B24] text-xs focus:outline-none"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full text-xs transition cursor-pointer"
                  >
                    Publish Article
                  </button>
                </form>
              </div>

              {/* Articles list */}
              <div className="md:col-span-2 space-y-3.5 max-h-[500px] overflow-y-auto pr-2">
                {articles.map(a => (
                  <div key={a.id} className="p-4 bg-[#FAF9FF] dark:bg-[#0E071E]/40 border border-purple-100 dark:border-purple-950/40 rounded-[32px] flex justify-between items-center text-xs">
                    <div className="flex gap-3 items-center">
                      <img src={a.imageUrl} alt="Art" className="w-10 h-10 object-cover rounded-xl border border-purple-100 dark:border-purple-900" referrerPolicy="no-referrer" />
                      <div>
                        <span className="font-serif italic text-sm text-[#2D1B4E] dark:text-purple-100 block">{a.title}</span>
                        <span className="text-[10px] text-purple-400 block">{a.category} • Published {a.date}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteArticle(a.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
};
