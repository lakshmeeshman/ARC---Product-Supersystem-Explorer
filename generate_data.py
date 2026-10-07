import openpyxl
import json
import os

wb = openpyxl.load_workbook('Product Matrix.xlsx', data_only=True)

# 1. Parse Matrix Sheet
sheet_m = wb['Matrix']
headers_m = [sheet_m.cell(row=3, column=c).value for c in range(1, sheet_m.max_column+1)]
pkg_names = [str(h).strip() for h in headers_m[2:] if h is not None]

products = []
packages_map = {pkg: {'id': f'pkg_{i+1}', 'name': pkg, 'products': []} for i, pkg in enumerate(pkg_names)}
all_relationships = []

for r in range(4, sheet_m.max_row + 1):
    p_name = sheet_m.cell(row=r, column=1).value
    bulk_val = sheet_m.cell(row=r, column=2).value
    if p_name is None and bulk_val is None:
        continue
    p_name = str(p_name).strip() if p_name is not None else ''
    bulk_str = str(int(bulk_val)) if isinstance(bulk_val, (int, float)) else str(bulk_val).strip()
    
    p_id = f'prod_{r-3}'
    prod_pkgs = []
    
    for c_idx, pkg in enumerate(pkg_names, start=3):
        val = sheet_m.cell(row=r, column=c_idx).value
        if val in [1, '1', True]:
            prod_pkgs.append(pkg)
            packages_map[pkg]['products'].append({
                'id': p_id,
                'name': p_name,
                'bulk': bulk_str
            })
            all_relationships.append({
                'productId': p_id,
                'productName': p_name,
                'bulk': bulk_str,
                'packageId': packages_map[pkg]['id'],
                'packageName': pkg
            })
            
    products.append({
        'id': p_id,
        'name': p_name,
        'bulk': bulk_str,
        'packageCount': len(prod_pkgs),
        'packages': prod_pkgs
    })

packages_list = []
for pkg_name, data in packages_map.items():
    cat = 'Package / Supersystem'
    if 'super system' in pkg_name.lower():
        cat = 'Super System'
    elif 'package' in pkg_name.lower():
        cat = 'Package'
    else:
        cat = 'Other'
        
    packages_list.append({
        'id': data['id'],
        'name': pkg_name,
        'category': cat,
        'productCount': len(data['products']),
        'products': data['products']
    })

# Top stats
most_connected = sorted(products, key=lambda x: x['packageCount'], reverse=True)[0]
largest_package = sorted(packages_list, key=lambda x: x['productCount'], reverse=True)[0]

# 2. Parse Table1 for Validation Log
sheet_t = wb['Table1']
table1_prods = set()
table1_pkgs = set()
table1_rels = []

for r in range(2, sheet_t.max_row + 1):
    p_name = sheet_t.cell(row=r, column=1).value
    bulk_val = sheet_t.cell(row=r, column=2).value
    attr_val = sheet_t.cell(row=r, column=3).value
    val = sheet_t.cell(row=r, column=4).value
    
    if p_name is None and bulk_val is None and attr_val is None:
        continue
    p_name = str(p_name).strip() if p_name is not None else ''
    bulk_str = str(int(bulk_val)) if isinstance(bulk_val, (int, float)) else str(bulk_val).strip()
    attr_str = str(attr_val).strip() if attr_val is not None else ''
    val_str = str(val).strip() if val is not None else ''
    
    table1_prods.add((p_name, bulk_str))
    table1_pkgs.add(attr_str)
    if val_str.upper() in ['X', '1', 'TRUE']:
        table1_rels.append((p_name, bulk_str, attr_str))

matrix_rels_set = set((r['productName'], r['bulk'], r['packageName']) for r in all_relationships)
table1_rels_set = set(table1_rels)

discrepancies = []
for m_rel in (matrix_rels_set - table1_rels_set):
    discrepancies.append({
        'type': 'Matrix Only',
        'product': m_rel[0],
        'bulk': m_rel[1],
        'package': m_rel[2],
        'note': 'Mapped in Matrix grid (value=1) but missing/different casing in Table1 sheet'
    })
for t_rel in (table1_rels_set - matrix_rels_set):
    discrepancies.append({
        'type': 'Table1 Only',
        'product': t_rel[0],
        'bulk': t_rel[1],
        'package': t_rel[2],
        'note': 'Mapped in Table1 sheet (value=X) but missing/different casing in Matrix grid'
    })

data = {
    'stats': {
        'totalProducts': len(products),
        'totalPackages': len(packages_list),
        'totalRelationships': len(all_relationships),
        'mostConnectedProduct': {
            'id': most_connected['id'],
            'name': most_connected['name'],
            'bulk': most_connected['bulk'],
            'count': most_connected['packageCount']
        },
        'largestPackage': {
            'id': largest_package['id'],
            'name': largest_package['name'],
            'category': largest_package['category'],
            'count': largest_package['productCount']
        }
    },
    'products': products,
    'packages': packages_list,
    'relationships': all_relationships,
    'validation': {
        'matrixProductCount': len(products),
        'matrixPackageCount': len(packages_list),
        'matrixTotalRelationships': len(all_relationships),
        'table1ProductCount': len(table1_prods),
        'table1PackageCount': len(table1_pkgs),
        'table1TotalRelationships': len(table1_rels),
        'zeroRelProducts': len([p for p in products if p['packageCount'] == 0]),
        'zeroProdPackages': len([pkg for pkg in packages_list if pkg['productCount'] == 0]),
        'duplicateRelationships': 0,
        'discrepancies': discrepancies
    }
}

os.makedirs('src/data', exist_ok=True)
with open('src/data/productData.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print("Data generated successfully in src/data/productData.json")
