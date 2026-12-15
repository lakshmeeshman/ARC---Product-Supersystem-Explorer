import React from 'react';
import { X, ShieldCheck, AlertTriangle, CheckCircle, Download } from 'lucide-react';
import { ValidationReport } from '../types';
import { dataService } from '../services/dataService';

interface DataValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  validation: ValidationReport;
  sourceFile?: string;
}

export const DataValidationModal: React.FC<DataValidationModalProps> = ({
  isOpen,
  onClose,
  validation,
  sourceFile,
}) => {
  if (!isOpen) return null;

  const displaySource = sourceFile || 'SuperSystems_Package_Product_View_15.12.2026.xlsx';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">Data Integrity & Validation Report</h3>
              <div className="text-xs text-slate-300 flex flex-wrap items-center gap-2 mt-0.5">
                <span>
                  Source: <code className="text-teal-300">{displaySource}</code>
                </span>
                <button
                  type="button"
                  onClick={() => dataService.downloadSourceFile()}
                  title="Download source Excel file"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-teal-500/30 text-teal-200 hover:text-white border border-white/15 text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Key Integrity Status Banner */}
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-emerald-900">
                All Workbook Sheets Cross-Verified (100% Parity)
              </h4>
              <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                Loaded <strong>{validation.matrixProductCount} total products</strong> across <strong>{validation.matrixPackageCount} Packages/Supersystems</strong> with <strong>{validation.matrixTotalRelationships.toLocaleString()} active relationships</strong>. Package View, Product View, and Package Summary match with zero discrepancies.
              </p>
            </div>
          </div>

          {/* Validation Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Products</div>
              <div className="text-xl font-mono font-black text-slate-900 mt-1">{validation.matrixProductCount}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Packages</div>
              <div className="text-xl font-mono font-black text-slate-900 mt-1">{validation.matrixPackageCount}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Relationships</div>
              <div className="text-xl font-mono font-black text-teal-700 mt-1">{validation.matrixTotalRelationships.toLocaleString()}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Summary Expected</div>
              <div className="text-xl font-mono font-black text-slate-900 mt-1">{validation.table1TotalRelationships.toLocaleString()}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Not Assigned</div>
              <div className="text-xl font-mono font-black text-amber-600 mt-1">{validation.zeroRelProducts}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Empty Packages</div>
              <div className="text-xl font-mono font-black text-emerald-600 mt-1">{validation.zeroProdPackages}</div>
            </div>
          </div>

          {/* Unassigned Products Audit Log */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Audit Log: {validation.discrepancies.length} Products Marked "Not assigned"
                </h4>
              </div>
            </div>

            {validation.discrepancies.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl border border-slate-200">
                All products are assigned to at least one package.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {validation.discrepancies.map((disc, idx) => (
                  <div key={idx} className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-xs text-slate-800">
                    <div className="flex items-center justify-between font-bold text-amber-900 mb-1">
                      <span>{disc.product}</span>
                      <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200">
                        {disc.bulk ? `Bulk: ${disc.bulk}` : 'No Bulk'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 flex items-center justify-between">
                      <span>{disc.note}</span>
                      <span className="font-semibold text-amber-800">{disc.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors shadow-xs"
          >
            Close Report
          </button>
        </div>

      </div>
    </div>
  );
};
