export type Role = 'Member' | 'Donor' | 'Librarian' | 'Admin';

export type AccountStatus = 'Active' | 'Suspended';

export type MemberCategory = 'Student' | 'Faculty';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: Role;
  status: AccountStatus;
  memberCode?: string; // e.g. '2021-0044', 'F-0012'
  memberCategory?: MemberCategory;
  organization?: string;
  handle: string;
}

export interface Book {
  id: string;
  barcode: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  shelf: string;
  totalCopies: number;
  availableCopies: number;
  isNewDonation?: boolean;
  donationRef?: string;
}

export type LoanStatus = 'Active' | 'Due soon' | 'Overdue' | 'Returned';

export interface Loan {
  id: string;
  bookId: string;
  memberId: string;
  borrowedDate: string; // ISO YYYY-MM-DD
  dueDate: string; // ISO YYYY-MM-DD
  returnedDate?: string;
  status: LoanStatus;
  renewedCount: number;
}

export type ReservationStatus = 'Waiting' | 'Ready for pickup';

export interface Reservation {
  id: string;
  bookId: string;
  memberId: string;
  createdAt: string;
  status: ReservationStatus;
  queuePosition: number;
}

export type FineStatus = 'Unpaid' | 'Paid' | 'Waived' | 'Disputed';

export interface Fine {
  id: string;
  ref: string; // e.g. F-2041
  loanId: string;
  memberId: string;
  bookId: string;
  daysLate: number;
  amount: number;
  status: FineStatus;
  disputeReason?: string;
  createdAt: string;
}

export type DonationCondition = 'New' | 'Good' | 'Worn' | 'Damaged';
export type DonationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface DonationBookItem {
  title: string;
  author: string;
  isbn?: string;
  category?: string;
  condition: DonationCondition;
  quantity: number;
}

export interface Donation {
  id: string; // e.g. D-018
  donorId: string;
  donorName: string;
  submittedDate: string;
  status: DonationStatus;
  items: DonationBookItem[];
  notes?: string;
  reviewerNotes?: string;
}

export interface NotificationItem {
  id: string;
  message: string;
  when: string;
  targetRoute: string;
  read: boolean;
  roles?: Role[];
}

export interface AuditChange {
  field: string;
  before: string;
  after: string;
}

export interface AuditEntry {
  id: string;
  time: string;
  user: string;
  action: string;
  record: string;
  recordType?: 'book' | 'member' | 'user' | 'loan' | 'donation' | 'fine' | 'import' | 'security';
  recordId?: string;
  changes: AuditChange[];
}

export interface CirculationTx {
  id: string;
  time: string;
  memberName: string;
  bookTitle: string;
  type: 'Borrow' | 'Return';
}

export interface ImportJob {
  id: string;
  file: string;
  type: 'Import' | 'Export';
  dataKind: 'Books' | 'Loans';
  rows: number;
  result: string;
}

export interface ImportPreviewRow {
  row: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  shelf: string;
  copies: number;
  check: 'OK' | 'Missing ISBN' | 'Duplicate';
}
