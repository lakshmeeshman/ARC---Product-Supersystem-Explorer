import initialData from '../data/productData.json';
import {
  ExplorerData,
  Product,
  PackageItem,
  CategoryType,
  PackageProductRef,
  ProductStatusFilter,
  ProductStatus,
} from '../types';
import * as XLSX from 'xlsx';

let currentData: ExplorerData = initialData as unknown as ExplorerData;
let uploadedSourceFile: File | null = null;
const DEFAULT_SOURCE_FILE = 'SuperSystems_Package_Product_View_15.12.2026.xlsx';

function cleanPkgName(name: string): string | null {
  let n = name.trim();
  n = n.replace(/[,]+$/, '').trim();
  const lower = n.toLowerCase();
  if (lower === 'deep dive' || lower === 'deep drive') return 'Deep Dive';
  if (lower === 'dark bliss') return 'Dark Bliss';
  if (lower === 'royal supreme') return 'Royal Supreme';
  if (lower === 'stamp it safe' || lower === 'stamp it safe system') return 'Stamp IT Safe System';
  if (lower === 'rainway') return 'RAINWAY';
  if (lower === 'eco2 size') return 'Eco2 Size';
  if (lower === 'cool print system' || lower === 'cool print') return 'Cool Print';
  if (lower === 'bottoms/shirting/sheetings (pes/co)') return 'Super System BOTTOMS/SHIRTING/SHEETINGS (PES/CO)';
  if (lower === 'super system knits') return 'Super System Knits';
  if (lower === 'knits cbr package') return 'Knits CBR Package';
  if (lower === 'print n fast') return 'Print N Fast System';
  if (lower === 'digital printing package for cellulosics') return 'Digital Printing Solution for Cellulosic';
  if (lower === 'digital printing package for pa , silk & wool' || lower === 'digital printing package for pa, silk & wool') {
    return 'Digital Printing Solution for PA, Silk & Wool';
  }
  if (lower === 'digital printing package for pes') return 'Digital Printing Solution for PES';
  if (lower === 'smooth as iron') return 'Smooth As Iron';
  if (lower === 'soft shield') return 'Soft Shield';
  if (lower === 'not assigned') return null;
  if (lower === 'printing') return null;
  return n;
}

function splitPackages(rawVal: any): string[] {
  if (!rawVal) return [];
  let text = String(rawVal).trim();
  if (['none', 'nan', '-', 'n/a', 'not assigned'].includes(text.toLowerCase())) return [];

  text = text.replace(/Digital Printing Solution for PA\s*,\s*Silk\s*&\s*Wool/gi, '___DP_PA_SILK_WOOL___');
  text = text.replace(/Digital Printing Package for PA\s*,\s*Silk\s*&\s*Wool/gi, '___DP_PA_SILK_WOOL___');
  text = text.replace(/Royal Supreme\/Blue Lagoon/gi, 'Royal Supreme, Blue Lagoon');
  text = text.replace(/;/g, ',');

  const parts: string[] = [];
  text.split(',').forEach((p) => {
    const trimmed = p.trim();
    if (trimmed === '___DP_PA_SILK_WOOL___') {
      const canonical = 'Digital Printing Solution for PA, Silk & Wool';
      if (!parts.includes(canonical)) parts.push(canonical);
    } else if (trimmed) {
      const cleaned = cleanPkgName(trimmed);
      if (cleaned && !parts.includes(cleaned)) {
        parts.push(cleaned);
      }
    }
  });
  return parts;
}

function classifyPackageCategory(pkgName: string): CategoryType {
  const lower = pkgName.toLowerCase();
  if (lower.includes('super system')) return 'Super System';
  if (lower.includes('package') || lower.includes('solution')) return 'Package';
  return 'Other';
}

