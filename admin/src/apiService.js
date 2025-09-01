// admin/src/apiService.js
import axios from 'axios';

/** API 베이스 URL 해석 (우선순위: window → Vite → CRA → 폴백) */
function resolveApiBaseURL() {
  const candidates = [
    (typeof window !== 'undefined' && window.__API_URL__),
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL),
    (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_URL),
    'http://127.0.0.1:4000/api', // 폴백(IPv6 이슈 회피용 127.0.0.1 권장)
  ];
  return candidates.find(Boolean);
}

export const API_BASE_URL = resolveApiBaseURL();

export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' },
});

/* ----------------------------
 * 서버 ↔ 프론트 필드 매핑
 *  - 서버: basePrice / coverImage
 *  - 프론트(UI): price / imageUrl
 * ---------------------------- */
export const toUI = (p = {}) => ({
  _id: p._id,
  name: p.name,
  description: p.description || '',
  price: p.basePrice ?? p.price ?? 0,
  duration: p.duration || '',
  imageUrl: p.coverImage || p.imageUrl || '',
  excludes: Array.isArray(p.excludes) ? p.excludes : [],
  active: typeof p.active === 'boolean' ? p.active : true,
});

export const toAPI = (form = {}) => ({
  name: form.name,
  description: form.description ?? '',
  basePrice: Number(form.basePrice ?? form.price ?? 0),
  duration: form.duration ?? '',
  coverImage: form.coverImage ?? form.imageUrl ?? '',
  excludes: Array.isArray(form.excludes) ? form.excludes : [],
  active: !!form.active,
});

/* ----------------------------
 * API 함수 (개별 export + 레거시 default 객체 모두 제공)
 * ---------------------------- */

export async function health() {
  const { data } = await http.get('/health');
  return data;
}

export async function getProducts() {
  const { data } = await http.get('/products');
  return Array.isArray(data) ? data.map(toUI) : [];
}

export async function getProductById(id) {
  const { data } = await http.get(`/products/${id}`);
  return toUI(data);
}

export async function createProduct(form) {
  const { data } = await http.post('/products', toAPI(form));
  return toUI(data);
}

export async function updateProduct(id, form) {
  const { data } = await http.patch(`/products/${id}`, toAPI(form));
  return toUI(data);
}

export async function deleteProduct(id) {
  const { data } = await http.delete(`/products/${id}`);
  return data;
}

/* 레거시 스타일 default export (기존 코드 호환) */
const apiService = {
  health,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

export default apiService;
