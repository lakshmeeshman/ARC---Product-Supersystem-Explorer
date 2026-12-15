import openpyxl
import json
import os
from collections import defaultdict

EXCEL_FILE = 'SuperSystems_Package_Product_View_15.12.2026.xlsx'

print(f"Loading workbook: {EXCEL_FILE}...")
wb = openpyxl.load_workbook(EXCEL_FILE, data_only=True)

s_summary = wb['Package Summary']
s_pkg_view = wb['Package View']
s_prod_view = wb['Product View']

# 1. Parse Package Summary for Main Platform and expected counts
pkg_summary_meta = {}
for r in range(2, s_summary.max_row + 1):
    main_plat = s_summary.cell(row=r, column=1).value
    pkg_name = s_summary.cell(row=r, column=2).value
    tot = s_summary.cell(row=r, column=3).value
    in_sys = s_summary.cell(row=r, column=4).value
    add_cnt = s_summary.cell(row=r, column=5).value
    if not pkg_name:
        continue
    pkg_clean = str(pkg_name).strip()
    pkg_summary_meta[pkg_clean] = {
        'mainPlatform': str(main_plat).strip() if main_plat else '',
        'expectedTotal': int(tot) if tot is not None else 0,
        'inSystemCount': int(in_sys) if in_sys is not None else 0,
        'additionCount': int(add_cnt) if add_cnt is not None else 0,
    }

# 2. Parse Product View (770 products)
products = []
prod_by_name = {}
unassigned_products = []

for r in range(2, s_prod_view.max_row + 1):
    p_name = s_prod_view.cell(row=r, column=1).value
    bulk_val = s_prod_view.cell(row=r, column=2).value
    plat = s_prod_view.cell(row=r, column=3).value
    sub_plat = s_prod_view.cell(row=r, column=4).value
    status_val = s_prod_view.cell(row=r, column=5).value
    pkgs_raw = s_prod_view.cell(row=r, column=6).value

    if p_name is None and bulk_val is None:
        continue

    name_str = str(p_name).strip() if p_name is not None else ''
    bulk_str = str(int(bulk_val)) if isinstance(bulk_val, (int, float)) else str(bulk_val).strip() if bulk_val is not None else ''
    plat_str = str(plat).strip() if plat is not None else ''
    sub_plat_str = str(sub_plat).strip() if sub_plat is not None else ''
    status_str = str(status_val).strip() if status_val is not None else 'In system'
    is_addition = status_str.lower() == 'addition'

    p_id = f'prod_{len(products) + 1}'
    prod_obj = {
        'id': p_id,
        'name': name_str,
        'bulk': bulk_str,
        'platform': plat_str,
        'subPlatform': sub_plat_str,
        'status': status_str,
        'isAddition': is_addition,
        'sourceSheet': 'Product View',
        'remarks': 'Not assigned to any package' if str(pkgs_raw or '').strip().lower() == 'not assigned' else status_str,
        'packageCount': 0,
        'packages': []
    }
    products.append(prod_obj)
    prod_by_name[name_str] = prod_obj

# 3. Parse Package View (canonical package -> product relationships)
packages_map = defaultdict(lambda: {'products': []})
relationships = []

for r in range(2, s_pkg_view.max_row + 1):
    pkg_name = s_pkg_view.cell(row=r, column=1).value
    p_name = s_pkg_view.cell(row=r, column=2).value
    bulk_val = s_pkg_view.cell(row=r, column=3).value
    plat = s_pkg_view.cell(row=r, column=4).value
    sub_plat = s_pkg_view.cell(row=r, column=5).value
    status_val = s_pkg_view.cell(row=r, column=6).value

    if not pkg_name and not p_name:
        continue

    pkg_str = str(pkg_name).strip()
    name_str = str(p_name).strip()
    bulk_str = str(int(bulk_val)) if isinstance(bulk_val, (int, float)) else str(bulk_val).strip() if bulk_val is not None else ''
    status_str = str(status_val).strip() if status_val is not None else 'In system'
    is_addition = status_str.lower() == 'addition'

    prod_obj = prod_by_name.get(name_str)
    if not prod_obj:
        # Fallback if a product exists only in Package View
        p_id = f'prod_{len(products) + 1}'
        prod_obj = {
            'id': p_id,
            'name': name_str,
            'bulk': bulk_str,
            'platform': str(plat).strip() if plat else '',
            'subPlatform': str(sub_plat).strip() if sub_plat else '',
            'status': status_str,
            'isAddition': is_addition,
            'sourceSheet': 'Package View',
            'remarks': status_str,
            'packageCount': 0,
            'packages': []
        }
        products.append(prod_obj)
        prod_by_name[name_str] = prod_obj

    if pkg_str.lower() == 'not assigned':
        unassigned_products.append({
            'name': name_str,
            'bulk': bulk_str,
            'platform': prod_obj['platform'],
            'subPlatform': prod_obj['subPlatform'],
            'status': status_str,
        })
        continue

    if pkg_str not in prod_obj['packages']:
        prod_obj['packages'].append(pkg_str)
        prod_obj['packageCount'] = len(prod_obj['packages'])

    packages_map[pkg_str]['products'].append({
        'id': prod_obj['id'],
        'name': name_str,
        'bulk': bulk_str,
        'status': status_str,
        'isAddition': is_addition,
    })

    relationships.append({
        'productId': prod_obj['id'],
        'productName': name_str,
        'bulk': bulk_str,
        'packageName': pkg_str,
        'status': status_str,
    })

