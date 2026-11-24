import openpyxl
import json
import os
from collections import defaultdict

EXCEL_FILE = 'Master_List_Product_Wise_SuperSystem_Final1 (1).xlsx'

print(f"Loading workbook: {EXCEL_FILE}...")
wb = openpyxl.load_workbook(EXCEL_FILE, data_only=True)
s1 = wb['Master list']
s2 = wb['List Changelog (Additions)']

def clean_pkg_name(name):
    n = name.strip()
    n = n.rstrip(',').strip()
    lower = n.lower()
    if lower in ['deep dive', 'deep drive']: return 'Deep Dive'
    if lower == 'dark bliss': return 'Dark Bliss'
    if lower == 'royal supreme': return 'Royal Supreme'
    if lower in ['stamp it safe', 'stamp it safe system']: return 'Stamp IT Safe System'
    if lower == 'rainway': return 'RAINWAY'
    if lower == 'eco2 size': return 'Eco2 Size'
    if lower in ['cool print system', 'cool print']: return 'Cool Print System'
    if lower == 'bottoms/shirting/sheetings (pes/co)': return 'Super System BOTTOMS/SHIRTING/SHEETINGS (PES/CO)'
    if lower == 'super system knits': return 'Super System for Casual Wear 100% Cotton Knits'
    if lower == 'super system bottoms/shirting/sheeting/towel/knits': return 'Super System Bottoms/Shirting/Sheeting/Towel/Knit'
    if lower == 'super system towel/knits': return 'Super System Towel/Knit/Yarn'
    if lower in ['super system printing solution', 'super system printing solutions']: return 'Super System Printing Solutions'
    if lower == 'knits cbr package': return 'Knits CBR Package'
    if lower == 'print n fast': return 'Print N Fast System'
    if lower == 'digital printing package for cellulosics': return 'Digital Printing Solution for Cellulosic'
    if lower in ['digital printing package for pa , silk & wool', 'digital printing package for pa, silk & wool']: return 'Digital Printing Solution for PA, Silk & Wool'
    if lower == 'digital printing package for pes': return 'Digital Printing Solution for PES'
    if lower == 'smooth as iron': return 'Smooth As Iron'
    if lower == 'soft shield': return 'Soft Shield'
    if lower in ['odour control', 'odor control']: return 'Odor Control'
    if lower == 'wick stop': return 'Wick Stop'
    if lower == 'printing': return None
    return n

def split_packages(raw_val):
    if not raw_val: return []
    text = str(raw_val).strip()
    if text.lower() in ['none', 'nan', '-', 'n/a']: return []
    text = text.replace('Digital Printing Solution for PA , Silk & Wool', '___DP_PA_SILK_WOOL___')
    text = text.replace('Digital Printing Solution for PA ,Silk & Wool', '___DP_PA_SILK_WOOL___')
    text = text.replace('Digital Printing Solution for PA, Silk & Wool', '___DP_PA_SILK_WOOL___')
    text = text.replace('Digital Printing Package for PA , Silk & Wool', '___DP_PA_SILK_WOOL___')
    text = text.replace('Digital Printing Package for PA ,Silk & Wool', '___DP_PA_SILK_WOOL___')
    text = text.replace('Digital Printing Package for PA, Silk & Wool', '___DP_PA_SILK_WOOL___')
    text = text.replace('Royal Supreme/Blue Lagoon', 'Royal Supreme, Blue Lagoon')
    text = text.replace(';', ',')
    parts = []
    for p in text.split(','):
        p_clean = p.strip()
        if p_clean == '___DP_PA_SILK_WOOL___':
            parts.append('Digital Printing Solution for PA, Silk & Wool')
        elif p_clean:
            cleaned = clean_pkg_name(p_clean)
            if cleaned and cleaned not in parts:
                parts.append(cleaned)
    return parts

products = []
packages_map = defaultdict(lambda: {'products': []})
relationships = []
unmapped_products = []

prod_idx = 1

