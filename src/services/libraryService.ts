import {
  FINE_PER_DAY_PHP,
  LOAN_PERIOD_DAYS,
  MAX_ACTIVE_LOANS,
  MONTHLY_LOANS_DATA,
  REFERENCE_TODAY,
  SEED_AUDIT,
  SEED_BOOKS,
  SEED_DONATIONS,
  SEED_FINES,
  SEED_IMPORT_JOBS,
  SEED_LOANS,
  SEED_NOTIFICATIONS,
  SEED_RESERVATIONS,
  SEED_TRANSACTIONS,
  SEED_USERS,
  WEEKLY_LOANS_DATA,
} from '../data/seed';
import {
  AccountStatus,
  AuditChange,
  AuditEntry,
  Book,
  CirculationTx,
  Donation,
  DonationBookItem,
  Fine,
  ImportJob,
  ImportPreviewRow,
  Loan,
  MemberCategory,
  NotificationItem,
  Reservation,
  Role,
  UserAccount,
} from '../types';

export interface AppState {
  currentUserId: string | null;
  users: UserAccount[];
  books: Book[];
  loans: Loan[];
  reservations: Reservation[];
  fines: Fine[];
  donations: Donation[];
  notifications: NotificationItem[];
  auditLog: AuditEntry[];
  transactions: CirculationTx[];
  importJobs: ImportJob[];
}

export interface ServiceResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function diffDays(laterIso: string, earlierIso: string): number {
  const [y1, m1, d1] = laterIso.split('-').map(Number);
  const [y2, m2, d2] = earlierIso.split('-').map(Number);
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.round((a - b) / (1000 * 60 * 60 * 24));
}

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function nowTimeLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

let state: AppState = {
  currentUserId: null,
  users: clone(SEED_USERS),
  books: clone(SEED_BOOKS),
  loans: clone(SEED_LOANS),
  reservations: clone(SEED_RESERVATIONS),
  fines: clone(SEED_FINES),
  donations: clone(SEED_DONATIONS),
  notifications: clone(SEED_NOTIFICATIONS),
  auditLog: clone(SEED_AUDIT),
  transactions: clone(SEED_TRANSACTIONS),
  importJobs: clone(SEED_IMPORT_JOBS),
};

const REACT_STORAGE_KEY = 'liblib_react_state_v1';
try {
  const raw = localStorage.getItem(REACT_STORAGE_KEY);
  if (raw) {
    const saved = JSON.parse(raw) as Partial<AppState>;
    state = { ...state, ...saved };
  }
} catch {
  // ignore storage errors
}