export const dataService = {
  getData(): ExplorerData {
    return currentData;
  },

  getAllProducts(): Product[] {
    return currentData.products;
  },

  getAllPackages(): PackageItem[] {
    return currentData.packages;
  },

  getAllPlatforms(): string[] {
    const platforms = new Set<string>();
    currentData.products.forEach((p) => {
      if (p.platform) platforms.add(p.platform);
    });
    currentData.packages.forEach((pkg) => {
      if (pkg.mainPlatform) platforms.add(pkg.mainPlatform);
    });
    return Array.from(platforms).sort();
  },

  getStats() {
    return currentData.stats;
  },

  getValidationReport() {
    return currentData.validation;
  },

  getProductById(id: string): Product | undefined {
    return currentData.products.find((p) => p.id === id);
  },

  getProductByName(name: string): Product | undefined {
    return currentData.products.find(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    );
  },

  getPackageById(id: string): PackageItem | undefined {
    return currentData.packages.find((pkg) => pkg.id === id);
  },

  getPackageByName(name: string): PackageItem | undefined {
    return currentData.packages.find(
      (pkg) => pkg.name.toLowerCase() === name.toLowerCase()
    );
  },

  searchProducts(
    query: string,
    filterWithRels: boolean = false,
    statusFilter: ProductStatusFilter = 'All',
    platformFilter: string = 'All'
  ): Product[] {
    const q = query.trim().toLowerCase();
    return currentData.products.filter((p) => {
      if (filterWithRels && p.packageCount === 0) return false;
      if (statusFilter === 'In system' && (p.isAddition || p.status === 'Removed')) return false;
      if (statusFilter === 'Addition' && !p.isAddition) return false;
      if (statusFilter === 'Not assigned' && p.packageCount > 0) return false;
      if (platformFilter !== 'All' && p.platform !== platformFilter) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.bulk.toLowerCase().includes(q) ||
        (p.platform && p.platform.toLowerCase().includes(q)) ||
        (p.subPlatform && p.subPlatform.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.technologyGroup && p.technologyGroup.toLowerCase().includes(q)) ||
        (p.businessLine && p.businessLine.toLowerCase().includes(q))
      );
    });
  },

  searchPackages(
    query: string,
    categoryFilter: string = 'All',
    platformFilter: string = 'All'
  ): PackageItem[] {
    const q = query.trim().toLowerCase();
    return currentData.packages.filter((pkg) => {
      if (categoryFilter !== 'All') {
        if (categoryFilter === 'Supersystems' && pkg.category !== 'Super System') return false;
        if (categoryFilter === 'Packages' && pkg.category !== 'Package') return false;
        if (categoryFilter === 'Other' && pkg.category !== 'Other') return false;
      }
      if (platformFilter !== 'All' && pkg.mainPlatform !== platformFilter) return false;
      if (!q) return true;
      return (
        pkg.name.toLowerCase().includes(q) ||
        (pkg.mainPlatform && pkg.mainPlatform.toLowerCase().includes(q))
      );
    });
  },

  globalSearch(query: string): { products: Product[]; packages: PackageItem[] } {
    const q = query.trim().toLowerCase();
    if (!q) return { products: [], packages: [] };

    const products = currentData.products
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.bulk.toLowerCase().includes(q) ||
        (p.platform && p.platform.toLowerCase().includes(q)) ||
        (p.subPlatform && p.subPlatform.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      )
      .slice(0, 8);

    const packages = currentData.packages
      .filter((pkg) =>
        pkg.name.toLowerCase().includes(q) ||
        (pkg.mainPlatform && pkg.mainPlatform.toLowerCase().includes(q))
      )
      .slice(0, 8);

    return { products, packages };
  },

  formatProductClipboard(prod: Product): string {
    let text = `Product: ${prod.name}\nBulk No.: ${prod.bulk}\nStatus: ${prod.status || 'In system'}\n`;
    if (prod.platform) text += `Platform: ${prod.platform}\n`;
    if (prod.subPlatform) text += `Sub Platform: ${prod.subPlatform}\n`;
    if (prod.brand) text += `Brand: ${prod.brand}\n`;
    text += `\nAssociated Packages/Supersystems (${prod.packageCount}):\n`;
    if (prod.packages.length === 0) {
      text += 'Not assigned to any Package or Supersystem.';
    } else {
      prod.packages.forEach((pkgName, index) => {
        text += `${index + 1}. ${pkgName}\n`;
      });
    }
    return text;
  },

  formatPackageClipboard(pkg: PackageItem): string {
    let text = `Package / Supersystem: ${pkg.name}\nCategory: ${pkg.category}\n`;
    if (pkg.mainPlatform) text += `Main Platform: ${pkg.mainPlatform}\n`;
    text += `Total Products: ${pkg.productCount}\n\nProducts:\n`;
    if (pkg.products.length === 0) {
      text += 'No products mapped.';
    } else {
      pkg.products.forEach((prod, index) => {
        text += `${index + 1}. ${prod.name} (Bulk: ${prod.bulk}${prod.status ? ` - ${prod.status}` : ''})\n`;
      });
    }
    return text;
  },

  exportProductCSV(prod: Product) {
    const headers = ['Product', 'Bulk No.', 'Platform', 'Sub Platform', 'Status', 'Package / Supersystem'];
    const rows = (prod.packages.length > 0 ? prod.packages : ['Not assigned']).map((pkgName) => [
      `"${prod.name.replace(/"/g, '""')}"`,
      `"${prod.bulk}"`,
      `"${(prod.platform || '').replace(/"/g, '""')}"`,
      `"${(prod.subPlatform || '').replace(/"/g, '""')}"`,
      `"${prod.status || 'In system'}"`,
      `"${pkgName.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_Product_${prod.bulk}_${sanitizeFilename(prod.name)}.csv`);
  },

  exportPackageCSV(pkg: PackageItem) {
    const headers = ['Package / Supersystem', 'Main Platform', 'Product', 'Bulk No.', 'Status'];
    const rows = pkg.products.map((prod) => [
      `"${pkg.name.replace(/"/g, '""')}"`,
      `"${(pkg.mainPlatform || '').replace(/"/g, '""')}"`,
      `"${prod.name.replace(/"/g, '""')}"`,
      `"${prod.bulk}"`,
      `"${prod.status || 'In system'}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_Package_${sanitizeFilename(pkg.name)}.csv`);
  },

  exportAllRelationshipsCSV() {
    const headers = ['Product', 'Bulk No.', 'Platform', 'Sub Platform', 'Status', 'Package / Supersystem', 'Category'];
    const rows = currentData.relationships.map((r) => {
      const prod = currentData.products.find((p) => p.id === r.productId);
      const pkg = currentData.packages.find((p) => p.name === r.packageName);
      const cat = pkg ? pkg.category : 'Package / Supersystem';
      return [
        `"${r.productName.replace(/"/g, '""')}"`,
        `"${r.bulk}"`,
        `"${((prod && prod.platform) || '').replace(/"/g, '""')}"`,
        `"${((prod && prod.subPlatform) || '').replace(/"/g, '""')}"`,
        `"${r.status || (prod ? prod.status : 'In system')}"`,
        `"${r.packageName.replace(/"/g, '""')}"`,
        `"${cat}"`,
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_All_Relationships_Matrix.csv`);
  },

  downloadSourceFile() {
    if (uploadedSourceFile) {
      const url = URL.createObjectURL(uploadedSourceFile);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', uploadedSourceFile.name);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }

    const fileName = currentData.sourceFile || DEFAULT_SOURCE_FILE;
    const baseUrl = (import.meta as any).env?.BASE_URL || '/';
    const href = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}${encodeURIComponent(fileName)}`;
    const link = document.createElement('a');
    link.setAttribute('href', href);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  async parseExcelFile(file: File): Promise<ExplorerData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const buffer = e.target?.result;
          const workbook = XLSX.read(buffer, { type: 'array' });

          let products: Product[] = [];
          let packagesMap: Record<string, {
            id: string;
            name: string;
            category: CategoryType;
            mainPlatform?: string;
            products: PackageProductRef[];
          }> = {};
          let relationships: any[] = [];
          let unassignedList: any[] = [];

          // 1. Check for new 3-sheet Package/Product View format
          const pkgViewName = workbook.SheetNames.find((s) => s.toLowerCase() === 'package view');
          const prodViewName = workbook.SheetNames.find((s) => s.toLowerCase() === 'product view');
          const summaryName = workbook.SheetNames.find((s) => s.toLowerCase() === 'package summary');

          if (pkgViewName && prodViewName) {
            const pkgSummaryMeta: Record<string, { mainPlatform: string; expectedTotal: number }> = {};
            if (summaryName) {
              const sumData: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[summaryName], { header: 1 });
              for (let r = 1; r < sumData.length; r++) {
                const row = sumData[r];
                if (!row || !row[1]) continue;
                pkgSummaryMeta[String(row[1]).trim()] = {
                  mainPlatform: row[0] ? String(row[0]).trim() : '',
                  expectedTotal: Number(row[2]) || 0,
                };
              }
            }

            const prodData: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[prodViewName], { header: 1 });
            const prodByName: Record<string, Product> = {};
            for (let r = 1; r < prodData.length; r++) {
              const row = prodData[r];
              if (!row || (!row[0] && !row[1])) continue;
              const pName = String(row[0] || '').trim();
              const bulkStr = row[1] !== undefined && row[1] !== null ? String(row[1]).trim() : '';
              const platform = row[2] ? String(row[2]).trim() : '';
              const subPlatform = row[3] ? String(row[3]).trim() : '';
              const statusStr = (row[4] ? String(row[4]).trim() : 'In system') as ProductStatus;
              const isAddition = statusStr.toLowerCase() === 'addition';
              const pkgsRaw = row[5] ? String(row[5]).trim() : '';

              const prodObj: Product = {
                id: `prod_${products.length + 1}`,
                name: pName,
                bulk: bulkStr,
                platform,
                subPlatform,
                status: statusStr,
                isAddition,
                sourceSheet: prodViewName,
                remarks: pkgsRaw.toLowerCase() === 'not assigned' ? 'Not assigned to any package' : statusStr,
                packageCount: 0,
                packages: [],
              };
              products.push(prodObj);
              prodByName[pName] = prodObj;
            }

            const pkgData: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[pkgViewName], { header: 1 });
            for (let r = 1; r < pkgData.length; r++) {
              const row = pkgData[r];
              if (!row || (!row[0] && !row[1])) continue;
              const pkgStr = String(row[0] || '').trim();
              const pName = String(row[1] || '').trim();
              const bulkStr = row[2] !== undefined && row[2] !== null ? String(row[2]).trim() : '';
              const platform = row[3] ? String(row[3]).trim() : '';
              const subPlatform = row[4] ? String(row[4]).trim() : '';
              const statusStr = (row[5] ? String(row[5]).trim() : 'In system') as ProductStatus;
              const isAddition = statusStr.toLowerCase() === 'addition';

              let prodObj = prodByName[pName];
              if (!prodObj) {
                prodObj = {
                  id: `prod_${products.length + 1}`,
                  name: pName,
                  bulk: bulkStr,
                  platform,
                  subPlatform,
                  status: statusStr,
                  isAddition,
                  sourceSheet: pkgViewName,
                  remarks: statusStr,
                  packageCount: 0,
                  packages: [],
                };
                products.push(prodObj);
                prodByName[pName] = prodObj;
              }

              if (pkgStr.toLowerCase() === 'not assigned') {
                unassignedList.push({
                  type: 'Not Assigned',
                  product: pName,
                  bulk: bulkStr,
                  package: 'Not assigned',
                  note: `${statusStr} · ${platform} / ${subPlatform} — Package marked as 'Not assigned' in source workbook`,
                });
                continue;
              }

              if (!prodObj.packages.includes(pkgStr)) {
                prodObj.packages.push(pkgStr);
                prodObj.packageCount = prodObj.packages.length;
              }

              if (!packagesMap[pkgStr]) {
                packagesMap[pkgStr] = {
                  id: `pkg_${Object.keys(packagesMap).length + 1}`,
                  name: pkgStr,
                  category: classifyPackageCategory(pkgStr),
                  mainPlatform: pkgSummaryMeta[pkgStr]?.mainPlatform || '',
                  products: [],
                };
              }

              packagesMap[pkgStr].products.push({
                id: prodObj.id,
                name: pName,
                bulk: bulkStr,
                status: statusStr,
                isAddition,
              });
              relationships.push({
                productId: prodObj.id,
                productName: pName,
                bulk: bulkStr,
                packageId: packagesMap[pkgStr].id,
                packageName: pkgStr,
                status: statusStr,
              });
            }
          } else {
            // Fallback: Master list / Changelog or Matrix sheet
            const masterSheetName = workbook.SheetNames.find((s) => s.toLowerCase().includes('master'));
            if (masterSheetName) {
              const data1: any[][] = XLSX.utils.sheet_to_json(workbook.Sheets[masterSheetName], { header: 1 });
              let hRow1 = data1.findIndex((row) => row && row.some((c) => c && String(c).toLowerCase().includes('product description')));
              if (hRow1 === -1) hRow1 = 1;
              const h1 = (data1[hRow1] || []).map((c) => String(c || '').trim().toLowerCase());
              const descIdx1 = h1.findIndex((h) => h.includes('product description'));
              const bulkIdx1 = h1.findIndex((h) => h === 'bulk');
              const pkgIdx1 = h1.findIndex((h) => h.includes('ss package') || h === 'package');

              for (let r = hRow1 + 1; r < data1.length; r++) {
                const row = data1[r];
                if (!row || row.length === 0) continue;
                const pName = descIdx1 !== -1 && row[descIdx1] ? String(row[descIdx1]).trim() : '';
                if (!pName || pName.toLowerCase().startsWith('removed (')) continue;
                const bulkStr = bulkIdx1 !== -1 && row[bulkIdx1] !== undefined ? String(row[bulkIdx1]).trim() : '';
                const pkgs = pkgIdx1 !== -1 ? splitPackages(row[pkgIdx1]) : [];
                if (pkgs.length === 0) continue;
                const pId = `prod_${products.length + 1}`;
                pkgs.forEach((pkgName) => {
                  if (!packagesMap[pkgName]) {
                    packagesMap[pkgName] = {
                      id: `pkg_${Object.keys(packagesMap).length + 1}`,
                      name: pkgName,
                      category: classifyPackageCategory(pkgName),
                      products: [],
                    };
                  }
                  packagesMap[pkgName].products.push({ id: pId, name: pName, bulk: bulkStr, status: 'In system', isAddition: false });
                  relationships.push({
                    productId: pId,
                    productName: pName,
                    bulk: bulkStr,
                    packageId: packagesMap[pkgName].id,
                    packageName: pkgName,
                    status: 'In system',
                  });
                });
                products.push({
                  id: pId,
                  name: pName,
                  bulk: bulkStr,
                  status: 'In system',
                  isAddition: false,
                  packageCount: pkgs.length,
                  packages: pkgs,
                });
              }
            } else {
              const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
              const jsonData: any[][] = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
              let hRow = jsonData.findIndex((row) => row && row.some((c) => c && String(c).toLowerCase().includes('product')));
              if (hRow === -1) hRow = 0;
              const headers = (jsonData[hRow] || []).map((h) => (h ? String(h).trim() : ''));
              const pkgNames = headers.slice(2).filter((h) => h.length > 0);
              pkgNames.forEach((pkg, idx) => {
                packagesMap[pkg] = {
                  id: `pkg_${idx + 1}`,
                  name: pkg,
                  category: classifyPackageCategory(pkg),
                  products: [],
                };
              });
              for (let r = hRow + 1; r < jsonData.length; r++) {
                const row = jsonData[r];
                if (!row || row.length === 0) continue;
                const pName = row[0] ? String(row[0]).trim() : '';
                const bulkStr = row[1] !== undefined && row[1] !== null ? String(row[1]).trim() : '';
                if (!pName && !bulkStr) continue;
                const pId = `prod_${products.length + 1}`;
                const prodPkgs: string[] = [];
                pkgNames.forEach((pkg, cIdx) => {
                  const val = row[cIdx + 2];
                  if (val === 1 || val === '1' || val === true || String(val).toUpperCase() === 'X') {
                    prodPkgs.push(pkg);
                    packagesMap[pkg].products.push({ id: pId, name: pName, bulk: bulkStr, status: 'In system' });
                    relationships.push({
                      productId: pId,
                      productName: pName,
                      bulk: bulkStr,
                      packageId: packagesMap[pkg].id,
                      packageName: pkg,
                      status: 'In system',
                    });
                  }
                });
                if (prodPkgs.length === 0) continue;
                products.push({
                  id: pId,
                  name: pName,
                  bulk: bulkStr,
                  status: 'In system',
                  packageCount: prodPkgs.length,
                  packages: prodPkgs,
                });
              }
            }
          }

          const packagesList: PackageItem[] = Object.values(packagesMap)
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((data, idx) => ({
              id: `pkg_${idx + 1}`,
              name: data.name,
              category: data.category,
              mainPlatform: data.mainPlatform,
              inSystemCount: data.products.filter((p) => !p.isAddition).length,
              additionCount: data.products.filter((p) => p.isAddition).length,
              productCount: data.products.length,
              products: data.products,
            }));

          const pkgIdMap: Record<string, string> = {};
          packagesList.forEach((p) => { pkgIdMap[p.name] = p.id; });
          relationships.forEach((r) => { r.packageId = pkgIdMap[r.packageName] || r.packageId; });

          const mostConn = [...products].sort((a, b) => b.packageCount - a.packageCount)[0] || {
            id: '',
            name: 'N/A',
            bulk: '',
            packageCount: 0,
          };
          const largestPkg = [...packagesList].sort((a, b) => b.productCount - a.productCount)[0] || {
            id: '',
            name: 'N/A',
            category: 'Package / Supersystem' as CategoryType,
            productCount: 0,
          };

          const additionsCount = products.filter((p) => p.isAddition).length;
          const inSystemCount = products.length - additionsCount;
          const mappedCount = products.filter((p) => p.packageCount > 0).length;
          const unassignedCount = products.length - mappedCount;

          const newData: ExplorerData = {
            sourceFile: file.name,
            sourceSheets: workbook.SheetNames,
            stats: {
              totalProducts: products.length,
              inSystemProducts: inSystemCount,
              activeProducts: products.length,
              additionsProducts: additionsCount,
              removedProducts: 0,
              mappedProducts: mappedCount,
              unassignedProducts: unassignedCount,
              totalPackages: packagesList.length,
              totalRelationships: relationships.length,
              mostConnectedProduct: {
                id: mostConn.id,
                name: mostConn.name,
                bulk: mostConn.bulk,
                count: mostConn.packageCount,
              },
              largestPackage: {
                id: largestPkg.id,
                name: largestPkg.name,
                category: largestPkg.category,
                count: largestPkg.productCount,
              },
            },
            products,
            packages: packagesList,
            relationships,
            validation: {
              matrixProductCount: products.length,
              matrixPackageCount: packagesList.length,
              matrixTotalRelationships: relationships.length,
              table1ProductCount: products.length,
              table1PackageCount: packagesList.length,
              table1TotalRelationships: relationships.length,
              zeroRelProducts: unassignedCount,
              zeroProdPackages: packagesList.filter((p) => p.productCount === 0).length,
              duplicateRelationships: 0,
              unmappedCount: unassignedCount,
              discrepancies: unassignedList,
            },
          };

          currentData = newData;
          uploadedSourceFile = file;
          resolve(newData);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    });
  },
};

function downloadCSV(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 40);
}
