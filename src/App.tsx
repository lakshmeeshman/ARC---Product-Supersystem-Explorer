import React, { useState } from 'react';
import { ActiveTab, Product, PackageItem, ExplorerData } from './types';
import { dataService } from './services/dataService';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { DataValidationModal } from './components/DataValidationModal';
import { Dashboard } from './pages/Dashboard';
import { ProductExplorer } from './pages/ProductExplorer';
import { PackageExplorer } from './pages/PackageExplorer';
import { ShieldCheck, Download } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(null);
  
  const [explorerData, setExplorerData] = useState<ExplorerData>(dataService.getData());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleSelectProduct = (product: Product | null) => {
    setSelectedProduct(product);
    if (product) {
      setActiveTab('products');
    }
  };

  const handleSelectPackage = (pkg: PackageItem | null) => {
    setSelectedPackage(pkg);
    if (pkg) {
      setActiveTab('packages');
    }
  };

  const handleNavigateToPackageFromProduct = (pkg: PackageItem) => {
    setSelectedPackage(pkg);
    setActiveTab('packages');
  };

  const handleNavigateToProductFromPackage = (prod: Product) => {
    setSelectedProduct(prod);
    setActiveTab('products');
  };

  const handleExcelUpload = async (file: File) => {
    try {
      showToast(`Processing ${file.name}...`);
      const newData = await dataService.parseExcelFile(file);
      setExplorerData(newData);
      setSelectedProduct(null);
      setSelectedPackage(null);
      showToast(`Successfully loaded ${newData.stats.totalProducts} products from ${file.name}`);
    } catch (err) {
      console.error(err);
      showToast('Error parsing Excel file. Please ensure it follows the Matrix structure.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900 selection:bg-teal-500 selection:text-white">
      
      {/* Persistent Enterprise Top Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // Don't reset selected items unless user clicks tab deliberately without specific item context
        }}
        onSelectProduct={handleSelectProduct}
        onSelectPackage={handleSelectPackage}
        onOpenValidationModal={() => setIsValidationModalOpen(true)}
        onExcelUpload={handleExcelUpload}
      />

      {/* Main Page Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <Dashboard
            data={explorerData}
            setActiveTab={setActiveTab}
            onSelectProduct={handleSelectProduct}
            onSelectPackage={handleSelectPackage}
          />
        )}

        {activeTab === 'products' && (
          <ProductExplorer
            selectedProduct={selectedProduct}
            onSelectProduct={setSelectedProduct}
            onNavigateToPackage={handleNavigateToPackageFromProduct}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'packages' && (
          <PackageExplorer
            selectedPackage={selectedPackage}
            onSelectPackage={setSelectedPackage}
            onNavigateToProduct={handleNavigateToProductFromPackage}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Corporate Enterprise Footer */}
      <footer className="mt-16 bg-white border-t border-slate-200/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-teal-700 text-white font-bold flex items-center justify-center text-xs">
              A
            </div>
            <div>
              <span className="font-bold text-slate-900 uppercase tracking-wider">ARCHROMA</span>
              <span className="mx-2">•</span>
              <span>Product & Supersystem Explorer</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              Source of Truth:
              <button
                type="button"
                onClick={() => {
                  dataService.downloadSourceFile();
                  showToast(`Downloading ${explorerData.sourceFile || 'SuperSystems_Package_Product_View_15.12.2026.xlsx'}`);
                }}
                title="Download source Excel file"
                className="inline-flex items-center gap-1 text-slate-700 hover:text-teal-700 font-bold font-mono underline decoration-slate-300 hover:decoration-teal-500 underline-offset-2 transition-colors cursor-pointer"
              >
                <span>{explorerData.sourceFile || 'SuperSystems_Package_Product_View_15.12.2026.xlsx'}</span>
                <Download className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              </button>
            </span>
            <span>•</span>
            <button
              onClick={() => dataService.exportAllRelationshipsCSV()}
              className="text-teal-700 hover:text-teal-900 font-semibold flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              Export Full Matrix CSV
            </button>
            <span>•</span>
            <button
              onClick={() => setIsValidationModalOpen(true)}
              className="text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Verified ({explorerData.stats.totalRelationships} Mappings)
            </button>
          </div>
        </div>
      </footer>

      {/* Global Data Validation Modal */}
      <DataValidationModal
        isOpen={isValidationModalOpen}
        onClose={() => setIsValidationModalOpen(false)}
        validation={explorerData.validation}
        sourceFile={explorerData.sourceFile}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          onClose={() => setToastMessage(null)}
        />
      )}

    </div>
  );
};