# 1. Process Sheet 1: Master list
for r in range(3, s1.max_row + 1):
    if r in [530, 531]: continue
    desc = s1.cell(row=r, column=1).value
    bulk = s1.cell(row=r, column=5).value
    pkg_val = s1.cell(row=r, column=17).value
    brand = s1.cell(row=r, column=10).value
    tech = s1.cell(row=r, column=12).value
    bl = s1.cell(row=r, column=13).value
    plat = s1.cell(row=r, column=14).value
    subplat = s1.cell(row=r, column=15).value
    seg = s1.cell(row=r, column=16).value
    rem = s1.cell(row=r, column=19).value
    
    if desc is None and bulk is None and pkg_val is None: continue
    
    p_name = str(desc).strip() if desc else ''
    bulk_str = str(int(bulk)) if isinstance(bulk, (int, float)) else str(bulk).strip() if bulk else ''
    is_removed = bool(rem and str(rem).startswith('Removed')) or (r >= 532)
    status = 'Removed' if is_removed else 'Active'
    
    pkgs = split_packages(pkg_val)
    if not pkgs:
        unmapped_products.append({
            'source': 'Master list',
            'row': r,
            'name': p_name,
            'bulk': bulk_str,
            'status': status,
            'remarks': str(rem).strip() if rem else 'No package mapped'
        })
        continue
        
    p_id = f'prod_{prod_idx}'
    prod_idx += 1
    
    for pkg in pkgs:
        packages_map[pkg]['products'].append({
            'id': p_id,
            'name': p_name,
            'bulk': bulk_str,
            'status': status
        })
        relationships.append({
            'productId': p_id,
            'productName': p_name,
            'bulk': bulk_str,
            'packageName': pkg,
            'status': status
        })
        
    products.append({
        'id': p_id,
        'name': p_name,
        'bulk': bulk_str,
        'brand': str(brand).strip() if brand else '',
        'technologyGroup': str(tech).strip() if tech else '',
        'businessLine': str(bl).strip() if bl else '',
        'platform': str(plat).strip() if plat else '',
        'subPlatform': str(subplat).strip() if subplat else '',
        'segment': str(seg).strip() if seg else '',
        'status': status,
        'isAddition': False,
        'sourceSheet': 'Master list',
        'remarks': str(rem).strip() if rem else ('Original list' if status == 'Active' else ''),
        'packageCount': len(pkgs),
        'packages': pkgs
    })

# 2. Process Sheet 2: List Changelog (Additions)
for r in range(3, s2.max_row + 1):
    desc = s2.cell(row=r, column=1).value
    bulk = s2.cell(row=r, column=2).value
    brand = s2.cell(row=r, column=4).value
    tech = s2.cell(row=r, column=6).value
    bl = s2.cell(row=r, column=7).value
    plat = s2.cell(row=r, column=8).value
    subplat = s2.cell(row=r, column=9).value
    seg = s2.cell(row=r, column=10).value
    pkg_val = s2.cell(row=r, column=11).value
    rem = s2.cell(row=r, column=13).value
    just = s2.cell(row=r, column=14).value
    appr = s2.cell(row=r, column=15).value
    
    if desc is None and bulk is None and pkg_val is None: continue
    
    p_name = str(desc).strip() if desc else ''
    bulk_str = str(int(bulk)) if isinstance(bulk, (int, float)) else str(bulk).strip() if bulk else ''
    status = 'Active' # Approved additions are active portfolio additions
    
    pkgs = split_packages(pkg_val)
    if not pkgs:
        unmapped_products.append({
            'source': 'List Changelog (Additions)',
            'row': r,
            'name': p_name,
            'bulk': bulk_str,
            'status': status,
            'remarks': str(just).strip() if just else (str(rem).strip() if rem else 'No package mapped')
        })
        continue
        
    p_id = f'prod_{prod_idx}'
    prod_idx += 1
    
    remarks_combined = 'New Addition'
    if rem: remarks_combined += f' · {rem}'
    if just: remarks_combined += f' · {just}'
    if appr: remarks_combined += f' ({appr})'
    
    for pkg in pkgs:
        packages_map[pkg]['products'].append({
            'id': p_id,
            'name': p_name,
            'bulk': bulk_str,
            'status': status
        })
        relationships.append({
            'productId': p_id,
            'productName': p_name,
            'bulk': bulk_str,
            'packageName': pkg,
            'status': status
        })
        
    products.append({
        'id': p_id,
        'name': p_name,
        'bulk': bulk_str,
        'brand': str(brand).strip() if brand else '',
        'technologyGroup': str(tech).strip() if tech else '',
        'businessLine': str(bl).strip() if bl else '',
        'platform': str(plat).strip() if plat else '',
        'subPlatform': str(subplat).strip() if subplat else '',
        'segment': str(seg).strip() if seg else '',
        'status': status,
        'isAddition': True,
        'sourceSheet': 'List Changelog (Additions)',
        'remarks': remarks_combined,
        'packageCount': len(pkgs),
        'packages': pkgs
    })

