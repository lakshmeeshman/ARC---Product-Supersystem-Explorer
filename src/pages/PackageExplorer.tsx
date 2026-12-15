import React, { useState, useMemo } from 'react';
import { PackageItem, Product } from '../types';
import { dataService } from '../services/dataService';
import { DataTable } from '../components/DataTable';
import { RelationshipDiagram } from '../components/RelationshipDiagram';
import {
  Layers,
  Search,
  X,
  Copy,
  Download,
  Box,
  ChevronRight,
  ArrowLeft,
  Filter,
} from 'lucide-react';

interface PackageExplorerProps {
  selectedPackage: PackageItem | null;
  onSelectPackage: (pkg: PackageItem | null) => void;
  onNavigateToProduct: (prod: Product) => void;
  onShowToast: (msg: string) => void;
}

export const PackageExplorer: React.FC<PackageExplorerProps> = ({
  selectedPackage,
  onSelectPackage,
  onNavigateToProduct,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [platformFilter, setPlatformFilter] = useState<string>('All');

  const allPackages = dataService.getAllPackages();
  const allProducts = dataService.getAllProducts();
  const allPlatforms = useMemo(() => dataService.getAllPlatforms(), [allPackages]);

  const filteredPackages = useMemo(() => {
    return dataService.searchPackages(searchTerm, categoryFilter, platformFilter);
  }, [searchTerm, categoryFilter, platformFilter]);

  const handleCopyPackage = (pkg: PackageItem) => {
    const text = dataService.formatPackageClipboard(pkg);
    navigator.clipboard.writeText(text);
    onShowToast(`Copied details for ${pkg.name} to clipboard`);
  };

  const handleExportPackage = (pkg: PackageItem) => {
    dataService.exportPackageCSV(pkg);
    onShowToast(`Exported CSV for ${pkg.name}`);
  };

  return (
    <div className="space-y-6 py-4">
      
      {/* Detail View Mode */}
      {selectedPackage ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Top Detail Navigation Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => onSelectPackage(null)}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500" />
              Back to Packages List
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopyPackage(selectedPackage)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shadow-xs"
              >
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                Copy Results
              </button>

              <button
                onClick={() => handleExportPackage(selectedPackage)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-teal-400" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Package Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-archroma">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
                    selectedPackage.category === 'Super System' ? 'bg-cyan-100 text-cyan-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {selectedPackage.category}
                  </span>
                  {selectedPackage.mainPlatform && (
                    <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {selectedPackage.mainPlatform}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {selectedPackage.name}
                </h1>
                <div className="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                  <span className="text-indigo-700 font-semibold">{selectedPackage.productCount} Total Products Included</span>
                  {(selectedPackage.inSystemCount !== undefined && selectedPackage.additionCount !== undefined) && (
                    <>
                      <span>•</span>
                      <span className="text-xs font-medium text-slate-600">
                        <strong className="text-emerald-700">{selectedPackage.inSystemCount}</strong> In system ·{' '}
                        <strong className="text-indigo-700">{selectedPackage.additionCount}</strong> Additions
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-center sm:text-right shrink-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Included Products</div>
                <div className="text-2xl font-black font-mono text-indigo-800">{selectedPackage.productCount}</div>
              </div>
            </div>
          </div>

          {/* Visual Relationship Flow */}
          <RelationshipDiagram
            type="package"
            packageItem={selectedPackage}
            onSelectProduct={(prodId) => {
              const p = allProducts.find((x) => x.id === prodId);
              if (p) onNavigateToProduct(p);
            }}
          />

          {/* Searchable Products Data Table */}
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Box className="w-5 h-5 text-teal-600" />
              Products Included in {selectedPackage.name}
            </h2>

            <DataTable
              products={selectedPackage.products}
              packageName={selectedPackage.name}
              onSelectProduct={(prodId) => {
                const p = allProducts.find((x) => x.id === prodId);
                if (p) onNavigateToProduct(p);
              }}
              onCopyResults={() => handleCopyPackage(selectedPackage)}
              onExportCSV={() => handleExportPackage(selectedPackage)}
            />
          </div>

        </div>
      ) : (
        /* Main Package Explorer Search & Grid View */
        <div className="space-y-6">
          
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Packages & Supersystems
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Explore which products are included in each of the {allPackages.length} Packages and Supersystems.
            </p>
          </div>

          {/* Search Box & Category/Platform Filters */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-archroma space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Packages, Supersystems, or Main Platforms..."
                className="w-full pl-12 pr-10 py-3.5 bg-slate-50 focus:bg-white text-slate-900 placeholder-slate-400 text-sm sm:text-base font-medium rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-xs"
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

            {/* Category & Platform Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 flex-wrap">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Type:
                </span>
                {['All', 'Supersystems', 'Packages', 'Other'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      categoryFilter === cat
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {allPlatforms.length > 0 && (
                  <select
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 outline-none focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="All">All Platforms</option>
                    {allPlatforms.map((plat) => (
                      <option key={plat} value={plat}>
                        {plat}
                      </option>
                    ))}
                  </select>
                )}

                <div className="text-xs font-semibold text-slate-500">
                  Found <strong className="text-slate-900 font-mono text-sm">{filteredPackages.length}</strong> portfolios
                </div>
              </div>
            </div>
          </div>

          {/* Packages List Grid */}
          {filteredPackages.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200/80 shadow-archroma p-8">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h2 className="text-lg font-bold text-slate-900">No results found</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                No packages or supersystems matched your filter criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('All');
                  setPlatformFilter('All');
                }}
                className="mt-4 px-4 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => onSelectPackage(pkg)}
                  className="group p-5 bg-white hover:bg-slate-50/80 rounded-2xl border border-slate-200/80 hover:border-indigo-500/50 cursor-pointer shadow-archroma shadow-archroma-hover transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          pkg.category === 'Super System' ? 'bg-cyan-100 text-cyan-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {pkg.category}
                        </span>
                        {pkg.mainPlatform && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                            {pkg.mainPlatform}
                          </span>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0" />
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                      {pkg.name}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {pkg.inSystemCount !== undefined && pkg.additionCount !== undefined
                        ? `${pkg.inSystemCount} In sys · ${pkg.additionCount} Add`
                        : 'Products Included:'}
                    </span>
                    <span className="font-bold text-indigo-700 font-mono">
                      {pkg.productCount} Products →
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