const listeners = new Set<() => void>();
function emit() {
  try {
    const sanitizedUsers = state.users.map(({ password: _pw, ...rest }) => rest);
    localStorage.setItem(REACT_STORAGE_KEY, JSON.stringify({ ...state, users: sanitizedUsers }));
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => fn());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState(): AppState {
  return state;
}

export function hydrateUsersFromDb(users: UserAccount[]) {
  if (users.length === 0) return;
  state = { ...state, users };
  emit();
}

export function setCurrentUserFromApi(user: UserAccount) {
  const exists = state.users.some((u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase());
  const users = exists
    ? state.users.map((u) => (u.email.toLowerCase() === user.email.toLowerCase() ? { ...u, ...user } : u))
    : [...state.users, user];
  state = { ...state, users, currentUserId: user.id };
  emit();
}

function getActorHandle(): string {
  const user = state.users.find((u) => u.id === state.currentUserId);
  return user?.handle || 'system';
}

function appendAudit(params: {
  action: string;
  record: string;
  recordType?: AuditEntry['recordType'];
  recordId?: string;
  changes: AuditChange[];
  user?: string;
}): AuditEntry {
  const entry: AuditEntry = {
    id: `A-${100 + state.auditLog.length + 1}`,
    time: nowTimeLabel(),
    user: params.user || getActorHandle(),
    action: params.action,
    record: params.record,
    recordType: params.recordType,
    recordId: params.recordId,
    changes: params.changes,
  };
  state = {
    ...state,
    auditLog: [entry, ...state.auditLog],
  };
  return entry;
}

function appendNotification(message: string, targetRoute: string, roles?: Role[]) {
  const notif: NotificationItem = {
    id: `N-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    message,
    when: 'Just now',
    targetRoute,
    read: false,
    roles,
  };
  state = {
    ...state,
    notifications: [notif, ...state.notifications],
  };
}

// ---------- AUTH & SESSION ----------

export function getCurrentUser(): UserAccount | null {
  if (!state.currentUserId) return null;
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

export function loginAsRole(role: Role): UserAccount {
  const defaultMap: Record<Role, string> = {
    Member: 'U-1',
    Donor: 'U-7',
    Librarian: 'U-9',
    Admin: 'U-10',
  };
  const target =
    state.users.find((u) => u.id === defaultMap[role]) ||
    state.users.find((u) => u.role === role) ||
    state.users[0];
  state = { ...state, currentUserId: target.id };
  emit();
  return target;
}

const MAX_LOGIN_ATTEMPTS = 3;
const LOCKOUT_DURATION_MS = 60_000;
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

function getAttemptKey(email: string, category: string) {
  return `${category}:${email.trim().toLowerCase()}`;
}

function checkLockout(key: string): string | null {
  const entry = loginAttempts.get(key);
  if (!entry) return null;
  const now = Date.now();
  if (entry.lockedUntil > now) {
    const seconds = Math.ceil((entry.lockedUntil - now) / 1000);
    return `Too many failed login attempts. Please wait ${seconds}s before trying again.`;
  }
  if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
    loginAttempts.delete(key);
  }
  return null;
}

function recordFailedAttempt(key: string): string {
  const now = Date.now();
  const prev = loginAttempts.get(key);
  const count = (prev && prev.lockedUntil <= now ? prev.count : 0) + 1;
  if (count >= MAX_LOGIN_ATTEMPTS) {
    loginAttempts.set(key, { count, lockedUntil: now + LOCKOUT_DURATION_MS });
    return `Too many failed login attempts. Account locked for ${LOCKOUT_DURATION_MS / 1000}s.`;
  }
  loginAttempts.set(key, { count, lockedUntil: 0 });
  const remaining = MAX_LOGIN_ATTEMPTS - count;
  return `Invalid password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before temporary lockout.`;
}

export function loginWithCategory(
  email: string,
  password: string,
  category: 'Student' | 'Librarian' | 'Donor' | 'Admin'
): ServiceResult<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password.trim()) {
    return { ok: false, error: 'Please enter both email and password.' };
  }
  const attemptKey = getAttemptKey(cleanEmail, category);
  const lockoutError = checkLockout(attemptKey);
  if (lockoutError) {
    return { ok: false, error: lockoutError };
  }

  if (category === 'Admin') {
    const adminUser = state.users.find((u) => u.role === 'Admin');
    if (!adminUser) {
      return { ok: false, error: 'Admin account not found.' };
    }
    if (!adminUser.password || password !== adminUser.password) {
      const msg = recordFailedAttempt(attemptKey);
      return { ok: false, error: `Invalid Admin credentials. ${msg}` };
    }
    loginAttempts.delete(attemptKey);
    state = { ...state, currentUserId: adminUser.id };
    emit();
    return { ok: true, data: adminUser };
  }
  const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    return {
      ok: false,
      error: `Account "${email.trim()}" is not registered. Please register first.`,
    };
  }
  if (user.status === 'Suspended') {
    return { ok: false, error: 'This account is currently Suspended.' };
  }
  const matchesCategory =
    (category === 'Donor' && user.role === 'Donor') ||
    (category === 'Librarian' && user.role === 'Librarian') ||
    (category === 'Student' && user.role === 'Member');

  if (!matchesCategory) {
    return {
      ok: false,
      error: `This email is not registered as a ${category}. Please select the matching role or register.`,
    };
  }

  if (!user.password || password !== user.password) {
    return { ok: false, error: recordFailedAttempt(attemptKey) };
  }

  loginAttempts.delete(attemptKey);
  state = { ...state, currentUserId: user.id };
  emit();
  return { ok: true, data: user };
}

export function logout() {
  state = { ...state, currentUserId: null };
  emit();
}

export function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  accountType: 'Student' | 'Librarian' | 'Donor' | 'Admin';
  identifier: string;
}): ServiceResult<UserAccount> {
  if (!input.name.trim() || !input.email.trim() || !input.password.trim()) {
    return { ok: false, error: 'Please fill in full name, email, and password.' };
  }
  if (state.users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  if (input.accountType === 'Admin' && state.users.some((u) => u.role === 'Admin')) {
    return { ok: false, error: 'An Admin account already exists. Only one Admin is allowed.' };
  }
  const role: Role =
    input.accountType === 'Donor'
      ? 'Donor'
      : input.accountType === 'Librarian'
        ? 'Librarian'
        : input.accountType === 'Admin'
          ? 'Admin'
          : 'Member';
  const id = `U-${Date.now()}`;
  const newUser: UserAccount = {
    id,
    name: input.name.trim(),
    email: input.email.trim(),
    password: input.password,
    phone: '',
    role,
    status: 'Active',
    memberCode:
      role === 'Member' || role === 'Librarian'
        ? input.identifier.trim() || `${role === 'Librarian' ? 'L' : '2026'}-0${state.users.length + 10}`
        : undefined,
    memberCategory: role === 'Member' ? 'Student' : undefined,
    organization: role === 'Donor' ? input.identifier.trim() || 'Independent Donor' : undefined,
    handle: input.email.split('@')[0],
  };
  state = {
    ...state,
    users: [...state.users, newUser],
    currentUserId: newUser.id,
  };
  appendAudit({
    action: 'Create',
    record: `${role} ${newUser.name}`,
    recordType: role === 'Member' ? 'member' : 'user',
    recordId: newUser.id,
    user: newUser.handle,
    changes: [
      { field: 'Role', before: '—', after: role },
      { field: 'Email', before: '—', after: newUser.email },
    ],
  });
  emit();
  return { ok: true, data: newUser };
}

export function requestPasswordReset(email: string): ServiceResult<string> {
  if (!email.trim() || !email.includes('@')) {
    return { ok: false, error: 'Enter a valid school or personal email address.' };
  }
  return { ok: true, data: `Reset instructions sent to ${email.trim()}.` };
}

export function updateProfile(input: { name: string; email: string; phone: string }): ServiceResult<UserAccount> {
  const user = getCurrentUser();
  if (!user) return { ok: false, error: 'Not signed in.' };
  if (!input.name.trim() || !input.email.trim()) {
    return { ok: false, error: 'Name and email are required.' };
  }
  const updated: UserAccount = {
    ...user,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
  };
  state = {
    ...state,
    users: state.users.map((u) => (u.id === user.id ? updated : u)),
  };
  appendAudit({
    action: 'Update',
    record: `Profile ${updated.handle}`,
    recordType: 'user',
    recordId: updated.id,
    changes: [
      { field: 'Name', before: user.name, after: updated.name },
      { field: 'Phone', before: user.phone || '—', after: updated.phone || '—' },
    ],
  });
  emit();
  return { ok: true, data: updated };
}

export function changePassword(input: {
  current: string;
  next: string;
  confirm: string;
}): ServiceResult<string> {
  if (!input.current || !input.next || !input.confirm) {
    return { ok: false, error: 'All password fields are required.' };
  }
  if (input.next.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  if (input.next !== input.confirm) {
    return { ok: false, error: 'New password and confirmation do not match.' };
  }
  const user = getCurrentUser();
  if (user) {
    appendAudit({
      action: 'Update',
      record: `Password ${user.handle}`,
      recordType: 'user',
      recordId: user.id,
      changes: [{ field: 'Password', before: '••••••••', after: 'Updated' }],
    });
    emit();
  }
  return { ok: true, data: 'Password updated successfully.' };
}

// ---------- NOTIFICATIONS & RBAC LOGGING ----------

export function getNotificationsForCurrentRole(): NotificationItem[] {
  const user = getCurrentUser();
  if (!user) return [];
  return state.notifications.filter((n) => !n.roles || n.roles.includes(user.role));
}

export function markNotificationRead(id: string) {
  state = {
    ...state,
    notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
  };
  emit();
}

export function markAllNotificationsRead() {
  const user = getCurrentUser();
  state = {
    ...state,
    notifications: state.notifications.map((n) =>
      !n.roles || !user || n.roles.includes(user.role) ? { ...n, read: true } : n
    ),
  };
  emit();
}

export function logAccessDenied(attemptedPath: string, currentRole: Role): AuditEntry {
  const entry = appendAudit({
    action: 'Access denied',
    record: attemptedPath,
    recordType: 'security',
    changes: [
      { field: 'Role', before: currentRole, after: 'Blocked (403)' },
      { field: 'Path', before: '—', after: attemptedPath },
    ],
  });
  emit();
  return entry;
}

// ---------- CATALOG & BOOKS ----------

export function getBookCategories(): string[] {
  return Array.from(new Set(state.books.map((b) => b.category))).sort();
}

export function getBookById(id: string): Book | undefined {
  return state.books.find((b) => b.id === id);
}

export function saveBook(input: {
  id?: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  shelf: string;
}): ServiceResult<Book> {
  if (!input.title.trim() || !input.author.trim() || !input.isbn.trim() || !input.shelf.trim()) {
    return { ok: false, error: 'Title, author, ISBN, and shelf location are required.' };
  }
  if (input.totalCopies < 1) {
    return { ok: false, error: 'Total copies must be at least 1.' };
  }

  if (input.id) {
    const existing = state.books.find((b) => b.id === input.id);
    if (!existing) return { ok: false, error: 'Book not found.' };
    const loanedCount = existing.totalCopies - existing.availableCopies;
    if (input.totalCopies < loanedCount) {
      return {
        ok: false,
        error: `Total copies cannot be less than active loans (${loanedCount}).`,
      };
    }
    const updated: Book = {
      ...existing,
      title: input.title.trim(),
      author: input.author.trim(),
      isbn: input.isbn.trim(),
      category: input.category,
      shelf: input.shelf.trim(),
      totalCopies: input.totalCopies,
      availableCopies: input.totalCopies - loanedCount,
    };
    state = {
      ...state,
      books: state.books.map((b) => (b.id === existing.id ? updated : b)),
    };
    const changes: AuditChange[] = [];
    if (existing.totalCopies !== updated.totalCopies) {
      changes.push({
        field: 'Total copies',
        before: String(existing.totalCopies),
        after: String(updated.totalCopies),
      });
    }
    if (existing.title !== updated.title) {
      changes.push({ field: 'Title', before: existing.title, after: updated.title });
    }
    if (existing.shelf !== updated.shelf) {
      changes.push({ field: 'Shelf', before: existing.shelf, after: updated.shelf });
    }
    if (changes.length === 0) {
      changes.push({ field: 'Record', before: existing.title, after: 'Saved' });
    }
    appendAudit({
      action: 'Update',
      record: `Book #${existing.id.replace('B-', '')}`,
      recordType: 'book',
      recordId: existing.id,
      changes,
    });
    emit();
    return { ok: true, data: updated };
  }

  const num = 222 + state.books.length;
  const newBook: Book = {
    id: `B-${num}`,
    barcode: `LIB-0${num}`,
    title: input.title.trim(),
    author: input.author.trim(),
    isbn: input.isbn.trim(),
    category: input.category,
    shelf: input.shelf.trim(),
    totalCopies: input.totalCopies,
    availableCopies: input.totalCopies,
  };
  state = {
    ...state,
    books: [newBook, ...state.books],
  };
  appendAudit({
    action: 'Create',
    record: `Book #${num}`,
    recordType: 'book',
    recordId: newBook.id,
    changes: [
      { field: 'Title', before: '—', after: newBook.title },
      { field: 'Total copies', before: '0', after: String(newBook.totalCopies) },
    ],
  });
  emit();
  return { ok: true, data: newBook };
}