packages_list = []
for idx, (pkg_name, pdata) in enumerate(sorted(packages_map.items()), 1):
    lower = pkg_name.lower()
    if 'super system' in lower:
        cat = 'Super System'
    elif 'package' in lower or 'solution' in lower:
        cat = 'Package'
    else:
        cat = 'Other'
        
    packages_list.append({
        'id': f'pkg_{idx}',
        'name': pkg_name,
        'category': cat,
        'productCount': len(pdata['products']),
        'products': pdata['products']
    })

# Assign packageId to relationships
pkg_id_map = {p['name']: p['id'] for p in packages_list}
for rel in relationships:
    rel['packageId'] = pkg_id_map[rel['packageName']]

most_connected = sorted(products, key=lambda x: x['packageCount'], reverse=True)[0]
largest_package = sorted(packages_list, key=lambda x: x['productCount'], reverse=True)[0]

active_count = len([p for p in products if p['status'] == 'Active'])
additions_count = len([p for p in products if p.get('isAddition')])
master_active_count = active_count - additions_count
removed_count = len([p for p in products if p['status'] == 'Removed'])

discrepancies = []
for u in unmapped_products:
    discrepancies.append({
        'type': f"Unmapped ({u['source']})",
        'product': u['name'],
        'bulk': u['bulk'],
        'package': 'N/A',
        'note': f"Excluded: No package assigned in SS Package column ({u['remarks']})"
    })

data = {
    'sourceFile': EXCEL_FILE,
    'sourceSheets': ['Master list', 'List Changelog (Additions)'],
    'stats': {
        'totalProducts': len(products),
        'activeProducts': active_count,
        'masterActiveProducts': master_active_count,
        'additionsProducts': additions_count,
        'removedProducts': removed_count,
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
        'table1ProductCount': len(products) + len(unmapped_products),
        'table1PackageCount': len(packages_list),
        'table1TotalRelationships': len(relationships),
        'zeroRelProducts': 0,
        'zeroProdPackages': 0,
        'duplicateRelationships': 0,
        'unmappedCount': len(unmapped_products),
        'discrepancies': discrepancies
    }
}

os.makedirs('src/data', exist_ok=True)
with open('src/data/productData.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print(f"Generated comprehensive data from {EXCEL_FILE}:")
print(f"  Total Products (with packages mapped): {len(products)}")
print(f"    - Active (Master List): {master_active_count}")
print(f"    - Additions (Changelog): {additions_count}")
print(f"    - Total Active: {active_count}")
print(f"    - Removed (Master List): {removed_count}")
print(f"  Excluded unmapped products (matching screenshots): {len(unmapped_products)}")
print(f"  Total Packages: {len(packages_list)}")
print(f"  Total Relationships: {len(relationships)}")
print(f"  Most connected: {most_connected['name']} ({most_connected['packageCount']} packages)")
print(f"  Largest package: {largest_package['name']} ({largest_package['productCount']} products)")
