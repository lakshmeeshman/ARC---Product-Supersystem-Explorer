# Archroma Product & Supersystem Explorer 🧬

An enterprise-grade internal web application built for Archroma employees to explore the relationships between **Products, Packages, and Supersystems** extracted from `Master_List_Product_Wise_SuperSystem_Final1 (1).xlsx` (including both `Master list` and `List Changelog (Additions)`).

---

## 🌟 Features

- **Product → Package / Supersystem Discovery**:
  - Search across all **871 mapped products** by **Description**, **Brand**, or **Bulk Code** (e.g. `ALBAFLOW FFC-01` / `287413`).
  - Filter by view: **All (871)**, **Active (748)**, **New Additions (232)**, or **Removed (123)**.
  - Instantly discover all mapped Packages and Supersystems.
  - Interactive visual flow diagram and direct click-through to package details.

- **Package / Supersystem → Product Discovery**:
  - Filter by category: **Super Systems (11)**, **Packages (8)**, **Other (46)**, or **All (65)**.
  - Discover all products contained within a selected package (e.g. `Swift Blend` → 86 products, `Super System - Automotive` → 83 products).
  - Searchable data table with sorting by description/Bulk code, active/addition/removed status badges, pagination, and click-through back to product details.

- **Global Search**:
  - Top header instant search with categorized dropdown results for products and packages.

- **Data Integrity & Validation Report**:
  - Audit report verifying all products from both sheets that have their packages mapped.
  - Audit log listing the **35 unmapped products** (11 from additions, 24 from master list) matching the source workbook audit filter.
  - Zero orphan products / zero empty packages audit.

- **Export & Utility Tools**:
  - One-click formatted clipboard copy for emails and reports.
  - CSV export for individual packages, products, or the entire relationship matrix.
  - Dynamic runtime upload of updated `.xlsx` Master List files supporting multi-sheet structures.

---

## 📊 Dataset Summary

| Metric | Count | Note |
| --- | --- | --- |
| **Total Products (with mapped packages)** | **871** | 639 from Master List + 232 from Changelog Additions |
| • *Active Portfolio* | **748** | 516 Existing Active + 232 Approved Additions |
| • *Removed / Phased Out* | **123** | Discontinued / Obsolete items with audit notes |
| **Excluded Unmapped Products** | **35** | 11 from Additions + 24 from Master List (matched to audit) |
| **Total Packages / Supersystems** | **65** | 11 Super Systems, 8 Packages/Solutions, 46 Concepts |
| **Total Mapped Relationships** | **1,421** | 100% Relationship Integrity |
| **Most Connected Product** | **`Reducing Agent FST liq`** | 9 Packages |
| **Largest Package** | **`Swift Blend`** | 86 Products |

---

## 🛠️ Technology Stack

- **Framework**: React 19 + TypeScript
- **Bundler & Server**: Vite
- **Styling**: Tailwind CSS (Archroma Enterprise Dark Slate & Teal Theme)
- **Icons**: Lucide React
- **Excel Processing**: SheetJS (`xlsx`) + Python openpyxl pipeline

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

```bash
# Clone repository
git clone https://github.com/lakshmeeshman/ARC---Product-Supersystem-Explorer.git
cd ARC---Product-Supersystem-Explorer

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Building for Production

```bash
npm run build
```

---

## 📄 License & Confidentiality

Internal Enterprise Tool for Archroma. All product data originates from `Master_List_Product_Wise_SuperSystem_Final1 (1).xlsx`.