export function deleteBook(bookId: string): ServiceResult<void> {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return { ok: false, error: 'Book not found.' };
  const activeLoans = state.loans.filter((l) => l.bookId === bookId && l.status !== 'Returned');
  if (activeLoans.length > 0) {
    return {
      ok: false,
      error: `Cannot delete "${book.title}": ${activeLoans.length} active loan(s) must be returned first.`,
    };
  }
  state = {
    ...state,
    books: state.books.filter((b) => b.id !== bookId),
    reservations: state.reservations.filter((r) => r.bookId !== bookId),
  };
  appendAudit({
    action: 'Delete',
    record: `Book #${book.id.replace('B-', '')}`,
    recordType: 'book',
    changes: [{ field: 'Title', before: book.title, after: 'Deleted' }],
  });
  emit();
  return { ok: true };
}

// ---------- MEMBERS & USERS ----------

export function getMembers(): UserAccount[] {
  return state.users.filter((u) => u.role === 'Member');
}

export function getMemberById(id: string): UserAccount | undefined {
  return state.users.find((u) => u.id === id);
}

export function getActiveLoansForMember(memberId: string): Loan[] {
  return state.loans.filter((l) => l.memberId === memberId && l.status !== 'Returned');
}

export function getUnpaidFinesForMember(memberId: string): Fine[] {
  return state.fines.filter((f) => f.memberId === memberId && (f.status === 'Unpaid' || f.status === 'Disputed'));
}

export function saveMember(input: {
  id?: string;
  name: string;
  email: string;
  memberCode: string;
  memberCategory: MemberCategory;
  status: AccountStatus;
}): ServiceResult<UserAccount> {
  if (!input.name.trim() || !input.email.trim() || !input.memberCode.trim()) {
    return { ok: false, error: 'Name, email, and ID number are required.' };
  }
  if (input.id) {
    const existing = state.users.find((u) => u.id === input.id);
    if (!existing) return { ok: false, error: 'Member not found.' };
    const updated: UserAccount = {
      ...existing,
      name: input.name.trim(),
      email: input.email.trim(),
      memberCode: input.memberCode.trim(),
      memberCategory: input.memberCategory,
      status: input.status,
    };
    state = {
      ...state,
      users: state.users.map((u) => (u.id === existing.id ? updated : u)),
    };
    appendAudit({
      action: 'Update',
      record: `Member ${updated.memberCode}`,
      recordType: 'member',
      recordId: updated.id,
      changes: [
        { field: 'Name', before: existing.name, after: updated.name },
        { field: 'Status', before: existing.status, after: updated.status },
      ],
    });
    emit();
    return { ok: true, data: updated };
  }

  const newUser: UserAccount = {
    id: `U-${state.users.length + 1}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: '',
    role: 'Member',
    status: input.status,
    memberCode: input.memberCode.trim(),
    memberCategory: input.memberCategory,
    handle: input.email.split('@')[0],
  };
  state = { ...state, users: [...state.users, newUser] };
  appendAudit({
    action: 'Create',
    record: `Member ${newUser.memberCode}`,
    recordType: 'member',
    recordId: newUser.id,
    changes: [
      { field: 'Name', before: '—', after: newUser.name },
      { field: 'Type', before: '—', after: input.memberCategory },
    ],
  });
  emit();
  return { ok: true, data: newUser };
}

export function toggleMemberSuspend(memberId: string): ServiceResult<UserAccount> {
  const member = state.users.find((u) => u.id === memberId);
  if (!member) return { ok: false, error: 'Member not found.' };
  const nextStatus: AccountStatus = member.status === 'Active' ? 'Suspended' : 'Active';
  const updated = { ...member, status: nextStatus };
  state = {
    ...state,
    users: state.users.map((u) => (u.id === memberId ? updated : u)),
  };
  appendAudit({
    action: 'Update',
    record: `Member ${member.memberCode || member.name}`,
    recordType: 'member',
    recordId: member.id,
    changes: [{ field: 'Status', before: member.status, after: nextStatus }],
  });
  emit();
  return { ok: true, data: updated };
}

export function saveUserAccount(input: {
  id?: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
}): ServiceResult<UserAccount> {
  if (!input.name.trim() || !input.email.trim()) {
    return { ok: false, error: 'Full name and email are required.' };
  }
  if (input.id) {
    const existing = state.users.find((u) => u.id === input.id);
    if (!existing) return { ok: false, error: 'User not found.' };
    const updated: UserAccount = {
      ...existing,
      name: input.name.trim(),
      email: input.email.trim(),
      role: input.role,
      status: input.status,
      memberCode:
        input.role === 'Member' && !existing.memberCode
          ? `2026-0${state.users.length + 20}`
          : existing.memberCode,
      memberCategory:
        input.role === 'Member' && !existing.memberCategory ? 'Student' : existing.memberCategory,
    };
    state = {
      ...state,
      users: state.users.map((u) => (u.id === existing.id ? updated : u)),
    };
    const changes: AuditChange[] = [];
    if (existing.role !== updated.role) {
      changes.push({ field: 'Role', before: existing.role, after: updated.role });
    }
    if (existing.status !== updated.status) {
      changes.push({ field: 'Status', before: existing.status, after: updated.status });
    }
    if (changes.length === 0) {
      changes.push({ field: 'Name', before: existing.name, after: updated.name });
    }
    appendAudit({
      action: existing.role !== updated.role ? 'Role change' : 'Update',
      record: updated.handle,
      recordType: 'user',
      recordId: updated.id,
      changes,
    });
    emit();
    return { ok: true, data: updated };
  }

  const newUser: UserAccount = {
    id: `U-${state.users.length + 1}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: '',
    role: input.role,
    status: input.status,
    memberCode: input.role === 'Member' ? `2026-0${state.users.length + 20}` : undefined,
    memberCategory: input.role === 'Member' ? 'Student' : undefined,
    handle: input.email.split('@')[0],
  };
  state = { ...state, users: [...state.users, newUser] };
  appendAudit({
    action: 'Create',
    record: newUser.handle,
    recordType: 'user',
    recordId: newUser.id,
    changes: [
      { field: 'Role', before: '—', after: newUser.role },
      { field: 'Status', before: '—', after: newUser.status },
    ],
  });
  emit();
  return { ok: true, data: newUser };
}

