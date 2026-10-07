import React, { useState, useEffect, useRef } from 'react';
import { Search, Package, Box, ChevronRight, X } from 'lucide-react';
import { dataService } from '../services/dataService';
import { Product, PackageItem } from '../types';

interface GlobalSearchProps {
  onSelectProduct: (product: Product) => void;
  onSelectPackage: (pkg: PackageItem) => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({
  onSelectProduct,
  onSelectPackage,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<{ products: Product[]; packages: PackageItem[] }>({
    products: [],
    packages: [],
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length > 0) {
      const res = dataService.globalSearch(query);
      setResults(res);
      setIsOpen(true);
    } else {
      setResults({ products: [], packages: [] });
      setIsOpen(false);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
  };

  const hasResults = results.products.length > 0 || results.packages.length > 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setIsOpen(true)}
          placeholder="Search products, packages or supersystems..."
          className="w-full pl-10 pr-9 py-2 bg-slate-100/90 focus:bg-white text-slate-800 placeholder-slate-400 text-sm rounded-xl border border-slate-200/80 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 max-h-[75vh] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150">
          {!hasResults ? (
            <div className="p-6 text-center text-slate-500 text-sm">
              No products, packages or supersystems matching <span className="font-semibold text-slate-700">"{query}"</span>
            </div>
          ) : (
            <div className="p-2 divide-y divide-slate-100">
              {results.products.length > 0 && (
                <div className="py-2">
                  <div className="px-3 py-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5 text-teal-600" />
                    Products ({results.products.length})
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {results.products.map((prod) => (
                      <button
                        key={prod.id}
                        onClick={() => {
                          onSelectProduct(prod);
                          setIsOpen(false);
                          setQuery('');
                        }}
                        className="w-full px-3 py-2 text-left rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-800 group-hover:text-teal-700">
                            {prod.name}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span>Bulk: <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-700">{prod.bulk}</code></span>
                            <span>•</span>
                            <span className="text-teal-600 font-medium">{prod.packageCount} connected</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.packages.length > 0 && (
                <div className="py-2">
                  <div className="px-3 py-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-indigo-600" />
                    Packages & Supersystems ({results.packages.length})
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {results.packages.map((pkg) => (
                      <button
                        key={pkg.id}
                        onClick={() => {
                          onSelectPackage(pkg);
                          setIsOpen(false);
                          setQuery('');
                        }}
                        className="w-full px-3 py-2 text-left rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700 flex items-center gap-2">
                            {pkg.name}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              pkg.category === 'Super System' ? 'bg-cyan-50 text-cyan-700' : 'bg-emerald-50 text-emerald-700'
                            }`}>
                              {pkg.category}
                            </span>
                            <span>•</span>
                            <span className="text-indigo-600 font-medium">{pkg.productCount} Products</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
