import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { ensureDbReady } from './db';
import { Admin, Customer, StaffRole } from './types';

export const SESSION_COOKIE_NAME = 'djokja_admin_session';
export const CUSTOMER_COOKIE_NAME = 'djokja_customer_session';
const SESSION_SECRET = process.env.SESSION_SECRET || 'grand-hotel-de-djokja-secret-key-2027';

export interface SessionData {
  adminId: string;
  email: string;
  name: string;
  role: StaffRole;
  assigned_hotel_id: string | null;
  permissions: string[];
  expiresAt: number;
}

export interface CustomerSessionData {
  customerId: string;
  email: string;
  name: string;
  expiresAt: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function authenticateAdmin(email: string, password: string): Promise<Admin | null> {
  const db = await ensureDbReady();
  const result = await db.execute({
    sql: 'SELECT * FROM admins WHERE email = ? LIMIT 1',
    args: [email.toLowerCase().trim()],
  });

  if (result.rows.length === 0) return null;
  const row = result.rows[0] as any;
  if (Number(row.active ?? 1) === 0) return null;

  const adminRow: Admin = {
    id: row.id,
    email: row.email,
    password_hash: row.password_hash,
    name: row.name,
    role: (row.role || 'hotel_team') as StaffRole,
    assigned_hotel_id: row.assigned_hotel_id || null,
    permissions: row.permissions || 'hotel.read',
    active: Number(row.active ?? 1),
    created_at: row.created_at,
  };

  const isValid = await verifyPassword(password, adminRow.password_hash);
  if (!isValid) return null;

  return adminRow;
}

function signPayload(payloadObj: object): string {
  const payloadStr = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const hmac = crypto.createHmac('sha256', SESSION_SECRET).update(payloadStr).digest('base64url');
  return `${payloadStr}.${hmac}`;
}

function verifyPayload<T extends { expiresAt: number }>(token: string): T | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadStr, signature] = parts;

    const expectedSignature = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payloadStr)
      .digest('base64url');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSignature);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadStr, 'base64url').toString('utf8')) as T;
    if (Date.now() > payload.expiresAt) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function createSession(admin: Admin): string {
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
  const perms = (admin.permissions || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const payload: SessionData = {
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role || 'hotel_team',
    assigned_hotel_id: admin.assigned_hotel_id || null,
    permissions: perms,
    expiresAt: Date.now() + maxAge,
  };

  return signPayload(payload);
}

export function verifySessionToken(token: string): SessionData | null {
  const data = verifyPayload<SessionData>(token);
  if (!data) return null;
  return {
    ...data,
    role: data.role || 'hotel_team',
    assigned_hotel_id: data.assigned_hotel_id ?? null,
    permissions: Array.isArray(data.permissions) ? data.permissions : [],
  };
}

export function setSessionCookie(token: string) {
  try {
    const cookieStore = cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
  } catch {
    // ignore in read-only contexts
  }
}

export function clearSessionCookie() {
  try {
    const cookieStore = cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
  } catch {
    // ignore
  }
}

/**
 * Retrieves current authenticated staff session and validates against DB
 * so deactivated accounts or changed hotel assignments take effect immediately.
 */
export async function getSessionAdmin(): Promise<SessionData | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const decoded = verifySessionToken(token);
    if (!decoded) return null;

    const db = await ensureDbReady();
    const res = await db.execute({
      sql: 'SELECT id, email, name, role, assigned_hotel_id, permissions, active FROM admins WHERE id = ? LIMIT 1',
      args: [decoded.adminId],
    });
    if (res.rows.length === 0) return null;
    const row = res.rows[0] as any;
    if (Number(row.active ?? 1) === 0) return null;

    return {
      adminId: row.id,
      email: row.email,
      name: row.name,
      role: (row.role || 'hotel_team') as StaffRole,
      assigned_hotel_id: row.assigned_hotel_id || null,
      permissions: String(row.permissions || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      expiresAt: decoded.expiresAt,
    };
  } catch {
    return null;
  }
}

export function isSuperAdmin(staff: SessionData | null): boolean {
  return staff?.role === 'super_admin';
}

export function isPortfolioViewer(staff: SessionData | null): boolean {
  return staff?.role === 'super_admin' || staff?.role === 'hipro_management';
}

export function canApproveTransformation(staff: SessionData | null): boolean {
  return staff?.role === 'super_admin' || staff?.role === 'hipro_management';
}

export function canAccessHotel(staff: SessionData | null, hotelId: string): boolean {
  if (!staff) return false;
  if (staff.role === 'super_admin' || staff.role === 'hipro_management') return true;
  if (staff.role === 'hotel_gm' || staff.role === 'hotel_team') {
    return Boolean(staff.assigned_hotel_id && staff.assigned_hotel_id === hotelId);
  }
  return false;
}

export function canEditHotelStrategy(staff: SessionData | null, hotelId: string): boolean {
  if (!staff) return false;
  if (staff.role === 'super_admin') return true;
  if (staff.role === 'hotel_gm') {
    return Boolean(staff.assigned_hotel_id && staff.assigned_hotel_id === hotelId);
  }
  return false;
}

export function hasExperienceManagePermission(staff: SessionData | null): boolean {
  if (!staff) return false;
  if (staff.role === 'super_admin') return true;
  return staff.permissions.includes('experience.manage');
}

// --- PORTAL A CUSTOMER SESSION (Strictly separate from Staff) ---
export function createCustomerSession(customer: Pick<Customer, 'id' | 'email' | 'name'>): string {
  const maxAge = 30 * 24 * 60 * 60 * 1000;
  const payload: CustomerSessionData = {
    customerId: customer.id,
    email: customer.email,
    name: customer.name,
    expiresAt: Date.now() + maxAge,
  };
  return signPayload(payload);
}

export async function getSessionCustomer(): Promise<Customer | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
    if (!token) return null;
    const decoded = verifyPayload<CustomerSessionData>(token);
    if (!decoded) return null;

    const db = await ensureDbReady();
    const res = await db.execute({
      sql: 'SELECT * FROM customers WHERE id = ? LIMIT 1',
      args: [decoded.customerId],
    });
    if (res.rows.length === 0) return null;
    const row = res.rows[0] as any;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      phone: row.phone,
      circle_tier: row.circle_tier,
      circle_status: row.circle_status,
      consent_marketing: Number(row.consent_marketing ?? 1),
      created_at: row.created_at,
    };
  } catch {
    return null;
  }
}

export async function logAudit(params: {
  staff: SessionData;
  hotelId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details?: string;
}) {
  try {
    const db = await ensureDbReady();
    const id = 'aud_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    await db.execute({
      sql: `
        INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, hotel_id, action, entity_type, entity_id, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        params.staff.adminId,
        params.staff.email,
        params.staff.role,
        params.hotelId || null,
        params.action,
        params.entityType,
        params.entityId,
        params.details || null,
        new Date().toISOString(),
      ],
    });
  } catch (err) {
    console.error('[Audit] Failed to log audit:', err);
  }
}
