import { NextResponse } from 'next/server';
import { centralPrisma } from '@/lib/prisma';
import { DEFAULT_BRANDING, normalizeBranding } from '@/lib/branding';

let tableEnsured = false;

async function ensureBrandingTable() {
  if (tableEnsured) return;
  await centralPrisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS business_branding (
      id INT NOT NULL AUTO_INCREMENT,
      branch_id INT NOT NULL DEFAULT 1,
      title VARCHAR(200) NOT NULL,
      title_short VARCHAR(120) NULL,
      subtitle VARCHAR(200) NULL,
      title_urdu VARCHAR(200) NULL,
      address TEXT NULL,
      address_urdu TEXT NULL,
      phone_1 VARCHAR(60) NULL,
      phone_2 VARCHAR(60) NULL,
      email VARCHAR(160) NULL,
      website VARCHAR(200) NULL,
      ntn_no VARCHAR(80) NULL,
      strn_no VARCHAR(80) NULL,
      logo_url LONGTEXT NULL,
      receipt_notes TEXT NULL,
      receipt_footer VARCHAR(255) NULL,
      other_info TEXT NULL,
      updated_by INT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY business_branding_branch_id_key (branch_id)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `);
  tableEnsured = true;
}

function resolveBranchId(request) {
  const headerVal = request.headers.get('x-branch-id');
  const parsed = parseInt(headerVal || '1', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function resolveUserId(request) {
  try {
    const raw = request.headers.get('x-user-json');
    if (!raw) return null;
    const u = JSON.parse(raw);
    const id = parseInt(u?.user_id ?? u?.id, 10);
    return Number.isFinite(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

async function fetchBranchBranding(branchId) {
  await ensureBrandingTable();
  const rows = await centralPrisma.$queryRawUnsafe(
    'SELECT * FROM business_branding WHERE branch_id = ? LIMIT 1',
    branchId
  );
  if (Array.isArray(rows) && rows.length > 0) {
    return normalizeBranding(rows[0]);
  }

  // Auto-seed default record on first read so DB is immediately populated
  await centralPrisma.$executeRawUnsafe(
    `INSERT IGNORE INTO business_branding (
      branch_id, title, title_short, subtitle, title_urdu,
      address, address_urdu, phone_1, phone_2,
      email, website, ntn_no, strn_no, logo_url,
      receipt_notes, receipt_footer, other_info
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    branchId,
    DEFAULT_BRANDING.title,
    DEFAULT_BRANDING.title_short,
    DEFAULT_BRANDING.subtitle,
    DEFAULT_BRANDING.title_urdu,
    DEFAULT_BRANDING.address,
    DEFAULT_BRANDING.address_urdu,
    DEFAULT_BRANDING.phone_1,
    DEFAULT_BRANDING.phone_2,
    DEFAULT_BRANDING.email,
    DEFAULT_BRANDING.website,
    DEFAULT_BRANDING.ntn_no,
    DEFAULT_BRANDING.strn_no,
    DEFAULT_BRANDING.logo_url,
    DEFAULT_BRANDING.receipt_notes,
    DEFAULT_BRANDING.receipt_footer,
    DEFAULT_BRANDING.other_info
  );

  const seeded = await centralPrisma.$queryRawUnsafe(
    'SELECT * FROM business_branding WHERE branch_id = ? LIMIT 1',
    branchId
  );
  return normalizeBranding(seeded?.[0] || DEFAULT_BRANDING);
}

export async function GET(request) {
  try {
    const branchId = resolveBranchId(request);
    const branding = await fetchBranchBranding(branchId);
    return NextResponse.json(branding);
  } catch (err) {
    console.error('GET /api/branding error:', err?.message || err);
    // Graceful fallback so login/UI still renders even if DB is temporarily offline
    return NextResponse.json(normalizeBranding(DEFAULT_BRANDING), { status: 200 });
  }
}

async function handleSave(request) {
  try {
    const branchId = resolveBranchId(request);
    const userId = resolveUserId(request);
    const body = await request.json();

    const title = String(body?.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'Business title is required.' }, { status: 400 });
    }

    const logoUrl = typeof body?.logo_url === 'string' ? body.logo_url.trim() : '';
    if (logoUrl.length > 4_000_000) {
      return NextResponse.json({ error: 'Logo file is too large. Please upload an image under 2 MB.' }, { status: 400 });
    }

    await ensureBrandingTable();

    const titleShort = String(body?.title_short || '').trim() || title;
    const subtitle = String(body?.subtitle || '').trim();
    const titleUrdu = String(body?.title_urdu || '').trim();
    const address = String(body?.address || '').trim();
    const addressUrdu = String(body?.address_urdu || '').trim();
    const phone1 = String(body?.phone_1 || '').trim();
    const phone2 = String(body?.phone_2 || '').trim();
    const email = String(body?.email || '').trim();
    const website = String(body?.website || '').trim();
    const ntnNo = String(body?.ntn_no || '').trim();
    const strnNo = String(body?.strn_no || '').trim();
    const receiptNotes = String(body?.receipt_notes || '').trim();
    const receiptFooter = String(body?.receipt_footer || '').trim();
    const otherInfo = String(body?.other_info || '').trim();

    await centralPrisma.$executeRawUnsafe(
      `INSERT INTO business_branding (
        branch_id, title, title_short, subtitle, title_urdu,
        address, address_urdu, phone_1, phone_2,
        email, website, ntn_no, strn_no, logo_url,
        receipt_notes, receipt_footer, other_info, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        title_short = VALUES(title_short),
        subtitle = VALUES(subtitle),
        title_urdu = VALUES(title_urdu),
        address = VALUES(address),
        address_urdu = VALUES(address_urdu),
        phone_1 = VALUES(phone_1),
        phone_2 = VALUES(phone_2),
        email = VALUES(email),
        website = VALUES(website),
        ntn_no = VALUES(ntn_no),
        strn_no = VALUES(strn_no),
        logo_url = VALUES(logo_url),
        receipt_notes = VALUES(receipt_notes),
        receipt_footer = VALUES(receipt_footer),
        other_info = VALUES(other_info),
        updated_by = VALUES(updated_by),
        updated_at = CURRENT_TIMESTAMP(3)`,
      branchId,
      title,
      titleShort,
      subtitle,
      titleUrdu,
      address,
      addressUrdu,
      phone1,
      phone2,
      email,
      website,
      ntnNo,
      strnNo,
      logoUrl,
      receiptNotes,
      receiptFooter,
      otherInfo,
      userId
    );

    // Keep Branch table name/address/phone aligned when present
    try {
      await centralPrisma.$executeRawUnsafe(
        'UPDATE branches SET branch_name = ?, address = ?, phone = ? WHERE branch_id = ?',
        title,
        address || null,
        [phone1, phone2].filter(Boolean).join(' / ') || null,
        branchId
      );
    } catch {
      // Non-fatal sync
    }

    const saved = await fetchBranchBranding(branchId);
    return NextResponse.json({
      message: 'Business branding saved successfully.',
      branding: saved,
    });
  } catch (err) {
    console.error('PUT /api/branding error:', err);
    const msg = String(err?.message || '');
    if (err?.code === 'P1001' || msg.includes("Can't reach database server")) {
      return NextResponse.json(
        { error: 'Cannot connect to MySQL database (localhost:3306). Please start MySQL / WampServer.' },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: err?.message || 'Failed to save business branding.' }, { status: 500 });
  }
}

export async function PUT(request) {
  return handleSave(request);
}

export async function POST(request) {
  return handleSave(request);
}