export function resetUserPassword(userId: string): ServiceResult<string> {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return { ok: false, error: 'User not found.' };
  appendAudit({
    action: 'Update',
    record: user.handle,
    recordType: 'user',
    recordId: user.id,
    changes: [{ field: 'Password reset', before: 'Active', after: 'Link sent' }],
  });
  emit();
  return { ok: true, data: `Temporary password reset link sent to ${user.email}.` };
}

// ---------- BORROW, RETURN, RENEW, RESERVE ----------

export interface BorrowSuccessData {
  loan: Loan;
  book: Book;
  member: UserAccount;
  copiesBefore: number;
  copiesAfter: number;
  auditEntry: AuditEntry;
}

export function findMemberByQuery(query: string): UserAccount | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return state.users.find(
    (u) =>
      u.role === 'Member' &&
      (u.memberCode?.toLowerCase() === q ||
        u.id.toLowerCase() === q ||
        u.email.toLowerCase() === q ||
        u.name.toLowerCase().includes(q))
  );
}

export function findBookByQuery(query: string): Book | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return state.books.find(
    (b) =>
      b.barcode.toLowerCase() === q ||
      b.isbn.toLowerCase() === q ||
      b.id.toLowerCase() === q ||
      b.title.toLowerCase().includes(q)
  );
}

export function borrowBook(input: {
  memberQuery: string;
  bookQuery: string;
  simulateLastCopyLock?: boolean;
}): ServiceResult<BorrowSuccessData> {
  const member = findMemberByQuery(input.memberQuery);
  if (!member) {
    return { ok: false, error: `Member "${input.memberQuery || '—'}" not found. Enter a valid Member ID (e.g. 2021-0044).` };
  }
  const book = findBookByQuery(input.bookQuery);
  if (!book) {
    return { ok: false, error: `Book "${input.bookQuery || '—'}" not found. Enter a valid ISBN, barcode, or title.` };
  }

  // Rule checks
  if (member.status === 'Suspended') {
    return {
      ok: false,
      error: `Member suspended: ${member.name} (${member.memberCode}) cannot borrow while account status is Suspended.`,
    };
  }
  const activeLoans = getActiveLoansForMember(member.id);
  if (activeLoans.length >= MAX_ACTIVE_LOANS) {
    return {
      ok: false,
      error: `Limit reached: ${member.name} already has ${activeLoans.length} of ${MAX_ACTIVE_LOANS} active loans.`,
    };
  }
  const unpaidFines = getUnpaidFinesForMember(member.id);
  if (unpaidFines.length > 0) {
    const unpaidTotal = unpaidFines.reduce((sum, f) => sum + f.amount, 0);
    return {
      ok: false,
      error: `Blocking fines: ${member.name} has PHP ${unpaidTotal} in unpaid fines. Settle fines before borrowing.`,
    };
  }
  if (book.availableCopies <= 0) {
    return {
      ok: false,
      error: `No copies available: "${book.title}" has 0 of ${book.totalCopies} copies on shelf. Member can place a reservation.`,
    };
  }
  if (input.simulateLastCopyLock) {
    return {
      ok: false,
      error: `Last copy just taken: the final available copy of "${book.title}" is locked by a concurrent checkout.`,
    };
  }
  if (activeLoans.some((l) => l.bookId === book.id)) {
    return {
      ok: false,
      error: `${member.name} already has an active loan for "${book.title}".`,
    };
  }

  const copiesBefore = book.availableCopies;
  const copiesAfter = copiesBefore - 1;
  const updatedBook: Book = { ...book, availableCopies: copiesAfter };
  const dueDate = addDays(REFERENCE_TODAY, LOAN_PERIOD_DAYS);
  const newLoan: Loan = {
    id: `L-${1008 + state.loans.length}`,
    bookId: book.id,
    memberId: member.id,
    borrowedDate: REFERENCE_TODAY,
    dueDate,
    status: 'Active',
    renewedCount: 0,
  };

  // Fulfill any matching reservation for this member + book and re-index queue
  let nextReservations = state.reservations.filter(
    (r) => !(r.bookId === book.id && r.memberId === member.id)
  );
  let pos = 1;
  nextReservations = nextReservations.map((r) =>
    r.bookId === book.id ? { ...r, queuePosition: pos++ } : r
  );

  const tx: CirculationTx = {
    id: `TX-${Date.now()}`,
    time: nowTimeLabel(),
    memberName: member.name,
    bookTitle: book.title,
    type: 'Borrow',
  };

  state = {
    ...state,
    books: state.books.map((b) => (b.id === book.id ? updatedBook : b)),
    loans: [newLoan, ...state.loans],
    reservations: nextReservations,
    transactions: [tx, ...state.transactions],
  };

  const auditEntry = appendAudit({
    action: 'Borrow',
    record: `Book #${book.id.replace('B-', '')}`,
    recordType: 'book',
    recordId: book.id,
    changes: [
      { field: 'Borrower', before: '—', after: `${member.name} (${member.memberCode})` },
      { field: 'Available copies', before: `${copiesBefore} / ${book.totalCopies}`, after: `${copiesAfter} / ${book.totalCopies}` },
    ],
  });
  emit();

  return {
    ok: true,
    data: {
      loan: newLoan,
      book: updatedBook,
      member,
      copiesBefore,
      copiesAfter,
      auditEntry,
    },
  };
}

