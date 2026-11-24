import initialData from '../data/productData.json';
import { ExplorerData, Product, PackageItem, CategoryType, PackageProductRef, ProductStatusFilter } from '../types';
import * as XLSX from 'xlsx';

let currentData: ExplorerData = initialData as unknown as ExplorerData;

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
  if (lower === 'cool print system' || lower === 'cool print') return 'Cool Print System';
  if (lower === 'bottoms/shirting/sheetings (pes/co)') return 'Super System BOTTOMS/SHIRTING/SHEETINGS (PES/CO)';
  if (lower === 'super system knits') return 'Super System for Casual Wear 100% Cotton Knits';
  if (lower === 'super system bottoms/shirting/sheeting/towel/knits') return 'Super System Bottoms/Shirting/Sheeting/Towel/Knit';
  if (lower === 'super system towel/knits') return 'Super System Towel/Knit/Yarn';
  if (lower === 'super system printing solution' || lower === 'super system printing solutions') return 'Super System Printing Solutions';
  if (lower === 'knits cbr package') return 'Knits CBR Package';
  if (lower === 'print n fast') return 'Print N Fast System';
  if (lower === 'digital printing package for cellulosics') return 'Digital Printing Solution for Cellulosic';
  if (lower === 'digital printing package for pa , silk & wool' || lower === 'digital printing package for pa, silk & wool') return 'Digital Printing Solution for PA, Silk & Wool';
  if (lower === 'digital printing package for pes') return 'Digital Printing Solution for PES';
  if (lower === 'smooth as iron') return 'Smooth As Iron';
  if (lower === 'soft shield') return 'Soft Shield';
  if (lower === 'odour control' || lower === 'odor control') return 'Odor Control';
  if (lower === 'wick stop') return 'Wick Stop';
  if (lower === 'printing') return null;
  return n;
}

