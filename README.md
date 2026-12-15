# Archroma Product & Supersystem Explorer 🧬

An enterprise-grade internal web application built for Archroma employees to explore the relationships between **Products, Packages, and Supersystems** extracted from `SuperSystems_Package_Product_View_15.12.2026.xlsx` (`Package Summary`, `Package View`, and `Product View`).

---

## 🌟 Features

- **Product → Package / Supersystem Discovery**:
  - Search across all **770 products** by **Description**, **Bulk No.**, **Platform**, or **Sub-Platform** (e.g. `ALBAFLOW FFC-01` / `287413`).
  - Filter by status: **All (770)**, **In system (527)**, **Additions (243)**, and **Not assigned (8)**, plus **Platform** filter (`Cellulosic`, `Denim`, `Finishing & Tech Tex`, `Printing`, `Synthetics & Automotive`).
  - Instantly discover all mapped Packages and Supersystems.
  - Interactive visual flow diagram and direct click-through to package details.

- **Package / Supersystem → Product Discovery**:
  - Filter by type (**Super Systems**, **Packages**, **Other**, or **All**) and **Main Platform**.
  - Discover all products contained within any of the **71 Packages & Supersystems** (e.g. `Super System Knits` → 173 products, `Super System Towel` → 138 products).
  - Searchable data table with sorting by description/Bulk code, `In system` / `Addition` status badges, pagination, and click-through back to product details.

- **Global Search**:
  - Top header instant search with categorized dropdown results for products, packages, and platforms.

- **Data Integrity & Validation Report**:
  - Cross-check verifying parity across `Package Summary`, `Package View`, and `Product View`.
  - Audit log of the **8 products** marked as `"Not assigned"`.

- **Export & Utility Tools**:
  - One-click formatted clipboard copy for emails and reports.
  - CSV export for individual packages, products, or the entire relationship matrix.
  - Direct download of the source Excel workbook (`SuperSystems_Package_Product_View_15.12.2026.xlsx`) from the Dashboard, Footer, and Validation Report.
  - Dynamic runtime upload of updated `.xlsx` workbooks (`Package View` + `Product View`, Master List, or Matrix formats).

---

## 📊 Dataset Summary

| Metric | Count | Note |
| --- | --- | --- |
| **Total Products** | **770** | 762 mapped to packages · 8 Not assigned |
| • *In system* | **527** | Existing portfolio items |
| • *Additions* | **243** | Approved additions |
| **Total Packages / Supersystems** | **71** | 15 Super Systems, 7 Packages/Solutions, 49 Concepts |
| **Total Mapped Relationships** | **2,717** | 100% Parity across `Package Summary`, `Package View`, and `Product View` |
| **Most Connected Product** | **`CYCLANON XC-W E LIQ`** & **`CYCLANON XC-W NEW LIQ`** | 17 Packages each |
| **Largest Package** | **`Super System Knits`** | 173 Products |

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

Internal Enterprise Tool for Archroma. All product data originates from `SuperSystems_Package_Product_View_15.12.2026.xlsx`.
