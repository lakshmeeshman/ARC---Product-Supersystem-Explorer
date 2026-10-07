import initialData from '../data/productData.json';
import { ExplorerData, Product, PackageItem, CategoryType, PackageProductRef } from '../types';
import * as XLSX from 'xlsx';

let currentData: ExplorerData = initialData as ExplorerData;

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

  searchProducts(query: string, filterWithRels: boolean = false): Product[] {
    const q = query.trim().toLowerCase();
    return currentData.products.filter((p) => {
      if (filterWithRels && p.packageCount === 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.bulk.toLowerCase().includes(q)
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
      .filter((p) => p.name.toLowerCase().includes(q) || p.bulk.toLowerCase().includes(q))
      .slice(0, 8);

    const packages = currentData.packages
      .filter((pkg) => pkg.name.toLowerCase().includes(q))
      .slice(0, 8);

    return { products, packages };
  },

  formatProductClipboard(prod: Product): string {
    let text = `Product: ${prod.name}\nBulk: ${prod.bulk}\n\nAssociated Packages/Supersystems (${prod.packageCount}):\n`;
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
        text += `${index + 1}. ${prod.name} (Bulk: ${prod.bulk})\n`;
      });
    }
    return text;
  },

  exportProductCSV(prod: Product) {
    const headers = ['Product Description', 'Bulk', 'Package / Supersystem'];
    const rows = prod.packages.map((pkgName) => [
      `"${prod.name.replace(/"/g, '""')}"`,
      `"${prod.bulk}"`,
      `"${pkgName.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_Product_${prod.bulk}_${sanitizeFilename(prod.name)}.csv`);
  },

  exportPackageCSV(pkg: PackageItem) {
    const headers = ['Package / Supersystem', 'Product Description', 'Bulk'];
    const rows = pkg.products.map((prod) => [
      `"${pkg.name.replace(/"/g, '""')}"`,
      `"${prod.name.replace(/"/g, '""')}"`,
      `"${prod.bulk}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csvContent, `Archroma_Package_${sanitizeFilename(pkg.name)}.csv`);
  },

  exportAllRelationshipsCSV() {
    const headers = ['Product Description', 'Bulk', 'Package / Supersystem', 'Category'];
    const rows = currentData.relationships.map((r) => {
      const pkg = currentData.packages.find((p) => p.name === r.packageName);
      const cat = pkg ? pkg.category : 'Package / Supersystem';
      return [
        `"${r.productName.replace(/"/g, '""')}"`,
        `"${r.bulk}"`,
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
          const matrixSheetName = workbook.SheetNames.find((s) => s.toLowerCase().includes('matrix')) || workbook.SheetNames[0];
          const sheet = workbook.Sheets[matrixSheetName];
          const jsonData: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

          // Find header row (Product Description)
          let headerRowIndex = -1;
          for (let i = 0; i < Math.min(jsonData.length, 10); i++) {
            const row = jsonData[i];
            if (row && row.some((cell) => cell && String(cell).toLowerCase().includes('product description'))) {
              headerRowIndex = i;
              break;
            }
          }

          if (headerRowIndex === -1) {
            headerRowIndex = 0;
          }

          const headers = jsonData[headerRowIndex].map((h) => (h ? String(h).trim() : ''));
          const pkgNames = headers.slice(2).filter((h) => h.length > 0);

          const products: Product[] = [];
          const packagesMap: Record<string, { id: string; name: string; products: PackageProductRef[] }> = {};

          pkgNames.forEach((pkg, idx) => {
            packagesMap[pkg] = { id: `pkg_${idx + 1}`, name: pkg, products: [] };
          });

          const relationships: any[] = [];
          let prodCounter = 1;

          for (let r = headerRowIndex + 1; r < jsonData.length; r++) {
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
                packagesMap[pkg].products.push({ id: pId, name: pName, bulk: bulkStr });
                relationships.push({
                  productId: pId,
                  productName: pName,
                  bulk: bulkStr,
                  packageId: packagesMap[pkg].id,
                  packageName: pkg,
                });
              }
            });

            products.push({
              id: pId,
              name: pName,
              bulk: bulkStr,
              packageCount: prodPkgs.length,
              packages: prodPkgs,
            });
          }

          const packagesList: PackageItem[] = Object.values(packagesMap).map((data) => {
            let cat: CategoryType = 'Package / Supersystem';
            const nameLower = data.name.toLowerCase();
            if (nameLower.includes('super system')) cat = 'Super System';
            else if (nameLower.includes('package')) cat = 'Package';
            else cat = 'Other';

            return {
              id: data.id,
              name: data.name,
              category: cat,
              productCount: data.products.length,
              products: data.products,
            };
          });

          const mostConn = [...products].sort((a, b) => b.packageCount - a.packageCount)[0] || {
            id: '',
            name: 'N/A',
            bulk: '',
            packageCount: 0,
          };
          const largestPkg = [...packagesList].sort((a, b) => b.productCount - a.productCount)[0] || {
            id: '',
            name: 'N/A',
            category: 'Package / Supersystem',
            productCount: 0,
          };

          const newData: ExplorerData = {
            stats: {
              totalProducts: products.length,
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
              zeroRelProducts: products.filter((p) => p.packageCount === 0).length,
              zeroProdPackages: packagesList.filter((p) => p.productCount === 0).length,
              duplicateRelationships: 0,
              discrepancies: [],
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
