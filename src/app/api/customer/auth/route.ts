import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbReady } from '@/lib/db';
import { createCustomerSession, CUSTOMER_COOKIE_NAME, getSessionCustomer } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, name, phone } = await req.json();
    if (!email?.trim()) {
      return NextResponse.json({ error: 'Email wajib diisi.' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = await ensureDbReady();
    const res = await db.execute({
      sql: 'SELECT * FROM customers WHERE email = ? LIMIT 1',
      args: [normalizedEmail],
    });

    let customer: any;
    if (res.rows.length > 0) {
      customer = res.rows[0];
    } else {
      const id = 'cust_' + Date.now() + '_' + crypto.randomBytes(2).toString('hex');
      const nowIso = new Date().toISOString();
      await db.execute({
        sql: `
          INSERT INTO customers (id, email, name, phone, circle_tier, circle_status, consent_marketing, created_at)
          VALUES (?, ?, ?, ?, '1911 Circle Heritage (Demo)', 'active', 1, ?)
        `,
        args: [id, normalizedEmail, name?.trim() || normalizedEmail.split('@')[0], phone?.trim() || null, nowIso],
      });
      const created = await db.execute({ sql: 'SELECT * FROM customers WHERE id = ?', args: [id] });
      customer = created.rows[0];
    }

    const token = createCustomerSession({
      id: customer.id,
      email: customer.email,
      name: customer.name,
    });

    const response = NextResponse.json({ success: true, customer });
    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal masuk ke 1911 Circle.' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(CUSTOMER_COOKIE_NAME);
  return response;
}

export async function GET() {
  const customer = await getSessionCustomer();
  if (!customer) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, customer });
}
