export type ProductStatus = 'In system' | 'Addition' | 'Active' | 'Removed';

export interface Product {
  id: string;
  name: string;
  bulk: string;
  brand?: string;
  technologyGroup?: string;
  businessLine?: string;
  platform?: string;
  subPlatform?: string;
  segment?: string;
  status?: ProductStatus;
  isAddition?: boolean;
  sourceSheet?: string;
  remarks?: string;
  packageCount: number;
  packages: string[];
}

export interface PackageProductRef {
  id: string;
  name: string;
  bulk: string;
  status?: ProductStatus;
  isAddition?: boolean;
}

export type CategoryType = 'Super System' | 'Package' | 'Other' | 'Package / Supersystem';

export interface PackageItem {
  id: string;
  name: string;
  category: CategoryType;
  mainPlatform?: string;
  inSystemCount?: number;
  additionCount?: number;
  productCount: number;
  products: PackageProductRef[];
}

export interface Relationship {
  productId: string;
  productName: string;
  bulk: string;
  packageId: string;
  packageName: string;
  status?: ProductStatus;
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
  unmappedCount?: number;
  discrepancies: Discrepancy[];
}

export interface ExplorerStats {
  totalProducts: number;
  inSystemProducts?: number;
  activeProducts?: number;
  masterActiveProducts?: number;
  additionsProducts?: number;
  removedProducts?: number;
  mappedProducts?: number;
  unassignedProducts?: number;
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
  sourceFile?: string;
  sourceSheets?: string[];
  sourceSheet?: string;
  stats: ExplorerStats;
  products: Product[];
  packages: PackageItem[];
  relationships: Relationship[];
  validation: ValidationReport;
}

export type ActiveTab = 'overview' | 'products' | 'packages';
export type ProductStatusFilter = 'All' | 'In system' | 'Addition' | 'Not assigned';
