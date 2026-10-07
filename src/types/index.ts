export interface Product {
  id: string;
  name: string;
  bulk: string;
  packageCount: number;
  packages: string[];
}

export interface PackageProductRef {
  id: string;
  name: string;
  bulk: string;
}

export type CategoryType = 'Super System' | 'Package' | 'Other' | 'Package / Supersystem';

export interface PackageItem {
  id: string;
  name: string;
  category: CategoryType;
  productCount: number;
  products: PackageProductRef[];
}

export interface Relationship {
  productId: string;
  productName: string;
  bulk: string;
  packageId: string;
  packageName: string;
}

export interface Discrepancy {
  type: string;
  product: string;
  bulk: string;
  package: string;
  note: string;
}

export interface ValidationReport {
  matrixProductCount: number;
  matrixPackageCount: number;
  matrixTotalRelationships: number;
  table1ProductCount: number;
  table1PackageCount: number;
  table1TotalRelationships: number;
  zeroRelProducts: number;
  zeroProdPackages: number;
  duplicateRelationships: number;
  discrepancies: Discrepancy[];
}

export interface ExplorerStats {
  totalProducts: number;
  totalPackages: number;
  totalRelationships: number;
  mostConnectedProduct: {
    id: string;
    name: string;
    bulk: string;
    count: number;
  };
  largestPackage: {
    id: string;
    name: string;
    category: CategoryType;
    count: number;
  };
}

export interface ExplorerData {
  stats: ExplorerStats;
  products: Product[];
  packages: PackageItem[];
  relationships: Relationship[];
  validation: ValidationReport;
}

export type ActiveTab = 'overview' | 'products' | 'packages';
