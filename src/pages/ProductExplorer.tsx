import React, { useState, useMemo } from 'react';
import { Product, PackageItem } from '../types';
import { dataService } from '../services/dataService';
import { RelationshipDiagram } from '../components/RelationshipDiagram';
import {
  Box,
  Search,
  X,
  Copy,
  Download,
  Layers,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  FileSpreadsheet,
  CheckCircle2,
} from 'lucide-react';

interface ProductExplorerProps {
  selectedProduct: Product | null;
  onSelectProduct: (product: Product | null) => void;
  onNavigateToPackage: (pkg: PackageItem) => void;
  onShowToast: (msg: string) => void;
}

export const ProductExplorer: React.FC<ProductExplorerProps> = ({
  selectedProduct,
  onSelectProduct,
  onNavigateToPackage,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterWithRelsOnly, setFilterWithRelsOnly] = useState(false);

  const allProducts = dataService.getAllProducts();
  const allPackages = dataService.getAllPackages();

  const filteredProducts = useMemo(() => {
    return dataService.searchProducts(searchTerm, filterWithRelsOnly);
  }, [searchTerm, filterWithRelsOnly]);

  const handleCopyProduct = (prod: Product) => {
    const text = dataService.formatProductClipboard(prod);
    navigator.clipboard.writeText(text);
    onShowToast(`Copied details for ${prod.name} to clipboard`);
  };

  const handleExportProduct = (prod: Product) => {
    dataService.exportProductCSV(prod);
    onShowToast(`Exported CSV for ${prod.name}`);
  };

  return (
    <div className="space-y-6 py-4">
      
      {/* Detail View Mode */}
      {selectedProduct ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Top Detail Navigation Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => onSelectProduct(null)}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500" />
              Back to Product List
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopyProduct(selectedProduct)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shadow-xs"
              >
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                Copy Results
              </button>

              <button
                onClick={() => handleExportProduct(selectedProduct)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-teal-400" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Product Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-archroma">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-teal-600 uppercase tracking-wider">
                  <Box className="w-4 h-4" />
                  Product Detail
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                  {selectedProduct.name}
                </h1>
                <div className="text-sm text-slate-500 mt-1 flex items-center gap-3">
                  <span>Bulk Number: <code className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-900 font-bold">{selectedProduct.bulk}</code></span>
                  <span>•</span>
                  <span className="text-teal-700 font-semibold">{selectedProduct.packageCount} Connected Packages</span>
                </div>
              </div>

              <div className="p-4 bg-teal-50 rounded-2xl border border-teal-100 text-center sm:text-right shrink-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Total Associations</div>
                <div className="text-2xl font-black font-mono text-teal-800">{selectedProduct.packageCount}</div>
              </div>
            </div>
          </div>

          {/* Visual Relationship Flow */}
          <RelationshipDiagram
            type="product"
            product={selectedProduct}
            onSelectPackage={(pkgName) => {
              const pkg = allPackages.find((p) => p.name === pkgName);
              if (pkg) onNavigateToPackage(pkg);
            }}
          />

          {/* Associated Packages Cards List */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-archroma">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-600" />
                  Associated Packages & Supersystems
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any package card to view all products contained within it.
                </p>
              </div>

              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-mono font-bold rounded-full border border-indigo-200">
                {selectedProduct.packageCount} Total
              </span>
            </div>

            {selectedProduct.packages.length === 0 ? (
              <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                <Box className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-base font-bold text-slate-800">No relationships found</h3>
                <p className="text-xs text-slate-500 mt-1">This product currently has no mapped Package or Supersystem.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedProduct.packages.map((pkgName, index) => {
                  const pkgObj = allPackages.find((p) => p.name === pkgName);
                  const prodCount = pkgObj ? pkgObj.productCount : 0;
                  const category = pkgObj ? pkgObj.category : 'Package / Supersystem';

                  return (
                    <div
                      key={index}
                      onClick={() => pkgObj && onNavigateToPackage(pkgObj)}
                      className="group p-5 bg-slate-50/80 hover:bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-500/50 cursor-pointer shadow-archroma-hover transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            category === 'Super System' ? 'bg-cyan-100 text-cyan-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {category}
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                        </div>

                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {pkgName}
                        </h3>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                        <span>Includes:</span>
                        <span className="font-bold text-indigo-700 group-hover:underline">
                          {prodCount} Products →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Main Product Explorer Search & Grid View */
        <div className="space-y-6">
          
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Product Explorer
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Search a product to discover its associated Packages and Supersystems.
            </p>
          </div>

          {/* Search Box & Quick Filters */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-archroma space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search product name, description or Bulk..."
                className="w-full pl-12 pr-10 py-3.5 bg-slate-50 focus:bg-white text-slate-900 placeholder-slate-400 text-sm sm:text-base font-medium rounded-2xl border border-slate-200 focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 outline-none transition-all shadow-xs"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="text-xs font-semibold text-slate-500">
                Found <strong className="text-slate-900 font-mono text-sm">{filteredProducts.length}</strong> products
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filterWithRelsOnly}
                  onChange={(e) => setFilterWithRelsOnly(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
                />
                Show products with mapped packages only
              </label>
            </div>
          </div>

          {/* Products List Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200/80 shadow-archroma p-8">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-900">No results found</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Try searching using a different product name, Package/Supersystem or Bulk number.
              </p>
              <button
                onClick={() => setSearchTerm('')}
                className="mt-4 px-4 py-2 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => onSelectProduct(prod)}
                  className="group p-5 bg-white hover:bg-slate-50/80 rounded-2xl border border-slate-200/80 hover:border-teal-500/50 cursor-pointer shadow-archroma shadow-archroma-hover transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono font-bold bg-slate-100 group-hover:bg-teal-100 text-slate-700 group-hover:text-teal-900 px-2 py-0.5 rounded transition-colors">
                        Bulk: {prod.bulk}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-1 transition-all" />
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors leading-snug">
                      {prod.name}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Packages / Supersystems:</span>
                    <span className="font-bold text-teal-700 font-mono">
                      {prod.packageCount} mapped →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
