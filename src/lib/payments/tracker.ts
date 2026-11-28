import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';

export interface PaymentAttempt {
  txnid: string;
  cartId?: string;
  customer: {
    firstName: string;
    lastName?: string;
    email: string;
    phone: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
  amount: number; // in INR
  currency: string;
  items: Array<{
    title: string;
    quantity: number;
    size?: string;
    price?: number;
  }> | string;
  status: 'initiated' | 'success' | 'failed' | 'cancelled';
  error?: string;
  mihpayid?: string;
  bankRefNum?: string;
  gateway: 'razorpay' | 'payu';
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'payment-attempts.json');

export async function getPaymentAttempts(): Promise<PaymentAttempt[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function savePaymentAttempts(attempts: PaymentAttempt[]): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(attempts, null, 2), 'utf-8');
  } catch (err) {
    console.error('[PaymentTracker] Error saving payment attempts:', err);
  }
}

export async function recordPaymentInitiation(attempt: Omit<PaymentAttempt, 'createdAt' | 'updatedAt' | 'status'> & { status?: PaymentAttempt['status'] }): Promise<PaymentAttempt> {
  const attempts = await getPaymentAttempts();
  const now = new Date().toISOString();

  const newRecord: PaymentAttempt = {
    ...attempt,
    status: attempt.status || 'initiated',
    createdAt: now,
    updatedAt: now,
  };

  // Upsert by txnid
  const existingIdx = attempts.findIndex((a) => a.txnid === attempt.txnid);
  if (existingIdx >= 0) {
    attempts[existingIdx] = {
      ...attempts[existingIdx],
      ...newRecord,
      createdAt: attempts[existingIdx].createdAt,
    };
  } else {
    attempts.unshift(newRecord);
  }

  // Cap at 1000 records to prevent unbounded growth
  const capped = attempts.slice(0, 1000);
  await savePaymentAttempts(capped);
  return newRecord;
}

export async function updatePaymentStatus(
  txnid: string,
  update: {
    status: PaymentAttempt['status'];
    error?: string;
    mihpayid?: string;
    bankRefNum?: string;
  }
): Promise<PaymentAttempt | null> {
  const attempts = await getPaymentAttempts();
  const idx = attempts.findIndex((a) => a.txnid === txnid);
  const now = new Date().toISOString();

  if (idx >= 0) {
    attempts[idx] = {
      ...attempts[idx],
      status: update.status,
      error: update.error ?? attempts[idx].error,
      mihpayid: update.mihpayid ?? attempts[idx].mihpayid,
      bankRefNum: update.bankRefNum ?? attempts[idx].bankRefNum,
      updatedAt: now,
    };
    await savePaymentAttempts(attempts);
    return attempts[idx];
  }

  return null;
}