export interface ReturnSuccessData {
  loan: Loan;
  book: Book;
  member: UserAccount;
  copiesBefore: number;
  copiesAfter: number;
  fineAdded?: Fine;
  promotedReservation?: Reservation;
  auditEntry: AuditEntry;
}

export function returnBook(input: {
  loanId?: string;
  bookQuery?: string;
  simulateOverdueDays?: number;
}): ServiceResult<ReturnSuccessData> {
  let loan: Loan | undefined;
  if (input.loanId) {
    loan = state.loans.find((l) => l.id === input.loanId && l.status !== 'Returned');
  } else if (input.bookQuery) {
    const book = findBookByQuery(input.bookQuery);
    if (book) {
      loan = state.loans.find((l) => l.bookId === book.id && l.status !== 'Returned');
    }
  }

  if (!loan) {
    return { ok: false, error: 'No active loan matched that book barcode, ISBN, or loan ID.' };
  }

  const book = state.books.find((b) => b.id === loan!.bookId);
  const member = state.users.find((u) => u.id === loan!.memberId);
  if (!book || !member) {
    return { ok: false, error: 'Loan references missing book or member.' };
  }

  const copiesBefore = book.availableCopies;
  const copiesAfter = Math.min(book.totalCopies, copiesBefore + 1);
  const updatedBook: Book = { ...book, availableCopies: copiesAfter };
  const updatedLoan: Loan = {
    ...loan,
    status: 'Returned',
    returnedDate: REFERENCE_TODAY,
  };

  const calculatedLate = Math.max(0, diffDays(REFERENCE_TODAY, loan.dueDate));
  const daysLate = input.simulateOverdueDays ? Math.max(calculatedLate, input.simulateOverdueDays) : calculatedLate;

  let fineAdded: Fine | undefined;
  let nextFines = [...state.fines];
  if (daysLate > 0) {
    const existingFine = nextFines.find((f) => f.loanId === loan!.id);
    const amount = daysLate * FINE_PER_DAY_PHP;
    if (!existingFine) {
      fineAdded = {
        id: `FN-${Date.now()}`,
        ref: `F-${2045 + nextFines.length}`,
        loanId: loan.id,
        memberId: member.id,
        bookId: book.id,
        daysLate,
        amount,
        status: 'Unpaid',
        createdAt: REFERENCE_TODAY,
      };
      nextFines = [fineAdded, ...nextFines];
      appendNotification(`Fine of PHP ${amount} added for overdue return (${book.title})`, '/member/fines', ['Member', 'Librarian', 'Admin']);
    }
  }

  // Promote first Waiting reservation if any
  let promotedReservation: Reservation | undefined;
  const waitingForBook = state.reservations
    .filter((r) => r.bookId === book.id && r.status === 'Waiting')
    .sort((a, b) => a.queuePosition - b.queuePosition);

  let nextReservations = [...state.reservations];
  if (waitingForBook.length > 0) {
    const first = waitingForBook[0];
    promotedReservation = { ...first, status: 'Ready for pickup' };
    nextReservations = nextReservations.map((r) => (r.id === first.id ? promotedReservation! : r));
    appendNotification(
      `Reserved copy ready for pickup: ${book.title} (held for 2 days)`,
      '/member/reservations',
      ['Member', 'Librarian', 'Admin']
    );
  }

  const tx: CirculationTx = {
    id: `TX-${Date.now()}`,
    time: nowTimeLabel(),
    memberName: member.name,
    bookTitle: book.title,
    type: 'Return',
  };

  state = {
    ...state,
    books: state.books.map((b) => (b.id === book.id ? updatedBook : b)),
    loans: state.loans.map((l) => (l.id === loan!.id ? updatedLoan : l)),
    fines: nextFines,
    reservations: nextReservations,
    transactions: [tx, ...state.transactions],
  };

  const auditEntry = appendAudit({
    action: 'Return',
    record: `Book #${book.id.replace('B-', '')}`,
    recordType: 'book',
    recordId: book.id,
    changes: [
      { field: 'Returned by', before: member.name, after: daysLate > 0 ? `Overdue (${daysLate}d)` : 'On time' },
      { field: 'Available copies', before: `${copiesBefore} / ${book.totalCopies}`, after: `${copiesAfter} / ${book.totalCopies}` },
    ],
  });
  emit();

  return {
    ok: true,
    data: {
      loan: updatedLoan,
      book: updatedBook,
      member,
      copiesBefore,
      copiesAfter,
      fineAdded,
      promotedReservation,
      auditEntry,
    },
  };
}

export function renewLoan(loanId: string): ServiceResult<Loan> {
  const loan = state.loans.find((l) => l.id === loanId);
  if (!loan || loan.status === 'Returned') return { ok: false, error: 'Active loan not found.' };
  if (loan.status === 'Overdue') {
    return { ok: false, error: 'Overdue loans cannot be renewed. Please return the book and settle any fine.' };
  }
  const member = state.users.find((u) => u.id === loan.memberId);
  if (member && member.status === 'Suspended') {
    return { ok: false, error: 'Suspended accounts cannot renew loans.' };
  }
  const prevDue = loan.dueDate;
  const nextDue = addDays(loan.dueDate, LOAN_PERIOD_DAYS);
  const updated: Loan = {
    ...loan,
    dueDate: nextDue,
    status: 'Active',
    renewedCount: loan.renewedCount + 1,
  };
  state = {
    ...state,
    loans: state.loans.map((l) => (l.id === loanId ? updated : l)),
  };
  const book = state.books.find((b) => b.id === loan.bookId);
  appendAudit({
    action: 'Update',
    record: `Loan ${loan.id} (${book?.title || loan.bookId})`,
    recordType: 'book',
    recordId: loan.bookId,
    changes: [{ field: 'Due date', before: formatShortDate(prevDue), after: formatShortDate(nextDue) }],
  });
  emit();
  return { ok: true, data: updated };
}

