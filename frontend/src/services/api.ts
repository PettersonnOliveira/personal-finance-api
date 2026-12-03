import type {
  AuthResponse,
  Category,
  CategoryRequest,
  LoginRequest,
  RegisterRequest,
  Transaction,
  TransactionRequest,
  TransactionType,
  TransactionUpdateRequest,
} from '../types/finance';

declare global {
  interface Window {
    API_BASE_URL?: string;
  }
}

// URL pública do backend no Render — ajuste se o nome do serviço for diferente.
const RENDER_API_URL = 'https://personal-finance-api-k1xu.onrender.com';
const RENDER_HOST = 'personal-finance-api-k1xu.onrender.com';

function resolveApiBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
  if (envUrl) return envUrl;
  if (typeof window === 'undefined') return '';
  if (typeof window.API_BASE_URL === 'string') return window.API_BASE_URL;
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  const isRenderHost = host === RENDER_HOST;
  const isPagesDev = host.endsWith('.pages.dev');
  // Em produção (Cloudflare Pages ou qualquer domínio que não seja localhost
  // nem o próprio Render), aponta para o backend no Render.
  // Em desenvolvimento local, usa caminho relativo (mesma origem).
  return (isPagesDev || (!isLocal && !isRenderHost)) ? RENDER_API_URL : '';
}

export const API_BASE_URL = resolveApiBaseUrl();

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorized(cb: () => void) {
  onUnauthorizedCallback = cb;
}

const COLD_START_DELAY_MS = 2500;

let coldStartShowHandler: (() => void) | null = null;
let coldStartHideHandler: (() => void) | null = null;
let firstApiSettled = false;
let coldStartTimer: ReturnType<typeof setTimeout> | null = null;

export function setColdStartHandlers(show: (() => void) | null, hide: (() => void) | null) {
  coldStartShowHandler = show;
  coldStartHideHandler = hide;
}

function getToken(): string | null {
  return localStorage.getItem('finflow_token');
}

async function parseErrorMessage(res: Response): Promise<string> {
  const contentType = res.headers.get('content-type') ?? '';
  try {
    if (contentType.includes('application/json')) {
      const data = await res.json();
      if (typeof data === 'string') return data;
      if (data?.message) return data.message;
      if (data?.error) return data.error;
      // Spring validation errors map or field errors
      const values = Object.values(data ?? {});
      if (values.length > 0 && typeof values[0] === 'string') {
        return values.join(', ');
      }
    } else {
      const text = await res.text();
      if (text) return text;
    }
  } catch {
    // fallback below
  }
  if (res.status === 401) return 'Sessão expirada ou credenciais inválidas.';
  if (res.status === 403) return 'Você não tem permissão para realizar esta ação.';
  if (res.status === 404) return 'Recurso não encontrado.';
  return `Erro inesperado (${res.status}).`;
}

async function requestInternal<T>(path: string, options: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401 && auth && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
    const msg = await parseErrorMessage(res);
    throw new ApiError(msg, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

async function request<T>(path: string, options: RequestInit = {}, auth = true): Promise<T> {
  const isFirstApiCall = !firstApiSettled;
  if (isFirstApiCall) {
    coldStartTimer = setTimeout(() => coldStartShowHandler?.(), COLD_START_DELAY_MS);
  }
  try {
    return await requestInternal<T>(path, options, auth);
  } finally {
    if (isFirstApiCall) {
      firstApiSettled = true;
      if (coldStartTimer !== null) {
        clearTimeout(coldStartTimer);
        coldStartTimer = null;
      }
      coldStartHideHandler?.();
    }
  }
}

export const authApi = {
  login: (payload: LoginRequest) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, false),

  register: (payload: RegisterRequest) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, false),
};

export const categoryApi = {
  listAll: () => request<Category[]>('/categories'),
  create: (payload: CategoryRequest) =>
    request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  delete: (id: number) =>
    request<void>(`/categories/${id}`, {
      method: 'DELETE',
    }),
};

export const transactionApi = {
  listAll: () => request<Transaction[]>('/transactions'),
  findByType: (type: TransactionType) => request<Transaction[]>(`/transactions/type/${type}`),
  findByCategory: (categoryId: number) =>
    request<Transaction[]>(`/transactions/category/${categoryId}`),
  getBalance: () => request<number>('/transactions/balance'),
  create: (payload: TransactionRequest) =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: TransactionUpdateRequest) =>
    request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  delete: (id: number) =>
    request<void>(`/transactions/${id}`, {
      method: 'DELETE',
    }),
};
