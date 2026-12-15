import React from 'react';
import { ActiveTab, ExplorerData, Product, PackageItem } from '../types';
import { StatCard } from '../components/StatCard';
import { dataService } from '../services/dataService';
import {
  Box,
  Layers,
  ArrowRight,
  TrendingUp,
  Award,
  Sparkles,
  Link2,
  PieChart,
  Download,
} from 'lucide-react';

interface DashboardProps {
  data: ExplorerData;
  setActiveTab: (tab: ActiveTab) => void;
  onSelectProduct: (product: Product) => void;
  onSelectPackage: (pkg: PackageItem) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  data,
  setActiveTab,
  onSelectProduct,
  onSelectPackage,
}) => {
  const { stats, products, packages } = data;

  const topConnectedProducts = [...products]
    .sort((a, b) => b.packageCount - a.packageCount)
    .slice(0, 5);

  const topLargestPackages = [...packages]
    .sort((a, b) => b.productCount - a.productCount)
    .slice(0, 5);

  const additionsCount = stats.additionsProducts ?? products.filter((p) => p.isAddition).length;
  const inSystemCount = stats.inSystemProducts ?? (products.length - additionsCount);
  const unassignedCount = stats.unassignedProducts ?? products.filter((p) => p.packageCount === 0).length;

  return (
    <div className="space-y-10 py-6">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 rounded-3xl p-8 sm:p-10 text-white shadow-2xl relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/2 bottom-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider border border-teal-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Internal Enterprise Data Explorer
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Product & Supersystem Explorer
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium">
            Explore Archroma's complete portfolio across all Platforms and Sub-Platforms. Discover mapped Packages, Supersystems, and Product statuses.
          </p>
        </div>

        {/* Primary Action Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 relative z-10">
          
          {/* CARD 1: Find Packages from a Product */}
          <div
            onClick={() => setActiveTab('products')}
            className="group bg-white/10 hover:bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/15 hover:border-teal-400/50 cursor-pointer transition-all shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-teal-500/20 text-teal-300 rounded-xl border border-teal-500/30 group-hover:scale-110 transition-transform">
                  <Box className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-teal-300 uppercase tracking-wider">
                  Product → Package
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-white group-hover:text-teal-300 transition-colors">
                Find Packages from a Product
              </h2>

              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Search across all {products.length} products by description, Bulk code, or Platform to see all mapped Packages.
              </p>
            </div>

            <div className="mt-6 flex items-center text-xs font-bold text-teal-300 group-hover:text-white transition-colors">
              <span>Explore Products ({products.length})</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* CARD 2: Find Products from a Package */}
          <div
            onClick={() => setActiveTab('packages')}
            className="group bg-white/10 hover:bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/15 hover:border-indigo-400/50 cursor-pointer transition-all shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/30 group-hover:scale-110 transition-transform">
                  <Layers className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Package → Products
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-white group-hover:text-indigo-300 transition-colors">
                Find Products in a Package
              </h2>

              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Explore all {packages.length} Packages and Supersystems, filter by Platform, inspect mapped items, and export CSVs.
              </p>
            </div>

            <div className="mt-6 flex items-center text-xs font-bold text-indigo-300 group-hover:text-white transition-colors">
              <span>Explore Packages ({packages.length})</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </div>

      {/* KPI Section */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-600" />
            Portfolio Metrics & Highlights
          </h2>
          <button
            type="button"
            onClick={() => dataService.downloadSourceFile()}
            title="Download source Excel file"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-teal-50 text-slate-600 hover:text-teal-800 border border-slate-200/80 hover:border-teal-300 text-xs font-medium font-mono transition-colors shadow-2xs cursor-pointer"
          >
            <span>Source: {data.sourceFile || 'SuperSystems_Package_Product_View_15.12.2026.xlsx'}</span>
            <Download className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            subtitle={`${inSystemCount} In system · ${additionsCount} Additions${unassignedCount > 0 ? ` (${unassignedCount} unassigned)` : ''}`}
            icon={Box}
            iconBgColor="bg-teal-50"
            iconColor="text-teal-700"
            clickable
            onClick={() => setActiveTab('products')}
          />
          <StatCard
            title="Packages & Supersystems"
            value={stats.totalPackages}
            subtitle={`${stats.totalPackages} Target Portfolios`}
            icon={Layers}
            iconBgColor="bg-indigo-50"
            iconColor="text-indigo-700"
            clickable
            onClick={() => setActiveTab('packages')}
          />
          <StatCard
            title="Total Relationships"
            value={stats.totalRelationships.toLocaleString()}
            subtitle="Verified Mappings"
            icon={Link2}
            iconBgColor="bg-emerald-50"
            iconColor="text-emerald-700"
          />
          <StatCard
            title="Most Connected"
            value={`${stats.mostConnectedProduct.count} Pkgs`}
            subtitle={stats.mostConnectedProduct.name}
            icon={Award}
            iconBgColor="bg-amber-50"
            iconColor="text-amber-700"
            clickable
            onClick={() => {
              const p = products.find((x) => x.id === stats.mostConnectedProduct.id);
              if (p) {
                onSelectProduct(p);
                setActiveTab('products');
              }
            }}
          />
          <StatCard
            title="Largest Package"
            value={`${stats.largestPackage.count} Prods`}
            subtitle={stats.largestPackage.name}
            icon={PieChart}
            iconBgColor="bg-cyan-50"
            iconColor="text-cyan-700"
            clickable
            onClick={() => {
              const pkg = packages.find((x) => x.id === stats.largestPackage.id);
              if (pkg) {
                onSelectPackage(pkg);
                setActiveTab('packages');
              }
            }}
          />
        </div>
      </div>

      {/* Analytics Breakdown & Top Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Top Connected Products */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-archroma flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Box className="w-4 h-4 text-teal-600" />
                Most Connected Products
              </h3>
              <button
                onClick={() => setActiveTab('products')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-900"
              >
                View all ({products.length}) →
              </button>
            </div>

            <div className="space-y-2.5">
              {topConnectedProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    onSelectProduct(p);
                    setActiveTab('products');
                  }}
                  className="p-3 bg-slate-50 hover:bg-teal-50/50 rounded-xl border border-slate-200/70 hover:border-teal-200 cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800 group-hover:text-teal-800 truncate">
                        {p.name}
                      </span>
                      {p.isAddition ? (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-indigo-100 text-indigo-900 shrink-0">
                          Addition
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                          {p.status || 'In system'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5 truncate">
                      Bulk: {p.bulk} {p.platform ? `· ${p.platform}` : ''}
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold font-mono shrink-0">
                    {p.packageCount} Packages
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Largest Packages */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-archroma flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Largest Packages & Supersystems
              </h3>
              <button
                onClick={() => setActiveTab('packages')}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
              >
                View all ({packages.length}) →
              </button>
            </div>

            <div className="space-y-2.5">
              {topLargestPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => {
                    onSelectPackage(pkg);
                    setActiveTab('packages');
                  }}
                  className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-200/70 hover:border-indigo-200 cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-sm font-bold text-slate-800 group-hover:text-indigo-800 truncate">
                      {pkg.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                        pkg.category === 'Super System' ? 'bg-cyan-100 text-cyan-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {pkg.category}
                      </span>
                      {pkg.mainPlatform && (
                        <span className="text-[11px] text-slate-500 font-medium">
                          {pkg.mainPlatform}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold font-mono shrink-0">
                    {pkg.productCount} Products
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
