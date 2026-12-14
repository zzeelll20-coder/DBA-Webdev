import { UserAccount } from '../types';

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

export async function fetchDbUsers(): Promise<UserAccount[]> {
  const res = await fetch('/api/users');
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const rows: DbUserRow[] = await res.json();
  return rows.map((r) => ({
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
  }));
}

export async function registerDbUser(input: {
  name: string;
  email: string;
  password: string;
  accountType: 'Student' | 'Librarian' | 'Donor' | 'Admin';
  identifier: string;
}): Promise<void> {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `API error: ${res.status}`);
  }
}
