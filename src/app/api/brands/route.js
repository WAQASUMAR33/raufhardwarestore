import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolveBranchId, initBranchScope } from '@/lib/branch-server';

function errorResponse(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function generateBrandCode(name) {
  const base = String(name || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  return base || `BRD_${Date.now()}`;
}

async function ensureBrandsTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS brands (
      brand_id INT NOT NULL AUTO_INCREMENT,
      branch_id INT NOT NULL DEFAULT 1,
      brand_name VARCHAR(120) NOT NULL,
      brand_code VARCHAR(60) NOT NULL,
      description VARCHAR(255) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      updated_by INT NULL,
      PRIMARY KEY (brand_id),
      UNIQUE KEY brands_brand_code_key (brand_code),
      KEY brands_branch_id_fkey (branch_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

function formatBrandRow(row, productCount = 0) {
  return {
    brand_id: Number(row.brand_id),
    branch_id: Number(row.branch_id ?? 1),
    brand_name: row.brand_name || '',
    brand_code: row.brand_code || '',
    description: row.description || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
    updated_by: row.updated_by ? Number(row.updated_by) : null,
    _count: {
      products: Number(productCount || 0),
    },
  };
}

// GET — list all brands (or single brand by ?id=)
export async function GET(request) {
  const __branchScope = await initBranchScope(request);
  if (__branchScope.error) return __branchScope.error;

  try {
    await ensureBrandsTable();
    const branchId = resolveBranchId(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') ? parseInt(searchParams.get('id'), 10) : null;

    if (id) {
      const rows = await prisma.$queryRawUnsafe(
        `SELECT * FROM brands WHERE brand_id = ? AND branch_id = ? LIMIT 1`,
        id,
        branchId
      );
      if (!rows || rows.length === 0) return errorResponse('Brand not found', 404);
      const countRows = await prisma.$queryRawUnsafe(
        `SELECT COUNT(*) AS cnt FROM products WHERE branch_id = ? AND LOWER(TRIM(COALESCE(pro_brand, ''))) = LOWER(TRIM(?))`,
        branchId,
        rows[0].brand_name
      );
      return NextResponse.json(formatBrandRow(rows[0], countRows?.[0]?.cnt || 0));
    }

    const rows = await prisma.$queryRawUnsafe(
      `SELECT * FROM brands WHERE branch_id = ? ORDER BY brand_name ASC, brand_id DESC`,
      branchId
    );

    let countsByName = new Map();
    try {
      const countRows = await prisma.$queryRawUnsafe(
        `SELECT LOWER(TRIM(pro_brand)) AS bkey, COUNT(*) AS cnt
         FROM products
         WHERE branch_id = ? AND pro_brand IS NOT NULL AND TRIM(pro_brand) <> ''
         GROUP BY LOWER(TRIM(pro_brand))`,
        branchId
      );
      if (Array.isArray(countRows)) {
        for (const r of countRows) {
          countsByName.set(String(r.bkey || '').toLowerCase(), Number(r.cnt || 0));
        }
      }
    } catch {
      countsByName = new Map();
    }

    const formatted = (Array.isArray(rows) ? rows : []).map((row) =>
      formatBrandRow(row, countsByName.get(String(row.brand_name || '').trim().toLowerCase()) || 0)
    );

    return NextResponse.json(formatted);
  } catch (err) {
    console.error('❌ Error fetching brands:', err);
    return errorResponse('Failed to fetch brands', 500);
  }
}

// POST — create a new brand
export async function POST(request) {
  const __branchScope = await initBranchScope(request);
  if (__branchScope.error) return __branchScope.error;

  try {
    await ensureBrandsTable();
    const branchId = resolveBranchId(request);
    const body = await request.json();

    const brandName = String(body.brand_name || '').trim();
    if (!brandName) return errorResponse('Brand name is required');

    // Prevent duplicate brand name (case-insensitive)
    const dupName = await prisma.$queryRawUnsafe(
      `SELECT brand_id FROM brands WHERE branch_id = ? AND LOWER(TRIM(brand_name)) = LOWER(?) LIMIT 1`,
      branchId,
      brandName
    );
    if (dupName && dupName.length > 0) {
      return errorResponse(`Brand "${brandName}" already exists`, 409);
    }

    let brandCode = String(body.brand_code || '').trim().toUpperCase();
    if (!brandCode) {
      brandCode = generateBrandCode(brandName);
      // Ensure code uniqueness
      const dupCode = await prisma.$queryRawUnsafe(
        `SELECT brand_id FROM brands WHERE brand_code = ? LIMIT 1`,
        brandCode
      );
      if (dupCode && dupCode.length > 0) {
        brandCode = `${brandCode.slice(0, 24)}_${Date.now().toString().slice(-4)}`;
      }
    } else {
      const dupCode = await prisma.$queryRawUnsafe(
        `SELECT brand_id FROM brands WHERE brand_code = ? LIMIT 1`,
        brandCode
      );
      if (dupCode && dupCode.length > 0) {
        return errorResponse(`Brand code "${brandCode}" already exists`, 409);
      }
    }

    const description = body.description ? String(body.description).trim().slice(0, 255) : null;

    await prisma.$executeRawUnsafe(
      `INSERT INTO brands (branch_id, brand_name, brand_code, description, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(3), NOW(3))`,
      branchId,
      brandName,
      brandCode,
      description
    );

    const createdRows = await prisma.$queryRawUnsafe(
      `SELECT * FROM brands WHERE brand_code = ? ORDER BY brand_id DESC LIMIT 1`,
      brandCode
    );

    return NextResponse.json(formatBrandRow(createdRows[0], 0), { status: 201 });
  } catch (err) {
    console.error('❌ Error creating brand:', err);
    return errorResponse('Failed to create brand', 500);
  }
}

// PUT — update an existing brand (and sync renamed brand on products)
export async function PUT(request) {
  const __branchScope = await initBranchScope(request);
  if (__branchScope.error) return __branchScope.error;

  try {
    await ensureBrandsTable();
    const branchId = resolveBranchId(request);
    const body = await request.json();

    const id = parseInt(body.id ?? body.brand_id, 10);
    if (!id) return errorResponse('Brand ID is required');

    const existingRows = await prisma.$queryRawUnsafe(
      `SELECT * FROM brands WHERE brand_id = ? AND branch_id = ? LIMIT 1`,
      id,
      branchId
    );
    if (!existingRows || existingRows.length === 0) {
      return errorResponse('Brand not found', 404);
    }
    const existing = existingRows[0];

    const brandName = String(body.brand_name || '').trim();
    if (!brandName) return errorResponse('Brand name is required');

    const dupName = await prisma.$queryRawUnsafe(
      `SELECT brand_id FROM brands WHERE branch_id = ? AND LOWER(TRIM(brand_name)) = LOWER(?) AND brand_id <> ? LIMIT 1`,
      branchId,
      brandName,
      id
    );
    if (dupName && dupName.length > 0) {
      return errorResponse(`Brand "${brandName}" already exists`, 409);
    }

    const brandCode = String(body.brand_code || existing.brand_code || generateBrandCode(brandName))
      .trim()
      .toUpperCase();

    const dupCode = await prisma.$queryRawUnsafe(
      `SELECT brand_id FROM brands WHERE brand_code = ? AND brand_id <> ? LIMIT 1`,
      brandCode,
      id
    );
    if (dupCode && dupCode.length > 0) {
      return errorResponse(`Brand code "${brandCode}" already exists`, 409);
    }

    const description = body.description !== undefined
      ? (String(body.description || '').trim().slice(0, 255) || null)
      : existing.description;

    await prisma.$executeRawUnsafe(
      `UPDATE brands SET brand_name = ?, brand_code = ?, description = ?, updated_at = NOW(3) WHERE brand_id = ?`,
      brandName,
      brandCode,
      description,
      id
    );

    // Keep linked products in sync if brand name changed
    if (existing.brand_name && existing.brand_name.trim().toLowerCase() !== brandName.toLowerCase()) {
      try {
        await prisma.$executeRawUnsafe(
          `UPDATE products SET pro_brand = ? WHERE branch_id = ? AND LOWER(TRIM(COALESCE(pro_brand, ''))) = LOWER(TRIM(?))`,
          brandName,
          branchId,
          existing.brand_name
        );
      } catch {
        // non-fatal
      }
    }

    const updatedRows = await prisma.$queryRawUnsafe(
      `SELECT * FROM brands WHERE brand_id = ? LIMIT 1`,
      id
    );
    const countRows = await prisma.$queryRawUnsafe(
      `SELECT COUNT(*) AS cnt FROM products WHERE branch_id = ? AND LOWER(TRIM(COALESCE(pro_brand, ''))) = LOWER(TRIM(?))`,
      branchId,
      brandName
    );

    return NextResponse.json(formatBrandRow(updatedRows[0], countRows?.[0]?.cnt || 0));
  } catch (err) {
    console.error('❌ Error updating brand:', err);
    return errorResponse('Failed to update brand', 500);
  }
}

// DELETE — remove a brand
export async function DELETE(request) {
  const __branchScope = await initBranchScope(request);
  if (__branchScope.error) return __branchScope.error;

  try {
    await ensureBrandsTable();
    const branchId = resolveBranchId(request);
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id'), 10);
    if (!id) return errorResponse('Brand ID is required');

    const existingRows = await prisma.$queryRawUnsafe(
      `SELECT * FROM brands WHERE brand_id = ? AND branch_id = ? LIMIT 1`,
      id,
      branchId
    );
    if (!existingRows || existingRows.length === 0) {
      return errorResponse('Brand not found', 404);
    }

    await prisma.$executeRawUnsafe(`DELETE FROM brands WHERE brand_id = ?`, id);
    return NextResponse.json({ message: 'Brand deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting brand:', err);
    return errorResponse('Failed to delete brand', 500);
  }
}