export function reserveBook(memberId: string, bookId: string): ServiceResult<Reservation> {
  const member = state.users.find((u) => u.id === memberId);
  const book = state.books.find((b) => b.id === bookId);
  if (!member || !book) return { ok: false, error: 'Member or book not found.' };
  if (member.status === 'Suspended') {
    return { ok: false, error: 'Suspended members cannot place new reservations.' };
  }
  if (state.reservations.some((r) => r.memberId === memberId && r.bookId === bookId)) {
    return { ok: false, error: 'You already have an active reservation for this title.' };
  }
  const existingForBook = state.reservations.filter((r) => r.bookId === bookId);
  const readyImmediately = book.availableCopies > 0 && existingForBook.length === 0;
  const reservation: Reservation = {
    id: `R-${304 + state.reservations.length}`,
    bookId,
    memberId,
    createdAt: REFERENCE_TODAY,
    status: readyImmediately ? 'Ready for pickup' : 'Waiting',
    queuePosition: existingForBook.length + 1,
  };
  state = {
    ...state,
    reservations: [...state.reservations, reservation],
  };
  appendAudit({
    action: 'Create',
    record: `Reservation ${reservation.id} (${book.title})`,
    recordType: 'book',
    recordId: book.id,
    changes: [{ field: 'Queue position', before: '—', after: `${reservation.queuePosition} (${reservation.status})` }],
  });
  emit();
  return { ok: true, data: reservation };
}

export function cancelReservation(reservationId: string): ServiceResult<void> {
  const target = state.reservations.find((r) => r.id === reservationId);
  if (!target) return { ok: false, error: 'Reservation not found.' };
  let remaining = state.reservations.filter((r) => r.id !== reservationId);
  let pos = 1;
  remaining = remaining.map((r) =>
    r.bookId === target.bookId ? { ...r, queuePosition: pos++ } : r
  );
  state = { ...state, reservations: remaining };
  appendAudit({
    action: 'Delete',
    record: `Reservation ${target.id}`,
    recordType: 'book',
    recordId: target.bookId,
    changes: [{ field: 'Status', before: target.status, after: 'Cancelled' }],
  });
  emit();
  return { ok: true };
}

// ---------- FINES & OVERDUE ----------

export function disputeFine(fineId: string, reason: string): ServiceResult<Fine> {
  if (!reason.trim()) return { ok: false, error: 'Please explain why you are disputing this fine.' };
  const fine = state.fines.find((f) => f.id === fineId);
  if (!fine) return { ok: false, error: 'Fine not found.' };
  const updated: Fine = { ...fine, status: 'Disputed', disputeReason: reason.trim() };
  state = {
    ...state,
    fines: state.fines.map((f) => (f.id === fineId ? updated : f)),
  };
  appendNotification(`Fine dispute submitted for ${fine.ref}: "${reason.trim()}"`, '/librarian/overdue', ['Librarian', 'Admin']);
  appendAudit({
    action: 'Update',
    record: `Fine ${fine.ref}`,
    recordType: 'fine',
    changes: [
      { field: 'Status', before: fine.status, after: 'Disputed' },
      { field: 'Reason', before: '—', after: reason.trim() },
    ],
  });
  emit();
  return { ok: true, data: updated };
}

export function markFinePaid(fineId: string): ServiceResult<Fine> {
  const fine = state.fines.find((f) => f.id === fineId);
  if (!fine) return { ok: false, error: 'Fine not found.' };
  const updated: Fine = { ...fine, status: 'Paid' };
  state = {
    ...state,
    fines: state.fines.map((f) => (f.id === fineId ? updated : f)),
  };
  appendAudit({
    action: 'Update',
    record: `Fine ${fine.ref}`,
    recordType: 'fine',
    changes: [{ field: 'Status', before: fine.status, after: 'Paid' }],
  });
  emit();
  return { ok: true, data: updated };
}

export function waiveFine(fineId: string): ServiceResult<Fine> {
  const fine = state.fines.find((f) => f.id === fineId);
  if (!fine) return { ok: false, error: 'Fine not found.' };
  const updated: Fine = { ...fine, status: 'Waived' };
  state = {
    ...state,
    fines: state.fines.map((f) => (f.id === fineId ? updated : f)),
  };
  appendAudit({
    action: 'Update',
    record: `Fine ${fine.ref}`,
    recordType: 'fine',
    changes: [{ field: 'Status', before: fine.status, after: 'Waived' }],
  });
  emit();
  return { ok: true, data: updated };
}

export function recomputeFines(): { updatedCount: number } {
  let updatedCount = 0;
  let nextFines = [...state.fines];
  const overdueLoans = state.loans.filter((l) => l.status === 'Overdue');
  for (const loan of overdueLoans) {
    const daysLate = Math.max(1, diffDays(REFERENCE_TODAY, loan.dueDate));
    const amount = daysLate * FINE_PER_DAY_PHP;
    const idx = nextFines.findIndex((f) => f.loanId === loan.id);
    if (idx >= 0) {
      if (nextFines[idx].status === 'Unpaid' && (nextFines[idx].daysLate !== daysLate || nextFines[idx].amount !== amount)) {
        nextFines[idx] = { ...nextFines[idx], daysLate, amount };
        updatedCount++;
      }
    } else {
      nextFines.unshift({
        id: `FN-${Date.now()}-${updatedCount}`,
        ref: `F-${2045 + nextFines.length}`,
        loanId: loan.id,
        memberId: loan.memberId,
        bookId: loan.bookId,
        daysLate,
        amount,
        status: 'Unpaid',
        createdAt: REFERENCE_TODAY,
      });
      updatedCount++;
    }
  }
  state = { ...state, fines: nextFines };
  appendAudit({
    action: 'Update',
    record: 'Overdue fines batch',
    recordType: 'fine',
    changes: [{ field: 'Rate applied', before: 'PHP 10/day', after: `Verified ${overdueLoans.length} overdue loan(s)` }],
  });
  emit();
  return { updatedCount };
}