function splitPackages(rawVal: any): string[] {
  if (!rawVal) return [];
  let text = String(rawVal).trim();
  if (['none', 'nan', '-', 'n/a'].includes(text.toLowerCase())) return [];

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
    statusFilter: ProductStatusFilter = 'All'
  ): Product[] {
    const q = query.trim().toLowerCase();
    return currentData.products.filter((p) => {
      if (filterWithRels && p.packageCount === 0) return false;
      if (statusFilter === 'Active' && p.status !== 'Active') return false;
      if (statusFilter === 'Additions' && !p.isAddition) return false;
      if (statusFilter === 'Removed' && p.status !== 'Removed') return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.bulk.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.technologyGroup && p.technologyGroup.toLowerCase().includes(q)) ||
        (p.businessLine && p.businessLine.toLowerCase().includes(q)) ||
        (p.platform && p.platform.toLowerCase().includes(q))
      );
    });
  },

  searchPackages(query: string, categoryFilter: string = 'All'): PackageItem[] {
    const q = query.trim().toLowerCase();
    return currentData.packages.filter((pkg) => {
      if (categoryFilter !== 'All') {
        if (categoryFilter === 'Supersystems' && pkg.category !== 'Super System') return false;
        if (categoryFilter === 'Packages' && pkg.category !== 'Package') return false;
        if (categoryFilter === 'Other' && pkg.category !== 'Other') return false;
      }
      if (!q) return true;
      return pkg.name.toLowerCase().includes(q);
    });
  },

  globalSearch(query: string): { products: Product[]; packages: PackageItem[] } {
    const q = query.trim().toLowerCase();
    if (!q) return { products: [], packages: [] };

    const products = currentData.products
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.bulk.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      )
      .slice(0, 8);

    const packages = currentData.packages
      .filter((pkg) => pkg.name.toLowerCase().includes(q))
      .slice(0, 8);

    return { products, packages };
  },

  formatProductClipboard(prod: Product): string {
    let text = `Product: ${prod.name}\nBulk: ${prod.bulk}\nStatus: ${prod.status || 'Active'}${prod.isAddition ? ' (New Addition)' : ''}\n`;
    if (prod.brand) text += `Brand: ${prod.brand}\n`;
    if (prod.businessLine) text += `Business Line: ${prod.businessLine}\n`;
    if (prod.technologyGroup) text += `Technology Group: ${prod.technologyGroup}\n`;
    if (prod.sourceSheet) text += `Source Sheet: ${prod.sourceSheet}\n`;
    text += `\nAssociated Packages/Supersystems (${prod.packageCount}):\n`;
    if (prod.packages.length === 0) {
      text += 'No mapped Package or Supersystem.';
    } else {
      prod.packages.forEach((pkgName, index) => {
        text += `${index + 1}. ${pkgName}\n`;
      });
    }
    return text;
  },

  formatPackageClipboard(pkg: PackageItem): string {
    let text = `Package / Supersystem: ${pkg.name}\nCategory: ${pkg.category}\nTotal Products: ${pkg.productCount}\n\nProducts:\n`;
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
    const headers = ['Product Description', 'Bulk', 'Status', 'Is Addition', 'Brand', 'Business Line', 'Source Sheet', 'Package / Supersystem'];
    const rows = prod.packages.map((pkgName) => [
      `"${prod.name.replace(/"/g, '""')}"`,
      `"${prod.bulk}"`,
      `"${prod.status || 'Active'}"`,
      `"${prod.isAddition ? 'Yes' : 'No'}"`,
      `"${(prod.brand || '').replace(/"/g, '""')}"`,
      `"${(prod.businessLine || '').replace(/"/g, '""')}"`,
      `"${(prod.sourceSheet || '').replace(/"/g, '""')}"`,
      `"${pkgName.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_Product_${prod.bulk}_${sanitizeFilename(prod.name)}.csv`);
  },

  exportPackageCSV(pkg: PackageItem) {
    const headers = ['Package / Supersystem', 'Product Description', 'Bulk', 'Status', 'Is Addition'];
    const rows = pkg.products.map((prod) => [
      `"${pkg.name.replace(/"/g, '""')}"`,
      `"${prod.name.replace(/"/g, '""')}"`,
      `"${prod.bulk}"`,
      `"${prod.status || 'Active'}"`,
      `"${prod.isAddition ? 'Yes' : 'No'}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_Package_${sanitizeFilename(pkg.name)}.csv`);
  },

  exportAllRelationshipsCSV() {
    const headers = ['Product Description', 'Bulk', 'Status', 'Is Addition', 'Brand', 'Business Line', 'Source Sheet', 'Package / Supersystem', 'Category'];
    const rows = currentData.relationships.map((r) => {
      const prod = currentData.products.find((p) => p.id === r.productId);
      const pkg = currentData.packages.find((p) => p.name === r.packageName);
      const cat = pkg ? pkg.category : 'Package / Supersystem';
      return [
        `"${r.productName.replace(/"/g, '""')}"`,
        `"${r.bulk}"`,
        `"${r.status || (prod ? prod.status : 'Active')}"`,
        `"${prod?.isAddition ? 'Yes' : 'No'}"`,
        `"${((prod && prod.brand) || '').replace(/"/g, '""')}"`,
        `"${((prod && prod.businessLine) || '').replace(/"/g, '""')}"`,
        `"${((prod && prod.sourceSheet) || '').replace(/"/g, '""')}"`,
        `"${r.packageName.replace(/"/g, '""')}"`,
        `"${cat}"`,
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_All_Relationships_Matrix.csv`);
  },

  async parseExcelFile(file: File): Promise<ExplorerData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const buffer = e.target?.result;
          const workbook = XLSX.read(buffer, { type: 'array' });
          
          let products: Product[] = [];
          let packagesMap: Record<string, { id: string; name: string; category: CategoryType; products: PackageProductRef[] }> = {};
          let relationships: any[] = [];
          let unmappedProducts: any[] = [];
          let prodCounter = 1;

          // Check for multi-sheet Master List
          const masterSheetName = workbook.SheetNames.find((s) => s.toLowerCase().includes('master'));
          const changelogSheetName = workbook.SheetNames.find((s) => s.toLowerCase().includes('changelog') || s.toLowerCase().includes('addition'));

          if (masterSheetName) {
            // Process Sheet 1: Master list
            const sheet1 = workbook.Sheets[masterSheetName];
            const data1: any[][] = XLSX.utils.sheet_to_json(sheet1, { header: 1 });
            let hRow1 = data1.findIndex((row) => row && row.some((c) => c && String(c).toLowerCase().includes('product description')));
            if (hRow1 === -1) hRow1 = 1;
            const h1 = (data1[hRow1] || []).map((c) => String(c || '').trim().toLowerCase());

            const descIdx1 = h1.findIndex((h) => h.includes('product description'));
            const bulkIdx1 = h1.findIndex((h) => h === 'bulk');
            const brandIdx1 = h1.findIndex((h) => h === 'brand');
            const techIdx1 = h1.findIndex((h) => h.includes('technology'));
            const blIdx1 = h1.findIndex((h) => h.includes('business line'));
            const platIdx1 = h1.findIndex((h) => h === 'ss platform');
            const subplatIdx1 = h1.findIndex((h) => h === 'ss sub-platform');
            const segIdx1 = h1.findIndex((h) => h.includes('segment'));
            const pkgIdx1 = h1.findIndex((h) => h.includes('ss package') || h === 'package');
            const remIdx1 = h1.findIndex((h) => h === 'remarks');

            for (let r = hRow1 + 1; r < data1.length; r++) {
              const row = data1[r];
              if (!row || row.length === 0) continue;
              const pName = descIdx1 !== -1 && row[descIdx1] ? String(row[descIdx1]).trim() : '';
              if (!pName || pName.toLowerCase().startsWith('removed (')) continue;

              const bulkStr = bulkIdx1 !== -1 && row[bulkIdx1] !== undefined ? String(row[bulkIdx1]).trim() : '';
              const remVal = remIdx1 !== -1 ? String(row[remIdx1] || '').trim() : '';
              const isRemoved = remVal.toLowerCase().startsWith('removed');
              const status: 'Active' | 'Removed' = isRemoved ? 'Removed' : 'Active';

              const pkgs = pkgIdx1 !== -1 ? splitPackages(row[pkgIdx1]) : [];
              if (pkgs.length === 0) {
                unmappedProducts.push({ source: masterSheetName, name: pName, bulk: bulkStr, status, remarks: remVal });
                continue;
              }

              const pId = `prod_${prodCounter++}`;
              pkgs.forEach((pkgName) => {
                if (!packagesMap[pkgName]) {
                  const lower = pkgName.toLowerCase();
                  const cat: CategoryType = lower.includes('super system')
                    ? 'Super System'
                    : (lower.includes('package') || lower.includes('solution') ? 'Package' : 'Other');
                  packagesMap[pkgName] = { id: `pkg_${Object.keys(packagesMap).length + 1}`, name: pkgName, category: cat, products: [] };
                }
                packagesMap[pkgName].products.push({ id: pId, name: pName, bulk: bulkStr, status, isAddition: false });
                relationships.push({
                  productId: pId,
                  productName: pName,
                  bulk: bulkStr,
                  packageId: packagesMap[pkgName].id,
                  packageName: pkgName,
                  status,
                });
              });

              products.push({
                id: pId,
                name: pName,
                bulk: bulkStr,
                brand: brandIdx1 !== -1 && row[brandIdx1] ? String(row[brandIdx1]).trim() : '',
                technologyGroup: techIdx1 !== -1 && row[techIdx1] ? String(row[techIdx1]).trim() : '',
                businessLine: blIdx1 !== -1 && row[blIdx1] ? String(row[blIdx1]).trim() : '',
                platform: platIdx1 !== -1 && row[platIdx1] ? String(row[platIdx1]).trim() : '',
                subPlatform: subplatIdx1 !== -1 && row[subplatIdx1] ? String(row[subplatIdx1]).trim() : '',
                segment: segIdx1 !== -1 && row[segIdx1] ? String(row[segIdx1]).trim() : '',
                status,
                isAddition: false,
                sourceSheet: masterSheetName,
                remarks: remVal,
                packageCount: pkgs.length,
                packages: pkgs,
              });
            }

            // Process Sheet 2: List Changelog (Additions) if present
            if (changelogSheetName) {
              const sheet2 = workbook.Sheets[changelogSheetName];
              const data2: any[][] = XLSX.utils.sheet_to_json(sheet2, { header: 1 });
              let hRow2 = data2.findIndex((row) => row && row.some((c) => c && String(c).toLowerCase().includes('product description')));
              if (hRow2 === -1) hRow2 = 1;
              const h2 = (data2[hRow2] || []).map((c) => String(c || '').trim().toLowerCase());

              const descIdx2 = h2.findIndex((h) => h.includes('product description'));
              const bulkIdx2 = h2.findIndex((h) => h === 'bulk');
              const brandIdx2 = h2.findIndex((h) => h === 'brand');
              const techIdx2 = h2.findIndex((h) => h.includes('technology'));
              const blIdx2 = h2.findIndex((h) => h.includes('business line'));
              const platIdx2 = h2.findIndex((h) => h === 'ss platform');
              const subplatIdx2 = h2.findIndex((h) => h === 'ss sub-platform');
              const segIdx2 = h2.findIndex((h) => h.includes('segment'));
              const pkgIdx2 = h2.findIndex((h) => h.includes('ss package') || h === 'package');
              const remIdx2 = h2.findIndex((h) => h === 'remarks');
              const justIdx2 = h2.findIndex((h) => h === 'justification');

              for (let r = hRow2 + 1; r < data2.length; r++) {
                const row = data2[r];
                if (!row || row.length === 0) continue;
                const pName = descIdx2 !== -1 && row[descIdx2] ? String(row[descIdx2]).trim() : '';
                if (!pName) continue;

                const bulkStr = bulkIdx2 !== -1 && row[bulkIdx2] !== undefined ? String(row[bulkIdx2]).trim() : '';
                const remVal = remIdx2 !== -1 ? String(row[remIdx2] || '').trim() : '';
                const justVal = justIdx2 !== -1 ? String(row[justIdx2] || '').trim() : '';
                const status: 'Active' | 'Removed' = 'Active';

                const pkgs = pkgIdx2 !== -1 ? splitPackages(row[pkgIdx2]) : [];
                if (pkgs.length === 0) {
                  unmappedProducts.push({ source: changelogSheetName, name: pName, bulk: bulkStr, status, remarks: justVal || remVal });
                  continue;
                }

                const pId = `prod_${prodCounter++}`;
                pkgs.forEach((pkgName) => {
                  if (!packagesMap[pkgName]) {
                    const lower = pkgName.toLowerCase();
                    const cat: CategoryType = lower.includes('super system')
                      ? 'Super System'
                      : (lower.includes('package') || lower.includes('solution') ? 'Package' : 'Other');
                    packagesMap[pkgName] = { id: `pkg_${Object.keys(packagesMap).length + 1}`, name: pkgName, category: cat, products: [] };
                  }
                  packagesMap[pkgName].products.push({ id: pId, name: pName, bulk: bulkStr, status, isAddition: true });
                  relationships.push({
                    productId: pId,
                    productName: pName,
                    bulk: bulkStr,
                    packageId: packagesMap[pkgName].id,
                    packageName: pkgName,
                    status,
                  });
                });

                products.push({
                  id: pId,
                  name: pName,
                  bulk: bulkStr,
                  brand: brandIdx2 !== -1 && row[brandIdx2] ? String(row[brandIdx2]).trim() : '',
                  technologyGroup: techIdx2 !== -1 && row[techIdx2] ? String(row[techIdx2]).trim() : '',
                  businessLine: blIdx2 !== -1 && row[blIdx2] ? String(row[blIdx2]).trim() : '',
                  platform: platIdx2 !== -1 && row[platIdx2] ? String(row[platIdx2]).trim() : '',
                  subPlatform: subplatIdx2 !== -1 && row[subplatIdx2] ? String(row[subplatIdx2]).trim() : '',
                  segment: segIdx2 !== -1 && row[segIdx2] ? String(row[segIdx2]).trim() : '',
                  status,
                  isAddition: true,
                  sourceSheet: changelogSheetName,
                  remarks: `New Addition${remVal ? ` · ${remVal}` : ''}${justVal ? ` · ${justVal}` : ''}`,
                  packageCount: pkgs.length,
                  packages: pkgs,
                });
              }
            }
          } else {
            // Legacy 0/1 Matrix format fallback
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData: any[][] = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
            let hRow = jsonData.findIndex((row) => row && row.some((c) => c && String(c).toLowerCase().includes('product description')));
            if (hRow === -1) hRow = 0;
            const headers = (jsonData[hRow] || []).map((h) => (h ? String(h).trim() : ''));
            const pkgNames = headers.slice(2).filter((h) => h.length > 0);

            pkgNames.forEach((pkg, idx) => {
              const lower = pkg.toLowerCase();
              const cat: CategoryType = lower.includes('super system') ? 'Super System' : lower.includes('package') ? 'Package' : 'Other';
              packagesMap[pkg] = { id: `pkg_${idx + 1}`, name: pkg, category: cat, products: [] };
            });

            for (let r = hRow + 1; r < jsonData.length; r++) {
              const row = jsonData[r];
              if (!row || row.length === 0) continue;
              const pName = row[0] ? String(row[0]).trim() : '';
              const bulkStr = row[1] !== undefined && row[1] !== null ? String(row[1]).trim() : '';
              if (!pName && !bulkStr) continue;

              const pId = `prod_${prodCounter++}`;
              const prodPkgs: string[] = [];

              pkgNames.forEach((pkg, cIdx) => {
                const val = row[cIdx + 2];
                if (val === 1 || val === '1' || val === true || String(val).toUpperCase() === 'X') {
                  prodPkgs.push(pkg);
                  packagesMap[pkg].products.push({ id: pId, name: pName, bulk: bulkStr, status: 'Active' });
                  relationships.push({
                    productId: pId,
                    productName: pName,
                    bulk: bulkStr,
                    packageId: packagesMap[pkg].id,
                    packageName: pkg,
                    status: 'Active',
                  });
                }
              });

              if (prodPkgs.length === 0) continue;

              products.push({
                id: pId,
                name: pName,
                bulk: bulkStr,
                status: 'Active',
                packageCount: prodPkgs.length,
                packages: prodPkgs,
              });
            }
          }

          const packagesList: PackageItem[] = Object.values(packagesMap).map((data) => ({
            id: data.id,
            name: data.name,
            category: data.category,
            productCount: data.products.length,
            products: data.products,
          }));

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

          const activeCount = products.filter((p) => p.status === 'Active').length;
          const additionsCount = products.filter((p) => p.isAddition).length;
          const removedCount = products.filter((p) => p.status === 'Removed').length;

          const discrepancies = unmappedProducts.map((u) => ({
            type: `Unmapped (${u.source})`,
            product: u.name,
            bulk: u.bulk,
            package: 'N/A',
            note: `Excluded: No package assigned in SS Package column (${u.remarks})`,
          }));

          const newData: ExplorerData = {
            sourceFile: file.name,
            sourceSheets: workbook.SheetNames,
            stats: {
              totalProducts: products.length,
              activeProducts: activeCount,
              masterActiveProducts: activeCount - additionsCount,
              additionsProducts: additionsCount,
              removedProducts: removedCount,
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
              table1ProductCount: products.length + unmappedProducts.length,
              table1PackageCount: packagesList.length,
              table1TotalRelationships: relationships.length,
              zeroRelProducts: 0,
              zeroProdPackages: 0,
              duplicateRelationships: 0,
              unmappedCount: unmappedProducts.length,
              discrepancies,
            },
          };

          currentData = newData;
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
