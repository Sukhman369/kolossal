import crypto from 'crypto';

export interface PayUInitiateParams {
  key: string;
  txnid: string;
  amount: string; // Formatted to 2 decimal places e.g. "5490.00"
  productinfo: string;
  firstname: string;
  email: string;
  phone: string;
  surl: string;
  furl: string;
  salt: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
}

export interface PayUCallbackPayload {
  status: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  phone?: string;
  hash: string;
  key: string;
  mihpayid?: string;
  bank_ref_num?: string;
  error?: string;
  error_Message?: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
  additionalCharges?: string;
}

/**
 * Returns PayU payment endpoint URL based on environment
 */
export function getPayUActionUrl(env?: string): string {
  const currentEnv = (env || process.env.PAYU_ENV || 'test').toLowerCase();
  return currentEnv === 'production' || currentEnv === 'live'
    ? 'https://secure.payu.in/_payment'
    : 'https://test.payu.in/_payment';
}

/**
 * Generate SHA-512 hash for PayU request
 * Formula: sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
 */
export function generatePayUHash(params: PayUInitiateParams): string {
  const {
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    salt,
    udf1 = '',
    udf2 = '',
    udf3 = '',
    udf4 = '',
    udf5 = '',
  } = params;

  // PayU requires exactly 5 empty pipes after udf5 before salt
  const hashSequence = [
    key,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    udf1,
    udf2,
    udf3,
    udf4,
    udf5,
    '', // udf6
    '', // udf7
    '', // udf8
    '', // udf9
    '', // udf10
    salt,
  ].join('|');

  return crypto.createHash('sha512').update(hashSequence).digest('hex');
}

/**
 * Verify response SHA-512 hash returned from PayU
 * Without additionalCharges:
 * sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 *
 * With additionalCharges:
 * sha512(additionalCharges|SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
 */
export function verifyPayUResponseHash(
  payload: PayUCallbackPayload,
  salt: string
): boolean {
  const {
    status,
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    key,
    hash,
    udf1 = '',
    udf2 = '',
    udf3 = '',
    udf4 = '',
    udf5 = '',
    additionalCharges,
  } = payload;

  const sequence = [
    salt,
    status,
    '', // udf10
    '', // udf9
    '', // udf8
    '', // udf7
    '', // udf6
    udf5,
    udf4,
    udf3,
    udf2,
    udf1,
    email,
    firstname,
    productinfo,
    amount,
    txnid,
    key,
  ].join('|');

  const finalSequence = additionalCharges
    ? `${additionalCharges}|${sequence}`
    : sequence;

  const calculatedHash = crypto
    .createHash('sha512')
    .update(finalSequence)
    .digest('hex');

  return calculatedHash.toLowerCase() === (hash || '').toLowerCase();
}

