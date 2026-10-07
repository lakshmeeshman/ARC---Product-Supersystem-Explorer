import React from 'react';
import { ActiveTab, Product, PackageItem } from '../types';
import { GlobalSearch } from './GlobalSearch';
import { ShieldCheck, Database, Layers, Box, LayoutDashboard, FileSpreadsheet } from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onSelectProduct: (product: Product) => void;
  onSelectPackage: (pkg: PackageItem) => void;
  onOpenValidationModal: () => void;
  onExcelUpload?: (file: File) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onSelectProduct,
  onSelectPackage,
  onOpenValidationModal,
  onExcelUpload,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && onExcelUpload) {
      onExcelUpload(e.target.files[0]);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Left */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-700 flex items-center justify-center text-white font-black text-lg tracking-wider shadow-sm group-hover:bg-teal-800 transition-colors">
                A
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 tracking-tight text-base uppercase">
                    ARCHROMA
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200/60 uppercase tracking-wide">
                    Enterprise
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-medium tracking-tight">
                  Product & Supersystem Explorer
                </div>
              </div>
            </button>

            {/* Nav Tabs */}
            <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-slate-200">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'overview'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Overview
              </button>

              <button
                onClick={() => setActiveTab('products')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'products'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Box className="w-4 h-4 text-teal-400" />
                Products
              </button>

              <button
                onClick={() => setActiveTab('packages')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'packages'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-4 h-4 text-indigo-400" />
                Packages & Supersystems
              </button>
            </nav>
          </div>

          {/* Right Section: Global Search & Utilities */}
          <div className="flex items-center gap-3">
            <GlobalSearch
              onSelectProduct={(p) => {
                onSelectProduct(p);
                setActiveTab('products');
              }}
              onSelectPackage={(pkg) => {
                onSelectPackage(pkg);
                setActiveTab('packages');
              }}
            />

            {/* Validation Log Button */}
            <button
              onClick={onOpenValidationModal}
              title="Data Integrity & Validation Report"
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl transition-colors shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Data</span>
            </button>

            {/* Custom Upload Excel Matrix button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx,.xls"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Upload new Matrix Excel file"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors shrink-0"
            >
              <FileSpreadsheet className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200 px-2 py-1.5 bg-slate-50">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex flex-col items-center py-1 px-3 text-xs font-semibold rounded-lg ${
            activeTab === 'overview' ? 'text-slate-900' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 mb-0.5" />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`flex flex-col items-center py-1 px-3 text-xs font-semibold rounded-lg ${
            activeTab === 'products' ? 'text-teal-700 font-bold' : 'text-slate-500'
          }`}
        >
          <Box className="w-4 h-4 mb-0.5" />
          Products
        </button>
        <button
          onClick={() => setActiveTab('packages')}
          className={`flex flex-col items-center py-1 px-3 text-xs font-semibold rounded-lg ${
            activeTab === 'packages' ? 'text-indigo-700 font-bold' : 'text-slate-500'
          }`}
        >
          <Layers className="w-4 h-4 mb-0.5" />
          Packages
        </button>
      </div>
    </header>
  );
};