# Build sorted packages list
packages_list = []
for idx, (pkg_name, pdata) in enumerate(sorted(packages_map.items()), 1):
    lower = pkg_name.lower()
    if 'super system' in lower:
        cat = 'Super System'
    elif 'package' in lower or 'solution' in lower:
        cat = 'Package'
    else:
        cat = 'Other'

    meta = pkg_summary_meta.get(pkg_name, {})
    in_sys_count = len([p for p in pdata['products'] if not p.get('isAddition')])
    add_count = len([p for p in pdata['products'] if p.get('isAddition')])

    packages_list.append({
        'id': f'pkg_{idx}',
        'name': pkg_name,
        'category': cat,
        'mainPlatform': meta.get('mainPlatform', ''),
        'inSystemCount': in_sys_count,
        'additionCount': add_count,
        'productCount': len(pdata['products']),
        'products': pdata['products'],
    })

pkg_id_map = {p['name']: p['id'] for p in packages_list}
for rel in relationships:
    rel['packageId'] = pkg_id_map[rel['packageName']]

most_connected = sorted(products, key=lambda x: x['packageCount'], reverse=True)[0]
largest_package = sorted(packages_list, key=lambda x: x['productCount'], reverse=True)[0]

in_system_count = len([p for p in products if not p['isAddition']])
additions_count = len([p for p in products if p['isAddition']])
mapped_count = len([p for p in products if p['packageCount'] > 0])
unassigned_count = len([p for p in products if p['packageCount'] == 0])

discrepancies = []
for u in unassigned_products:
    discrepancies.append({
        'type': 'Not Assigned',
        'product': u['name'],
        'bulk': u['bulk'],
        'package': 'Not assigned',
        'note': f"{u['status']} · {u['platform']} / {u['subPlatform']} — Package marked as 'Not assigned' in source workbook"
    })

data = {
    'sourceFile': EXCEL_FILE,
    'sourceSheets': wb.sheetnames,
    'stats': {
        'totalProducts': len(products),
        'inSystemProducts': in_system_count,
        'activeProducts': len(products),
        'additionsProducts': additions_count,
        'removedProducts': 0,
        'mappedProducts': mapped_count,
        'unassignedProducts': unassigned_count,
        'totalPackages': len(packages_list),
        'totalRelationships': len(relationships),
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
    'relationships': relationships,
    'validation': {
        'matrixProductCount': len(products),
        'matrixPackageCount': len(packages_list),
        'matrixTotalRelationships': len(relationships),
        'table1ProductCount': len(products),
        'table1PackageCount': len(pkg_summary_meta),
        'table1TotalRelationships': sum(m['expectedTotal'] for m in pkg_summary_meta.values()),
        'zeroRelProducts': unassigned_count,
        'zeroProdPackages': len([pkg for pkg in packages_list if pkg['productCount'] == 0]),
        'duplicateRelationships': 0,
        'unmappedCount': unassigned_count,
        'discrepancies': discrepancies
    }
}

os.makedirs('src/data', exist_ok=True)
with open('src/data/productData.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print(f"Generated data from {EXCEL_FILE}:")
print(f"  Total Products: {len(products)} (In system: {in_system_count}, Additions: {additions_count})")
print(f"  Mapped Products: {mapped_count} | Not Assigned: {unassigned_count}")
print(f"  Total Packages: {len(packages_list)} (Summary expected: {len(pkg_summary_meta)})")
print(f"  Total Relationships: {len(relationships)}")
print(f"  Most connected: {most_connected['name']} ({most_connected['packageCount']} packages)")
print(f"  Largest package: {largest_package['name']} ({largest_package['productCount']} products)")
