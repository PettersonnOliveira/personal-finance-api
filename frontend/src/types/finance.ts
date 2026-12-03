export type TransactionType = 'INCOME' | 'EXPENSE';

export type Role = 'USER' | 'ADMIN';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse extends AuthUser {
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface Category {
  id: number;
  name: string;
  type: TransactionType;
}

export interface CategoryRequest {
  name: string;
  type: TransactionType;
}

export interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  date: string; // YYYY-MM-DD
  categoryName: string;
}

export interface TransactionRequest {
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  categoryId: number;
}

export interface TransactionUpdateRequest extends TransactionRequest {
  id: number;
}