export function sendOverdueReminder(loanId: string): ServiceResult<string> {
  const loan = state.loans.find((l) => l.id === loanId);
  if (!loan) return { ok: false, error: 'Loan not found.' };
  const book = state.books.find((b) => b.id === loan.bookId);
  const member = state.users.find((u) => u.id === loan.memberId);
  if (!book || !member) return { ok: false, error: 'Member or book missing.' };
  appendNotification(`Overdue reminder: Please return "${book.title}" (PHP ${Math.max(1, diffDays(REFERENCE_TODAY, loan.dueDate)) * FINE_PER_DAY_PHP} fine)`, '/member/loans', ['Member']);
  appendAudit({
    action: 'Notify',
    record: `Reminder to ${member.name}`,
    recordType: 'loan',
    changes: [{ field: 'Book', before: 'Overdue', after: book.title }],
  });
  emit();
  return { ok: true, data: `Reminder sent to ${member.name} (${member.email}).` };
}

// ---------- DONATIONS ----------

export function submitDonation(input: {
  items: DonationBookItem[];
  notes: string;
}): ServiceResult<Donation> {
  const user = getCurrentUser();
  if (!user) return { ok: false, error: 'Must be signed in.' };
  const validItems = input.items.filter((it) => it.title.trim() && it.author.trim() && it.quantity > 0);
  if (validItems.length === 0) {
    return { ok: false, error: 'Add at least one book with title, author, and quantity.' };
  }
  const num = 19 + state.donations.length;
  const donation: Donation = {
    id: `D-0${num}`,
    donorId: user.id,
    donorName: user.name,
    submittedDate: REFERENCE_TODAY,
    status: 'Pending',
    notes: input.notes.trim() || undefined,
    items: validItems.map((it) => ({
      ...it,
      title: it.title.trim(),
      author: it.author.trim(),
      isbn: it.isbn?.trim() || undefined,
    })),
  };
  state = {
    ...state,
    donations: [donation, ...state.donations],
  };
  appendNotification(`New donation ${donation.id} submitted by ${user.name}`, `/librarian/donations/${donation.id}`, ['Librarian', 'Admin']);
  appendAudit({
    action: 'Create',
    record: `Donation ${donation.id}`,
    recordType: 'donation',
    recordId: donation.id,
    changes: [{ field: 'Books submitted', before: '0', after: String(validItems.reduce((s, i) => s + i.quantity, 0)) }],
  });
  emit();
  return { ok: true, data: donation };
}

export function cancelDonation(donationId: string): ServiceResult<Donation> {
  const don = state.donations.find((d) => d.id === donationId);
  if (!don) return { ok: false, error: 'Donation not found.' };
  if (don.status !== 'Pending') {
    return { ok: false, error: 'Only pending donations can be cancelled.' };
  }
  const updated: Donation = { ...don, status: 'Cancelled' };
  state = {
    ...state,
    donations: state.donations.map((d) => (d.id === donationId ? updated : d)),
  };
  appendAudit({
    action: 'Update',
    record: `Donation ${don.id}`,
    recordType: 'donation',
    recordId: don.id,
    changes: [{ field: 'Status', before: 'Pending', after: 'Cancelled' }],
  });
  emit();
  return { ok: true, data: updated };
}

export interface DonationApprovalResult {
  donation: Donation;
  booksAdded: Book[];
  auditEntry: AuditEntry;
}

export function approveDonation(donationId: string, reviewerNotes: string): ServiceResult<DonationApprovalResult> {
  const don = state.donations.find((d) => d.id === donationId);
  if (!don) return { ok: false, error: 'Donation not found.' };
  if (don.status !== 'Pending') {
    return { ok: false, error: `Donation ${don.id} is already ${don.status}.` };
  }

  const updatedDonation: Donation = {
    ...don,
    status: 'Approved',
    reviewerNotes: reviewerNotes.trim() || 'Inspected and added to catalog.',
  };

  const createdBooks: Book[] = don.items.map((item, idx) => {
    const num = 300 + state.books.length + idx;
    return {
      id: `B-${num}`,
      barcode: `LIB-0${num}`,
      title: item.title,
      author: item.author,
      isbn: item.isbn || `978-00000${num}`,
      category: item.category || 'General',
      shelf: `D-${String(idx + 1).padStart(2, '0')}`,
      totalCopies: item.quantity,
      availableCopies: item.quantity,
      isNewDonation: true,
      donationRef: don.id,
    };
  });

  state = {
    ...state,
    donations: state.donations.map((d) => (d.id === donationId ? updatedDonation : d)),
    books: [...createdBooks, ...state.books],
  };

  appendNotification(
    `Donation ${don.id} approved — ${createdBooks.length} title(s) added to catalog`,
    `/donor/donations/${don.id}`,
    ['Donor', 'Librarian', 'Admin']
  );

  const auditEntry = appendAudit({
    action: 'Approve',
    record: `Donation ${don.id}`,
    recordType: 'donation',
    recordId: don.id,
    changes: [
      { field: 'Status', before: 'Pending', after: 'Approved' },
      { field: 'Catalog titles created', before: '0', after: `${createdBooks.length} (${createdBooks.map((b) => b.title).join(', ')})` },
    ],
  });
  emit();

  return {
    ok: true,
    data: {
      donation: updatedDonation,
      booksAdded: createdBooks,
      auditEntry,
    },
  };
}

export function rejectDonation(donationId: string, reviewerNotes: string): ServiceResult<Donation> {
  const don = state.donations.find((d) => d.id === donationId);
  if (!don) return { ok: false, error: 'Donation not found.' };
  const updated: Donation = {
    ...don,
    status: 'Rejected',
    reviewerNotes: reviewerNotes.trim() || 'Does not meet current collection condition guidelines.',
  };
  state = {
    ...state,
    donations: state.donations.map((d) => (d.id === donationId ? updated : d)),
  };
  appendNotification(`Donation ${don.id} reviewed (Rejected)`, `/donor/donations/${don.id}`, ['Donor']);
  appendAudit({
    action: 'Reject',
    record: `Donation ${don.id}`,
    recordType: 'donation',
    recordId: don.id,
    changes: [{ field: 'Status', before: 'Pending', after: 'Rejected' }],
  });
  emit();
  return { ok: true, data: updated };
}

// ---------- IMPORT / EXPORT ----------

export function buildSampleImportPreview(fileName: string): {
  fileName: string;
  totalRows: number;
  errorCount: number;
  rows: ImportPreviewRow[];
} {
  return {
    fileName: fileName || 'books_batch.csv',
    totalRows: 120,
    errorCount: 2,
    rows: [
      {
        row: 1,
        title: 'Calculus (9th Ed.)',
        author: 'J. Stewart',
        isbn: '978-1285741559',
        category: 'Mathematics',
        shelf: 'M-02',
        copies: 3,
        check: 'OK',
      },
      {
        row: 2,
        title: 'Physics I',
        author: 'D. Halliday',
        isbn: '—',
        category: 'Science',
        shelf: 'SC-04',
        copies: 2,
        check: 'Missing ISBN',
      },
      {
        row: 3,
        title: 'Chem 101',
        author: 'R. Chang',
        isbn: '978-0133970777',
        category: 'Science',
        shelf: 'SC-06',
        copies: 2,
        check: 'Duplicate',
      },
      {
        row: 4,
        title: 'Distributed Systems',
        author: 'M. van Steen',
        isbn: '978-9081540629',
        category: 'Computing',
        shelf: 'C-21',
        copies: 2,
        check: 'OK',
      },
    ],
  };
}

