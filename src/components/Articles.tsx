import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Article } from '../types';
import { Search, Filter, BookOpen, ArrowLeft, Clock, Calendar, Bookmark, Info, Star } from 'lucide-react';

export const Articles: React.FC = () => {
  const { articles } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  const categories = ['All', 'Ingredients', 'Anti-Aging', 'Barrier Repair', 'Acne Guides', 'General'];

  const toggleBookmark = (id: string) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds(prev => prev.filter(bId => bId !== id));
    } else {
      setBookmarkedIds(prev => [...prev, id]);
    }
  };

  const filteredArticles = articles.filter(art => {
    const matchesSearch = art.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          art.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          art.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || art.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Render article content with lightweight Markdown bold/bullets parsing
  const formatArticleContent = (text: string) => {
    return text.split('\n').map((line, lineIdx) => {
      let content = line;
      
      const isBullet = content.trim().startsWith('* ') || content.trim().startsWith('- ');
      if (isBullet) {
        content = content.replace(/^[\*\-]\s+/, '');
      }

      const isHeader = content.trim().startsWith('### ') || content.trim().startsWith('## ');
      const isLargeHeader = content.trim().startsWith('# ') && !content.trim().startsWith('##');
      
      if (isHeader) {
        content = content.replace(/^#{2,3}\s+/, '');
      } else if (isLargeHeader) {
        content = content.replace(/^#\s+/, '');
      }

      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-extrabold text-slate-850 dark:text-slate-100">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < content.length) {
        parts.push(content.substring(lastIndex));
      }

      const renderedLine = parts.length > 0 ? parts : content;

      if (isLargeHeader) {
        return <h2 key={lineIdx} className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-6 mb-3 border-b border-slate-100 dark:border-slate-850 pb-2">{renderedLine}</h2>;
      }

      if (isHeader) {
        return <h3 key={lineIdx} className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 mt-5 mb-2.5">{renderedLine}</h3>;
      }
      
      if (isBullet) {
        return (
          <li key={lineIdx} className="ml-5 list-disc text-slate-600 dark:text-slate-400 pl-1 py-1 text-xs sm:text-sm">
            {renderedLine}
          </li>
        );
      }

      if (!content.trim()) return <div key={lineIdx} className="h-3" />;

      return <p key={lineIdx} className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed py-1.5">{renderedLine}</p>;
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 transition-all duration-300">
      
      {/* ARTICLE READER SCREEN (IF SELECTED) */}
      {selectedArticle ? (
        <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 rounded-[32px] overflow-hidden shadow-sm space-y-6 animate-fade-in">
          
          {/* Header Banner */}
          <div className="h-60 sm:h-80 relative bg-purple-50 overflow-hidden border-b border-purple-100/40 dark:border-purple-950/20">
            <img src={selectedArticle.imageUrl} alt={selectedArticle.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E071E] via-transparent to-transparent" />
            
            <button
              onClick={() => setSelectedArticle(null)}
              className="absolute top-6 left-6 px-4 py-2 bg-white/95 dark:bg-[#120B24]/95 hover:opacity-95 text-[#2D1B4E] dark:text-purple-100 font-bold rounded-full shadow text-xs flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Library
            </button>

            {/* Title floating on banner */}
            <div className="absolute bottom-6 left-6 right-6 space-y-2 text-white">
              <span className="px-2.5 py-1 bg-pink-500 text-white text-[9px] font-bold rounded-full uppercase tracking-wider">
                {selectedArticle.category}
              </span>
              <h1 className="text-xl sm:text-3xl font-serif italic tracking-tight leading-tight max-w-2xl">{selectedArticle.title}</h1>
              
              <div className="flex gap-4 items-center text-[10px] text-purple-200 font-semibold">
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Published {selectedArticle.date}</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 5 Min Read</span>
                <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Verified by DermaCare</span>
              </div>
            </div>
          </div>

          {/* Article Body */}
          <div className="px-6 sm:px-12 pb-12 max-w-3xl mx-auto space-y-6">
            
            {/* Summary Box */}
            <div className="p-5 bg-purple-50/50 dark:bg-purple-950/10 rounded-2xl border border-purple-100/30 dark:border-purple-900/20 text-[#2D1B4E] dark:text-purple-200">
              <span className="text-[10px] font-bold text-pink-500 uppercase tracking-widest block mb-1">Key Summary</span>
              <p className="text-xs leading-relaxed italic">
                "{selectedArticle.excerpt}"
              </p>
            </div>

            {/* Main Content */}
            <div className="prose dark:prose-invert max-w-none text-[#2D1B4E]/90 dark:text-purple-100/90">
              {formatArticleContent(selectedArticle.content)}
            </div>

            {/* Back CTA */}
            <div className="pt-6 border-t border-purple-100/40 dark:border-purple-950/40 flex justify-between items-center">
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-6 py-2.5 bg-purple-50 dark:bg-[#0E071E] hover:bg-purple-100 text-[#2D1B4E] dark:text-purple-300 font-bold rounded-full text-xs transition"
              >
                Back to Library
              </button>
              <button
                onClick={() => toggleBookmark(selectedArticle.id)}
                className={`px-5 py-2.5 border rounded-full transition flex items-center gap-1.5 text-xs font-bold ${bookmarkedIds.includes(selectedArticle.id) ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white border-transparent' : 'border-purple-100 dark:border-purple-900/40 text-[#2D1B4E] dark:text-purple-300'}`}
              >
                <Bookmark className={`w-4 h-4 ${bookmarkedIds.includes(selectedArticle.id) ? 'fill-current' : ''}`} /> {bookmarkedIds.includes(selectedArticle.id) ? 'Bookmarked' : 'Bookmark Article'}
              </button>
            </div>

          </div>

        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Header & Filter Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white">Skincare Library</h2>
              <p className="text-xs text-purple-400 dark:text-purple-300/60 mt-1">Acquire scientific dermatology insights to optimize your skin barrier</p>
            </div>

            {/* Search Bar */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-purple-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search articles & ingredients..."
                className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-900/40 text-xs rounded-xl focus:outline-none focus:border-pink-300 text-[#2D1B4E] dark:text-purple-100 transition"
              />
            </div>
          </div>

          {/* Filter Categories */}
          <div className="flex flex-wrap gap-2 pb-2 border-b border-purple-100/40 dark:border-purple-950/45 text-xs">
            <div className="flex items-center gap-1.5 text-purple-400 font-bold uppercase tracking-wider text-[10px] mr-2">
              <Filter className="w-4 h-4" /> Categories:
            </div>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full font-bold text-[10px] transition ${activeCategory === cat ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white' : 'bg-[#FAF9FF] dark:bg-[#120B24] border border-purple-100/20 dark:border-purple-900/10 text-purple-400 hover:bg-purple-100 dark:hover:bg-[#1E123D]'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Articles Grid */}
          <div className="grid sm:grid-cols-3 gap-6">
            {filteredArticles.length === 0 ? (
              <div className="col-span-full py-16 text-center text-xs text-purple-400 border border-dashed border-purple-100 dark:border-purple-900 rounded-[32px]">
                No articles matched your current query. Try adjusting search filters.
              </div>
            ) : (
              filteredArticles.map(art => (
                <div 
                  key={art.id} 
                  onClick={() => setSelectedArticle(art)}
                  className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 rounded-[32px] overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="h-40 overflow-hidden bg-purple-50 relative border-b border-purple-100/20 dark:border-purple-900/10">
                    <img src={art.imageUrl} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" referrerPolicy="no-referrer" />
                    <span className="absolute top-3 left-3 bg-white/90 dark:bg-[#120B24]/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-pink-500 uppercase border border-purple-100/30 dark:border-purple-900/30 shadow-sm">
                      {art.category}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <span className="text-[9px] text-purple-400 font-bold block">{art.date} • 5 Min Read</span>
                      <h4 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100 group-hover:text-pink-500 transition line-clamp-2 leading-snug">{art.title}</h4>
                      <p className="text-[11px] text-purple-900/60 dark:text-purple-300/60 leading-relaxed line-clamp-3">
                        {art.excerpt}
                      </p>
                    </div>

                    <span className="text-xs font-bold text-pink-500 group-hover:translate-x-1.5 transition duration-300 flex items-center gap-1">
                      Read Full Article <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      )}

    </div>
  );
};
