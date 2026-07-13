import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Star, ShieldCheck, Heart, Sparkles, Filter, Search, ShoppingBag } from 'lucide-react';

export const Recommendations: React.FC = () => {
  const { user, history, products, showToast } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [skinTypeFilter, setSkinTypeFilter] = useState('All');

  const latestScan = history.length > 0 ? history[0] : null;

  // Active Ingredient Definitions
  const activeIngredients = [
    { name: 'Niacinamide', type: 'Vitamin B3', benefit: 'Reduces pore size, regulates sebum, strengthens lipid barrier, and fades dark spots.', skin: 'All Skin Types' },
    { name: 'Salicylic Acid', type: 'Beta Hydroxy Acid (BHA)', benefit: 'Penetrates oil-clogged pores, exfoliates cellular debris, and prevents acne breakouts.', skin: 'Oily & Acne-Prone' },
    { name: 'Hyaluronic Acid', type: 'Humectant', benefit: 'Attracts and binds water up to 1000x its weight, deeply plumping skin from inside.', skin: 'Dehydrated & Dry' },
    { name: 'Retinol', type: 'Vitamin A Derivative', benefit: 'Boosts cell turnover, stimulates collagen production, and smooths wrinkles.', skin: 'Mature & Aging' },
    { name: 'Ceramides', type: 'Essential Lipids', benefit: 'Restores skin barrier cohesion, prevents transepidermal water loss, and calms redness.', skin: 'Dry & Sensitive' },
    { name: 'Azelaic Acid', type: 'Dicarboxylic Acid', benefit: 'Calms redness, resolves post-acne pigmentation, and exhibits mild antimicrobial effects.', skin: 'Acne-Prone & Pigmented' }
  ];

  // Default suggested ingredients based on user skin type
  const userSkinType = user?.skinType || 'Combination';
  const filteredIngredients = activeIngredients.filter(ing => 
    ing.skin === 'All Skin Types' || 
    ing.skin.toLowerCase().includes(userSkinType.toLowerCase()) ||
    (latestScan?.detectedConcerns.some(c => ing.skin.toLowerCase().includes(c.name.toLowerCase())))
  );

  // Filters for product catalog
  const categories = ['All', 'Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Treatment'];
  const skinTypes = ['All', 'Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.ingredients.some(ing => ing.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesSkinType = skinTypeFilter === 'All' || 
                            p.suitableSkinType.some(s => s.toLowerCase() === skinTypeFilter.toLowerCase() || s.toLowerCase() === 'all skin types' || s.toLowerCase() === 'all');
    
    return matchesSearch && matchesCategory && matchesSkinType;
  });

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      
      {/* 1. TAILORED ROUTINES SPLIT CARD */}
      <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] p-8 shadow-sm relative overflow-hidden">
        
        <div className="absolute top-0 right-0 w-44 h-44 bg-pink-100/20 dark:bg-pink-950/10 rounded-full blur-3xl -z-10" />

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-full bg-purple-50 dark:bg-purple-950/45 text-pink-500 flex items-center justify-center border border-purple-100 dark:border-purple-900/10">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-white">Your Tailored Skincare Regimen</h3>
            <p className="text-xs text-purple-400 dark:text-purple-300/60">Custom chronobiology routines derived from your {userSkinType} profile</p>
          </div>
        </div>

        {latestScan ? (
          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Morning Routine */}
            <div className="p-6 bg-amber-50/20 dark:bg-amber-950/10 rounded-[24px] border border-amber-100/40 dark:border-amber-900/10 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100/80 dark:bg-amber-950 text-xs font-bold text-amber-700 dark:text-amber-400">
                ☀️ Morning Protection Routine
              </span>
              <ul className="space-y-3.5 pt-2">
                {latestScan.recommendations.morning.map((step, i) => (
                  <li key={i} className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">{i+1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Night Routine */}
            <div className="p-6 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-[24px] border border-indigo-100/40 dark:border-indigo-900/10 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-100/80 dark:bg-indigo-950 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                🌙 Night Restorative Treatment
              </span>
              <ul className="space-y-3.5 pt-2">
                {latestScan.recommendations.night.map((step, i) => (
                  <li key={i} className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">{i+1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Fallback Morning */}
            <div className="p-6 bg-amber-50/20 dark:bg-amber-950/10 rounded-[24px] border border-amber-100/40 dark:border-amber-900/10 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100/80 dark:bg-amber-950 text-xs font-bold text-amber-700 dark:text-amber-400">
                ☀️ Morning Protection Routine
              </span>
              <ul className="space-y-3.5 pt-2">
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
                  <span><strong>Cleanser:</strong> Cleanse with a mild foaming cleanser to wash away overnight sebum.</span>
                </li>
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
                  <span><strong>Hydrate:</strong> Apply a light Hyaluronic Acid serum on damp face.</span>
                </li>
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
                  <span><strong>Lock-in:</strong> Apply a gel-cream moisturizer with Niacinamide to restore balance.</span>
                </li>
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">4</span>
                  <span><strong>Shield:</strong> Generously apply a Broad Spectrum SPF 50+ sunscreen.</span>
                </li>
              </ul>
            </div>

            {/* Fallback Night */}
            <div className="p-6 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-[24px] border border-indigo-100/40 dark:border-indigo-900/10 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-100/80 dark:bg-indigo-950 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                🌙 Night Restorative Treatment
              </span>
              <ul className="space-y-3.5 pt-2">
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
                  <span><strong>Cleanse:</strong> Thoroughly wash away daytime pollutant residues with a gentle wash.</span>
                </li>
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
                  <span><strong>Treat:</strong> Introduce Niacinamide or a low-strength Retinol (2-3 nights weekly) to boost renewal.</span>
                </li>
                <li className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-350/80 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
                  <span><strong>Restore:</strong> Seal with a dense, Ceramide-rich repair night cream.</span>
                </li>
              </ul>
            </div>

          </div>
        )}
      </div>

      {/* 2. INGREDIENTS COORDINATES */}
      <div className="space-y-4">
        <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-white">Targeted Active Ingredients</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {filteredIngredients.map((ing, i) => (
            <div key={i} className="p-6 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] space-y-3 shadow-sm hover:shadow-md transition">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100">{ing.name}</h4>
                  <span className="text-[9px] font-bold text-pink-500 uppercase tracking-widest">{ing.type}</span>
                </div>
                <span className="text-[8px] font-extrabold bg-[#FAF9FF] dark:bg-purple-950 text-purple-500 dark:text-purple-400 px-2 py-1 rounded-full border border-purple-100/40 dark:border-purple-900/20 uppercase">
                  {ing.skin}
                </span>
              </div>
              <p className="text-xs text-[#2D1B4E]/70 dark:text-purple-300/60 leading-relaxed">
                {ing.benefit}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. PRODUCT SHOWCASE SECTION */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-white">AI Approved Formulations</h3>
            <p className="text-xs text-purple-400 dark:text-purple-300/60">Discover suitable items optimized for your skin profiles</p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-purple-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search formulations..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-900/40 text-xs rounded-xl focus:outline-none focus:border-pink-300 transition"
            />
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap gap-4 items-center border-b border-purple-100/40 dark:border-purple-950/45 pb-4 text-xs">
          <div className="flex items-center gap-2 text-purple-450 font-bold uppercase tracking-widest text-[10px]">
            <Filter className="w-4 h-4 text-pink-500" /> Filters:
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-1.5 rounded-full font-bold text-[10px] transition ${categoryFilter === cat ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white' : 'bg-[#FAF9FF] dark:bg-[#120B24] border border-purple-100/20 dark:border-purple-900/10 text-purple-450 hover:bg-purple-100 dark:hover:bg-[#1E123D] text-purple-500'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-purple-100 dark:bg-purple-900/40" />

          <div className="flex flex-wrap gap-2">
            {skinTypes.map(st => (
              <button
                key={st}
                onClick={() => setSkinTypeFilter(st)}
                className={`px-4 py-1.5 rounded-full font-bold text-[10px] transition ${skinTypeFilter === st ? 'bg-purple-600 text-white' : 'bg-[#FAF9FF] dark:bg-[#120B24] border border-purple-100/20 dark:border-purple-900/10 text-purple-450 hover:bg-purple-100 dark:hover:bg-[#1E123D] text-purple-500'}`}
              >
                {st} Skin
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid sm:grid-cols-3 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-purple-400 border border-dashed border-purple-100 dark:border-purple-900 rounded-[32px]">
              No product formulations matched your filter combinations.
            </div>
          ) : (
            filteredProducts.map(prod => (
              <div key={prod.id} className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 rounded-[32px] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group">
                
                {/* Thumbnail */}
                <div className="h-40 overflow-hidden relative bg-purple-50 dark:bg-[#0E071E] flex items-center justify-center border-b border-purple-100/20 dark:border-purple-900/10">
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Category Badge */}
                  <span className="absolute top-3 left-3 bg-white/90 dark:bg-[#120B24]/90 backdrop-blur-md px-2.5 py-1 rounded-full font-bold text-[9px] text-pink-500 uppercase tracking-widest border border-purple-100/30 dark:border-purple-900/30 shadow-sm">
                    {prod.category}
                  </span>

                  {/* Rating Badge */}
                  <span className="absolute top-3 right-3 bg-amber-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-lg flex items-center gap-0.5 shadow">
                    <Star className="w-3.5 h-3.5 fill-current" /> {prod.rating}
                  </span>
                </div>

                {/* Info Container */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-purple-400 tracking-wider uppercase">{prod.brand}</span>
                    <h4 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100 line-clamp-1">{prod.name}</h4>
                    <p className="text-[11px] text-purple-900/60 dark:text-purple-300/60 leading-relaxed line-clamp-2">
                      Benefits: {prod.benefits.join(', ')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {/* Skin Type Badges */}
                    <div className="flex flex-wrap gap-1">
                      {prod.suitableSkinType.map((st, sidx) => (
                        <span key={sidx} className="px-1.5 py-0.5 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 font-bold text-[8px] rounded uppercase">
                          {st}
                        </span>
                      ))}
                    </div>

                    {/* Price and Action */}
                    <div className="flex justify-between items-center border-t border-purple-100/30 dark:border-purple-950/40 pt-3">
                      <span className="text-base font-black text-[#2D1B4E] dark:text-purple-150">${prod.price.toFixed(2)}</span>
                      <button 
                        onClick={() => showToast(`"${prod.name}" has been placed in your skincare bag!`, 'success')}
                        className="p-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-full flex items-center justify-center gap-1 transition-all duration-300 cursor-pointer shadow-sm hover:opacity-95"
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
