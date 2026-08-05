import { deleteSessionValue, getSessionValue, setSessionValue } from './storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000/v1';

async function getHeaders() {
  const token = await getSessionValue('trust_market_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function requestOtp(phoneE164: string) {
  const res = await fetch(`${API_URL}/auth/otp-challenges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneE164, purpose: 'sign_in' }),
  });
  if (!res.ok) throw new Error('Failed to request OTP');
  return res.json();
}

export async function verifyOtp(challengeId: string, code: string) {
  const res = await fetch(`${API_URL}/auth/otp-verifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ challengeId, code }),
  });
  if (!res.ok) throw new Error('Failed to verify OTP');
  const result = await res.json();
  await setSessionValue('trust_market_token', result.data.accessToken);
  return result;
}


import * as Crypto from 'expo-crypto';

export async function createCheckout(items: { productId: string; quantity: number }[]) {
  const idempotencyKey = Crypto.randomUUID();
  const res = await fetch(`${API_URL}/orders/checkout`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({ items, idempotencyKey }),
  });
  if (!res.ok) throw new Error('Failed to create checkout');
  return res.json();
}

export async function logout() {
  await deleteSessionValue('trust_market_token');
}

export async function saveBusinessDraft(data: { tradingName: string; category: string; approximateArea: string; identityConsent: boolean; locationConsent: boolean }) {
  const res = await fetch(`${API_URL}/businesses/drafts`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to save business draft');
  return res.json();
}

export async function fetchOrders() {
  const res = await fetch(`${API_URL}/orders/me`, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}

export async function fetchProfile() {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}

export async function confirmDelivery(orderId: string) {
  const res = await fetch(`${API_URL}/orders/${orderId}/confirm-receipt`, {
    method: 'POST',
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to confirm delivery');
  return res.json();
}

export async function openDispute(orderId: string, reasonCode: string, description: string) {
  const res = await fetch(`${API_URL}/disputes`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({ orderId, reasonCode, description }),
  });
  if (!res.ok) throw new Error('Failed to open dispute');
  return res.json();
}

export async function fetchMyBusiness() {
  const res = await fetch(`${API_URL}/businesses/me`, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch business');
  return res.json();
}

export async function submitVerification(businessId: string) {
  const res = await fetch(`${API_URL}/businesses/verification-applications`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({ businessId }),
  });
  if (!res.ok) throw new Error('Failed to submit verification');
  return res.json();
}

export async function developmentApprove(applicationId: string) {
  const res = await fetch(`${API_URL}/businesses/verification-applications/${applicationId}/development-approve`, {
    method: 'POST',
    headers: { ...(await getHeaders()), 'x-tm-staff-role': 'verification_manager' },
  });
  if (!res.ok) throw new Error('Failed to approve verification');
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${API_URL}/catalog/categories`, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

export async function fetchProducts(q?: string, category?: string) {
  let url = `${API_URL}/catalog/products`;
  const params = new URLSearchParams();
  if (q) params.append('q', q);
  if (category) params.append('category', category);
  if (params.toString()) url += `?${params.toString()}`;
  
  const res = await fetch(url, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

export async function fetchMyProducts() {
  const res = await fetch(`${API_URL}/catalog/products/me`, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

export async function createProductDraft(businessId: string, title: string, description: string, categorySlug: string, priceMinor: number, stockQuantity: number) {
  const res = await fetch(`${API_URL}/catalog/products/drafts`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({ businessId, title, description, categorySlug, priceMinor, stockQuantity }),
  });
  if (!res.ok) throw new Error('Failed to create product draft');
  return res.json();
}

export async function createReview(productId: string, rating: number, comment?: string) {
  const res = await fetch(`${API_URL}/catalog/products/${productId}/reviews`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({ rating, comment }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to submit review');
  }
  return res.json();
}

export async function publishProduct(productId: string) {
  const res = await fetch(`${API_URL}/catalog/products/${productId}/publish`, {
    method: 'POST',
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to publish product');
  return res.json();
}

export async function fetchSellerBalance() {
  const res = await fetch(`${API_URL}/payments/seller/balance`, {
    headers: await getHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch seller balance');
  return res.json();
}

export async function processPayouts() {
  const res = await fetch(`${API_URL}/payments/development/process-payouts`, {
    method: 'POST',
    headers: { ...(await getHeaders()), 'x-tm-staff-role': 'finance_officer' },
  });
  if (!res.ok) throw new Error('Failed to process payouts');
  return res.json();
}