export function commitImportRows(fileName: string, validRows: ImportPreviewRow[]): ImportJob {
  const newBooks: Book[] = validRows
    .filter((r) => r.check === 'OK')
    .map((r, idx) => {
      const num = 400 + state.books.length + idx;
      return {
        id: `B-${num}`,
        barcode: `LIB-0${num}`,
        title: r.title,
        author: r.author,
        isbn: r.isbn,
        category: r.category,
        shelf: r.shelf,
        totalCopies: r.copies,
        availableCopies: r.copies,
      };
    });

  const job: ImportJob = {
    id: `IMP-${state.importJobs.length + 1}`,
    file: fileName || 'books_batch.csv',
    type: 'Import',
    dataKind: 'Books',
    rows: 118,
    result: 'OK (2 skipped)',
  };

  state = {
    ...state,
    books: [...newBooks, ...state.books],
    importJobs: [job, ...state.importJobs],
  };

  appendAudit({
    action: 'Import',
    record: job.file,
    recordType: 'import',
    changes: [{ field: 'Rows imported', before: '0', after: `${job.rows} valid rows (${newBooks.length} sample titles added)` }],
  });
  emit();
  return job;
}

export function exportLibraryCsv(dataKind: 'Books' | 'Loans'): ImportJob {
  if (dataKind === 'Books') {
    downloadCsv(
      'liblib_books.csv',
      ['ID', 'Barcode', 'Title', 'Author', 'ISBN', 'Category', 'Shelf', 'Available', 'Total'],
      state.books.map((b) => [b.id, b.barcode, b.title, b.author, b.isbn, b.category, b.shelf, b.availableCopies, b.totalCopies])
    );
  } else {
    downloadCsv(
      'liblib_loans.csv',
      ['LoanID', 'Book', 'Member', 'Borrowed', 'Due', 'Status'],
      state.loans.map((l) => {
        const b = state.books.find((x) => x.id === l.bookId);
        const m = state.users.find((x) => x.id === l.memberId);
        return [l.id, b?.title || l.bookId, m?.name || l.memberId, l.borrowedDate, l.dueDate, l.status];
      })
    );
  }

  const job: ImportJob = {
    id: `IMP-${state.importJobs.length + 1}`,
    file: dataKind === 'Books' ? 'books_export.csv' : 'loans_export.csv',
    type: 'Export',
    dataKind,
    rows: dataKind === 'Books' ? state.books.length : state.loans.length,
    result: 'OK',
  };
  state = { ...state, importJobs: [job, ...state.importJobs] };
  emit();
  return job;
}

// ---------- REPORTS ----------

export type ReportTab = 'Loans' | 'Fines' | 'Popular books' | 'Donations';
export type ReportPeriod = 'This week' | 'This month' | 'This semester' | 'This year';

export function getReportData(tab: ReportTab, period: ReportPeriod) {
  const multiplier =
    period === 'This week' ? 0.25 : period === 'This month' ? 1 : period === 'This semester' ? 3.5 : 10;

  if (tab === 'Loans') {
    const chart = (period === 'This week' ? WEEKLY_LOANS_DATA.map((d) => ({ label: d.day, value: d.loans })) : MONTHLY_LOANS_DATA.map((d) => ({ label: d.month, value: Math.round(d.loans * (period === 'This year' ? 1.15 : 1)) })));
    const activeCount = state.loans.filter((l) => l.status !== 'Returned').length;
    const totalVal = Math.round(412 * multiplier);
    return {
      chartLabel: 'Loans',
      chart,
      summary: [
        { item: 'Total loans', value: String(totalVal) },
        { item: 'Active loans right now', value: String(activeCount) },
        { item: 'Compared to last period', value: '+8%' },
        { item: 'On-time return rate', value: '94.2%' },
      ],
    };
  }

  if (tab === 'Fines') {
    const unpaidLive = state.fines.filter((f) => f.status === 'Unpaid' || f.status === 'Disputed').reduce((s, f) => s + f.amount, 0);
    const paidLive = state.fines.filter((f) => f.status === 'Paid').reduce((s, f) => s + f.amount, 0);
    return {
      chartLabel: 'Fines (PHP)',
      chart: MONTHLY_LOANS_DATA.map((d) => ({ label: d.month, value: Math.round(d.fines * multiplier) })),
      summary: [
        { item: 'Unpaid fines balance (live)', value: `PHP ${unpaidLive}` },
        { item: 'Collected fines (live)', value: `PHP ${paidLive}` },
        { item: `Total assessed (${period.toLowerCase()})`, value: `PHP ${Math.round(1240 * multiplier).toLocaleString()}` },
        { item: 'Fine rate policy', value: 'PHP 10 / overdue day' },
      ],
    };
  }

  if (tab === 'Popular books') {
    return {
      chartLabel: 'Checkouts',
      chart: [
        { label: 'Database Sys.', value: Math.round(68 * multiplier) },
        { label: 'Algorithms', value: Math.round(61 * multiplier) },
        { label: 'Noli Me Tangere', value: Math.round(54 * multiplier) },
        { label: 'Clean Code', value: Math.round(49 * multiplier) },
        { label: 'Calculus', value: Math.round(45 * multiplier) },
      ],
      summary: [
        { item: 'Top borrowed title', value: 'Database Systems' },
        { item: 'Top category', value: 'Computing (42%)' },
        { item: 'Average loan duration', value: '5.4 days' },
        { item: 'Active reservations', value: String(state.reservations.length) },
      ],
    };
  }

  const approvedCount = state.donations.filter((d) => d.status === 'Approved').length;
  const pendingCount = state.donations.filter((d) => d.status === 'Pending').length;
  return {
    chartLabel: 'Donated copies',
    chart: MONTHLY_LOANS_DATA.map((d) => ({ label: d.month, value: Math.round(d.donations * multiplier) })),
    summary: [
      { item: 'Approved donations', value: String(approvedCount) },
      { item: 'Pending review', value: String(pendingCount) },
      { item: 'Total copies added', value: String(state.donations.filter((d) => d.status === 'Approved').reduce((s, d) => s + d.items.reduce((a, b) => a + b.quantity, 0), 0)) },
      { item: 'Top donor', value: 'Maria Santos' },
    ],
  };
}
