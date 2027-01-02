import { Book, UserAccount } from '../types';

export interface DbUserRow {
  user_id: number;
  user_code: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserAccount['role'];
  member_category: UserAccount['memberCategory'] | null;
  organization: string | null;
  status: UserAccount['status'];
  handle: string;
}

export interface DbBookRow {
  book_id: number;
  barcode: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  shelf: string;
  total_copies: number;
  available_copies: number;
  is_new_donation: number | boolean;
  donation_ref: string | null;
}

let authToken = '';
export function setAuthToken(token: string) {
  authToken = token;
}
export function getAuthToken(): string {
  return authToken;
}

function authHeaders(): HeadersInit {
  return authToken
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` }
    : { 'Content-Type': 'application/json' };
}

export function mapDbUser(r: DbUserRow): UserAccount {
  return {
    id: `U-${r.user_id}`,
    name: r.full_name,
    email: r.email,
    phone: r.phone || '',
    role: r.role,
    status: r.status,
    memberCode: r.user_code || undefined,
    memberCategory: r.member_category || undefined,
    organization: r.organization || undefined,
    handle: r.handle,
  };
}

export function mapDbBook(r: DbBookRow): Book {
  return {
    id: String(r.book_id),
    barcode: r.barcode,
    title: r.title,
    author: r.author,
    isbn: r.isbn,
    category: r.category,
    shelf: r.shelf,
    totalCopies: r.total_copies,
    availableCopies: r.available_copies,
    isNewDonation: Boolean(r.is_new_donation),
    donationRef: r.donation_ref || undefined,
  };
}

export async function fetchDbUsers(): Promise<UserAccount[]> {
  const res = await fetch('/api/users');
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const rows: DbUserRow[] = await res.json();
  return rows.map(mapDbUser);
}

export async function loginDbUser(email: string, password: string): Promise<{ token: string; user: UserAccount }> {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Login failed (${res.status})`);
  setAuthToken(data.token);
  return { token: data.token, user: mapDbUser(data.user) };
}

export async function registerDbUser(input: {
  name: string;
  email: string;
  password: string;
  accountType: 'Student' | 'Donor';
  identifier: string;
}): Promise<{ token: string; user: UserAccount }> {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `API error: ${res.status}`);
  if (data.token) setAuthToken(data.token);
  return { token: data.token, user: mapDbUser(data.user) };
}

export async function fetchDbBooks(): Promise<Book[]> {
  const res = await fetch('/api/books');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to load books (${res.status})`);
  return (data as DbBookRow[]).map(mapDbBook);
}

export async function fetchDbBookById(id: string): Promise<Book> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to load book (${res.status})`);
  return mapDbBook(data as DbBookRow);
}

export async function createDbBook(input: {
  barcode: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  shelf: string;
  totalCopies: number;
  availableCopies?: number;
}): Promise<Book> {
  const res = await fetch('/api/books', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      barcode: input.barcode,
      title: input.title,
      author: input.author,
      isbn: input.isbn,
      category: input.category,
      shelf: input.shelf,
      total_copies: input.totalCopies,
      available_copies: input.availableCopies ?? input.totalCopies,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to create book (${res.status})`);
  return mapDbBook(data as DbBookRow);
}

export async function updateDbBook(
  id: string,
  input: Partial<{
    barcode: string;
    title: string;
    author: string;
    isbn: string;
    category: string;
    shelf: string;
    totalCopies: number;
    availableCopies: number;
  }>
): Promise<Book> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({
      barcode: input.barcode,
      title: input.title,
      author: input.author,
      isbn: input.isbn,
      category: input.category,
      shelf: input.shelf,
      total_copies: input.totalCopies,
      available_copies: input.availableCopies,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to update book (${res.status})`);
  return mapDbBook(data as DbBookRow);
}

export async function deleteDbBook(id: string): Promise<void> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Failed to delete book (${res.status})`);
}
