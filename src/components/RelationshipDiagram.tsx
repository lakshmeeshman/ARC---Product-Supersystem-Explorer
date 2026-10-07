import React from 'react';
import { Box, Layers, ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { Product, PackageItem } from '../types';

interface RelationshipDiagramProps {
  type: 'product' | 'package';
  product?: Product;
  packageItem?: PackageItem;
  onSelectPackage?: (pkgName: string) => void;
  onSelectProduct?: (prodId: string) => void;
}

export const RelationshipDiagram: React.FC<RelationshipDiagramProps> = ({
  type,
  product,
  packageItem,
  onSelectPackage,
  onSelectProduct,
}) => {
  if (type === 'product' && product) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-xl border border-slate-700/60 my-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-400 mb-4">
          <Sparkles className="w-4 h-4" />
          Relationship Mapping Flow
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Source Node */}
          <div className="w-full md:w-5/12 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold mb-1">
              Selected Product
            </div>
            <div className="text-lg font-bold text-white flex items-center justify-center gap-2">
              <Box className="w-5 h-5 text-teal-400" />
              {product.name}
            </div>
            <div className="text-xs text-teal-200 mt-1">
              Bulk Code: <code className="bg-black/30 px-1.5 py-0.5 rounded font-mono text-white">{product.bulk}</code>
            </div>
          </div>

          {/* Connector Arrow */}
          <div className="flex items-center justify-center text-teal-400 shrink-0">
            <ArrowRight className="hidden md:block w-7 h-7 animate-pulse" />
            <ArrowDown className="md:hidden w-7 h-7 animate-pulse" />
          </div>

          {/* Target Nodes summary */}
          <div className="w-full md:w-5/12 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
            <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold mb-2 flex items-center justify-between">
              <span>Connected Packages / Supersystems</span>
              <span className="bg-teal-500/30 text-teal-300 px-2 py-0.5 rounded-full font-mono font-bold">
                {product.packageCount}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {product.packages.map((pkgName, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectPackage && onSelectPackage(pkgName)}
                  className="px-2.5 py-1 bg-white/15 hover:bg-teal-500/30 text-white text-xs font-semibold rounded-lg border border-white/10 hover:border-teal-400/50 transition-all flex items-center gap-1.5 text-left"
                >
                  <Layers className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                  <span className="truncate max-w-[180px]">{pkgName}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'package' && packageItem) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-xl border border-slate-700/60 my-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-4">
          <Sparkles className="w-4 h-4" />
          Relationship Mapping Flow
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Source Node */}
          <div className="w-full md:w-5/12 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold mb-1">
              Selected Package / Supersystem
            </div>
            <div className="text-base font-bold text-white flex items-center justify-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              {packageItem.name}
            </div>
            <div className="mt-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                {packageItem.category}
              </span>
            </div>
          </div>

          {/* Connector Arrow */}
          <div className="flex items-center justify-center text-indigo-400 shrink-0">
            <ArrowRight className="hidden md:block w-7 h-7 animate-pulse" />
            <ArrowDown className="md:hidden w-7 h-7 animate-pulse" />
          </div>

          {/* Target Nodes summary */}
          <div className="w-full md:w-5/12 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
            <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold mb-2 flex items-center justify-between">
              <span>Included Products</span>
              <span className="bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full font-mono font-bold">
                {packageItem.productCount}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {packageItem.products.slice(0, 15).map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectProduct && onSelectProduct(p.id)}
                  className="px-2.5 py-1 bg-white/15 hover:bg-indigo-500/30 text-white text-xs font-semibold rounded-lg border border-white/10 hover:border-indigo-400/50 transition-all flex items-center gap-1 text-left"
                >
                  <Box className="w-3 h-3 text-teal-300 shrink-0" />
                  <span className="truncate max-w-[160px]">{p.name}</span>
                </button>
              ))}
              {packageItem.productCount > 15 && (
                <span className="px-2 py-1 text-xs text-slate-400 font-medium italic">
                  + {packageItem.productCount - 15} more...
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
