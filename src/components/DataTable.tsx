import React, { useState, useMemo } from 'react';
import { PackageProductRef } from '../types';
import { Search, ArrowUpDown, Copy, Download, ChevronLeft, ChevronRight, Box } from 'lucide-react';

interface DataTableProps {
  products: PackageProductRef[];
  packageName: string;
  onSelectProduct: (productId: string) => void;
  onCopyResults: () => void;
  onExportCSV: () => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  products,
  packageName,
  onSelectProduct,
  onCopyResults,
  onExportCSV,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'name' | 'bulk'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const filteredAndSorted = useMemo(() => {
    let result = products.filter((p) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        p.name.toLowerCase().includes(q) ||
        p.bulk.toLowerCase().includes(q) ||
        (p.status && p.status.toLowerCase().includes(q))
      );
    });

    result.sort((a, b) => {
      const valA = a[sortField].toLowerCase();
      const valB = b[sortField].toLowerCase();
      if (sortOrder === 'asc') {
        return valA.localeCompare(valB, undefined, { numeric: true });
      } else {
        return valB.localeCompare(valA, undefined, { numeric: true });
      }
    });

    return result;
  }, [products, searchTerm, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage]);

  const handleSort = (field: 'name' | 'bulk') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-archroma overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search inside table */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={`Filter products in ${packageName}...`}
            className="w-full pl-9 pr-3 py-1.5 bg-white text-slate-800 text-xs rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
          />
        </div>

        {/* Action Buttons & Counter */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs font-semibold text-slate-500 mr-2">
            Showing <strong className="text-slate-900 font-mono">{filteredAndSorted.length}</strong> of {products.length}
          </span>

          <button
            onClick={onCopyResults}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shadow-xs"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            Copy
          </button>

          <button
            onClick={onExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4 sm:px-6 w-12">#</th>
              <th
                onClick={() => handleSort('name')}
                className="py-3 px-4 sm:px-6 cursor-pointer hover:bg-slate-200/50 transition-colors select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span>Product Description</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('bulk')}
                className="py-3 px-4 sm:px-6 cursor-pointer hover:bg-slate-200/50 transition-colors select-none w-36"
              >
                <div className="flex items-center gap-1.5">
                  <span>Bulk No.</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 sm:px-6 w-28 text-center">Status</th>
              <th className="py-3 px-4 sm:px-6 text-right w-24">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {paginatedProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                  No products matched <span className="font-semibold">"{searchTerm}"</span>
                </td>
              </tr>
            ) : (
              paginatedProducts.map((p, idx) => {
                const globalIndex = (currentPage - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={p.id}
                    onClick={() => onSelectProduct(p.id)}
                    className="hover:bg-teal-50/40 cursor-pointer group transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-6 text-xs text-slate-400 font-mono font-medium">
                      {globalIndex}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-900 group-hover:text-teal-700 transition-colors">
                      <div className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-slate-300 group-hover:text-teal-600 transition-colors shrink-0" />
                        <span>{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-mono text-xs text-slate-600">
                      <span className="bg-slate-100 group-hover:bg-teal-100/60 px-2 py-1 rounded text-slate-800 transition-colors font-bold">
                        {p.bulk}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-center">
                      {p.isAddition || p.status === 'Addition' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
                          Addition
                        </span>
                      ) : p.status === 'Removed' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                          Removed
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                          {p.status || 'In system'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <span className="text-xs font-semibold text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        View →
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="text-xs text-slate-500 font-medium">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 text-slate-600 hover:bg-white rounded-lg disabled:opacity-30 disabled:hover:bg-transparent border border-transparent hover:border-slate-200 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 text-slate-600 hover:bg-white rounded-lg disabled:opacity-30 disabled:hover:bg-transparent border border-transparent hover:border-slate-200 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
