# Archroma Product & Supersystem Explorer 🧬

An enterprise-grade internal web application built for Archroma employees to explore the relationships between **Products, Packages, and Supersystems** extracted from the official `Product Matrix.xlsx`.

---

## 🌟 Features

- **Product → Package / Supersystem Discovery**:
  - Search any product by **Description** or **Bulk Code** (e.g. `ALBAFLOW FFC-01` / `287413`).
  - Instantly discover all mapped Packages and Supersystems.
  - Interactive visual flow diagram and direct click-through to package details.

- **Package / Supersystem → Product Discovery**:
  - Filter by category: **Super Systems**, **Packages**, **Other**, or **All**.
  - Discover all products contained within a selected package (e.g. `Lasting Color CONTINUOUS` → 27 products).
  - Searchable data table with sorting by description/Bulk code, pagination, and click-through back to product details.

- **Global Search**:
  - Top header instant search with categorized dropdown results for products and packages.

- **Data Integrity & Validation Report**:
  - Dynamic cross-check between `Matrix` sheet (606 products, 53 packages, 1,139 relationships) and `Table1`.
  - Zero orphan products / zero empty packages audit.
  - Cross-sheet discrepancy audit logging.

- **Export & Utility Tools**:
  - One-click formatted clipboard copy for emails and reports.
  - CSV export for individual packages, products, or the entire relationship matrix.
  - Dynamic runtime upload of updated `.xlsx` matrix files.

---

## 📊 Dataset Summary

| Metric | Count |
| --- | --- |
| **Total Products** | **606** |
| **Total Packages / Supersystems** | **53** |
| **Total Mapped Relationships** | **1,139** |
| **Most Connected Product** | **`Reducing Agent FST liq`** (9 Packages) |
| **Largest Package** | **`Super System for Casual Wear 100% Cotton Knits`** (146 Products) |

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

Internal Enterprise Tool for Archroma. All product data originates from `Product Matrix.xlsx`.
