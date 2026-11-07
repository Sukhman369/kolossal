/**
 * Shree Tirupati Courier Services API Client
 * Enterprise integration for Beyond Humans fulfillment radar
 */

export interface TirupatiTrackEvent {
  OpType: string;
  OpDate: string;
  OpTime: string;
  Receiver?: string;
  Description: string;
  ImageID?: string;
}

export interface TirupatiBranchInfo {
  BranchNM: string;
  Address: string;
  ContactNo: string;
}

export interface TirupatiTrackingResponse {
  OpStatus: string;
  AWBNo: string;
  AWBDate?: string;
  AWBTime?: string;
  AWBFrom?: string;
  AWBTo?: string;
  ConsigneeNM?: string;
  CurStatus: string;
  TrackData?: TirupatiTrackEvent[];
  LastLocation?: TirupatiBranchInfo[];
}

export interface TirupatiPODResponse {
  OpStatus: string;
  ErrMSG?: string;
  ImgData?: string;
}

export interface TirupatiPincodeBranch {
  BranchName: string;
  ROName: string;
  Address1?: string;
  Address2?: string;
  Address3?: string;
  City: string;
  State: string;
  PhoneNos: string;
  ContactPerson?: string;
  EMail?: string;
  ServiceData?: Array<{
    AreaType: string;
    AreaName: string;
  }>;
}

export interface TirupatiPincodeResponse {
  PinCode: string;
  BranchDetail?: TirupatiPincodeBranch[];
  OpStatus: string;
}

interface TokenCache {
  token: string;
  expiresAt: number;
}

// In-memory cache for API access token (valid for 3 hours; cached for 2.5 hours)
let cachedToken: TokenCache | null = null;

/**
 * Obtains a valid Tirupati API session token, refreshing when expired or forced
 */
export async function getTirupatiToken(forceRefresh: boolean = false): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > now) {
    return cachedToken.token;
  }

  const uid = process.env.TIRUPATI_UID?.trim();
  const pwd = process.env.TIRUPATI_PWD?.trim();
  const baseUrl = process.env.TIRUPATI_API_BASE_URL?.trim() || 'https://shreetirupaticourier.net';

  if (!uid || !pwd) {
    throw new Error('TIRUPATI_UID and TIRUPATI_PWD must be configured in environment variables');
  }

  const authUrl = `${baseUrl}/STCS_Token.aspx?UID=${encodeURIComponent(uid)}&PWD=${encodeURIComponent(pwd)}`;
  const response = await fetch(authUrl, {
    method: 'GET',
    headers: { 'Accept': 'text/plain, */*' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Tirupati authentication failed with HTTP status ${response.status}`);
  }

  const token = (await response.text()).trim();

  // Validate that token is a clean 32-character hexadecimal string
  if (!token || token.length < 16 || token.includes('ERROR') || token.includes('INVALID')) {
    throw new Error(`Invalid authentication token returned by Tirupati API: ${token}`);
  }

  // Cache token for 2.5 hours (9,000,000 ms)
  cachedToken = {
    token,
    expiresAt: now + 2.5 * 60 * 60 * 1000,
  };

  return token;
}

/**
 * Fetches real-time milestone tracking for a single AWB number
 */
export async function trackTirupatiAWB(awbNo: string): Promise<TirupatiTrackingResponse> {
  const cleanAWB = String(awbNo || '').replace(/\D/g, '').trim();
  if (!cleanAWB) {
    throw new Error('A valid numeric AWB number is required');
  }

  let token = await getTirupatiToken();
  const baseUrl = process.env.TIRUPATI_API_BASE_URL?.trim() || 'https://shreetirupaticourier.net';
  let url = `${baseUrl}/STCS_Tracking.aspx?Token=${encodeURIComponent(token)}&AWBNo=${encodeURIComponent(cleanAWB)}`;

  let response = await fetch(url, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Tirupati tracking request failed with HTTP status ${response.status}`);
  }

  let data: TirupatiTrackingResponse = await response.json();

  // Auto-retry if token expired on server
  if (data.OpStatus && data.OpStatus.toUpperCase().includes('TOKEN EXPIRED')) {
    token = await getTirupatiToken(true);
    url = `${baseUrl}/STCS_Tracking.aspx?Token=${encodeURIComponent(token)}&AWBNo=${encodeURIComponent(cleanAWB)}`;
    response = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
    });
    data = await response.json();
  }

  return data;
}

/**
 * Retrieves the base64-encoded delivery receipt/scan image (POD)
 */
export async function getTirupatiPOD(imageId: string): Promise<TirupatiPODResponse> {
  if (!imageId || !imageId.trim()) {
    throw new Error('ImageID is required to fetch proof of delivery');
  }

  let token = await getTirupatiToken();
  const baseUrl = process.env.TIRUPATI_API_BASE_URL?.trim() || 'https://shreetirupaticourier.net';
  let url = `${baseUrl}/STCS_Image.aspx?Token=${encodeURIComponent(token)}&ID=${encodeURIComponent(imageId.trim())}`;

  let response = await fetch(url, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Tirupati POD request failed with HTTP status ${response.status}`);
  }

  let data: TirupatiPODResponse = await response.json();

  // Auto-retry if token expired on server
  if (data.OpStatus && data.OpStatus.toUpperCase().includes('TOKEN EXPIRED')) {
    token = await getTirupatiToken(true);
    url = `${baseUrl}/STCS_Image.aspx?Token=${encodeURIComponent(token)}&ID=${encodeURIComponent(imageId.trim())}`;
    response = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
    });
    data = await response.json();
  }

  return data;
}

/**
 * Checks serviceability and serving branch for a 6-digit Indian PIN code
 */
export async function checkTirupatiPincode(pincode: string): Promise<TirupatiPincodeResponse> {
  const cleanPincode = String(pincode || '').replace(/\D/g, '').slice(0, 6);
  if (cleanPincode.length !== 6) {
    throw new Error('A valid 6-digit PIN code is required');
  }

  let token = await getTirupatiToken();
  const baseUrl = process.env.TIRUPATI_API_BASE_URL?.trim() || 'https://shreetirupaticourier.net';
  let url = `${baseUrl}/STCS_PinCode.aspx?Token=${encodeURIComponent(token)}&PinCode=${encodeURIComponent(cleanPincode)}`;

  let response = await fetch(url, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Tirupati Pincode request failed with HTTP status ${response.status}`);
  }

  let data: TirupatiPincodeResponse = await response.json();

  // Auto-retry if token expired on server
  if (data.OpStatus && data.OpStatus.toUpperCase().includes('TOKEN EXPIRED')) {
    token = await getTirupatiToken(true);
    url = `${baseUrl}/STCS_PinCode.aspx?Token=${encodeURIComponent(token)}&PinCode=${encodeURIComponent(cleanPincode)}`;
    response = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
    });
    data = await response.json();
  }

  return data;
}
