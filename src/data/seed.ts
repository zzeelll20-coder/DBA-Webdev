import {
  AuditEntry,
  Book,
  CirculationTx,
  Donation,
  Fine,
  ImportJob,
  Loan,
  NotificationItem,
  Reservation,
  UserAccount,
} from '../types';

export const REFERENCE_TODAY = new Date().toISOString().slice(0, 10);
export const LOAN_PERIOD_DAYS = 7;
export const MAX_ACTIVE_LOANS = 3;
export const FINE_PER_DAY_PHP = 10;

export const SEED_USERS: UserAccount[] = [
  {
    id: 'U-1',
    name: 'Juan Dela Cruz',
    email: 'juan@school.edu',
    phone: '+63 917 555 0144',
    role: 'Member',
    status: 'Active',
    memberCode: '2021-0044',
    memberCategory: 'Student',
    handle: 'juan.dc',
  },
  {
    id: 'U-2',
    name: 'Leo Cruz',
    email: 'leo.c@school.edu',
    phone: '+63 917 555 0198',
    role: 'Member',
    status: 'Suspended',
    memberCode: '2022-0310',
    memberCategory: 'Student',
    handle: 'leo.c',
  },
  {
    id: 'U-3',
    name: 'Clara Mendoza',
    email: 'clara.m@school.edu',
    phone: '+63 918 555 0121',
    role: 'Member',
    status: 'Active',
    memberCode: '2023-0118',
    memberCategory: 'Student',
    handle: 'clara.m',
  },
  {
    id: 'U-4',
    name: 'Marco Villanueva',
    email: 'marco.v@school.edu',
    phone: '+63 919 555 0175',
    role: 'Member',
    status: 'Active',
    memberCode: '2020-0891',
    memberCategory: 'Student',
    handle: 'marco.v',
  },
  {
    id: 'U-6',
    name: 'Paolo Navarro',
    email: 'paolo.n@school.edu',
    phone: '+63 920 555 0162',
    role: 'Member',
    status: 'Active',
    memberCode: '2024-0502',
    memberCategory: 'Student',
    handle: 'paolo.n',
  },
  {
    id: 'U-7',
    name: 'Maria Santos',
    email: 'maria@email.com',
    phone: '+63 917 555 0210',
    role: 'Donor',
    status: 'Active',
    organization: 'Santos Family Foundation',
    handle: 'maria.s',
  },
  {
    id: 'U-8',
    name: 'Pedro Lim',
    email: 'pedro.l@email.com',
    phone: '+63 918 555 0245',
    role: 'Donor',
    status: 'Active',
    organization: 'Metro Tech Alumni',
    handle: 'pedro.l',
  },
  {
    id: 'U-9',
    name: 'Ana Reyes',
    email: 'ana@school.edu',
    phone: '+63 917 555 0012',
    role: 'Librarian',
    status: 'Active',
    memberCode: 'F-0012',
    handle: 'lib.ana',
  },
  {
    id: 'U-10',
    name: 'Admin',
    email: 'admin',
    phone: '+63 917 555 0001',
    role: 'Admin',
    status: 'Active',
    handle: 'admin',
  },
];

export const SEED_BOOKS: Book[] = [
  {
    id: 'B-221',
    barcode: 'LIB-0221',
    title: 'Database Systems',
    author: 'R. Elmasri',
    isbn: '978-0133970777',
    category: 'Computing',
    shelf: 'C-12',
    totalCopies: 5,
    availableCopies: 3,
  },
  {
    id: 'B-102',
    barcode: 'LIB-0102',
    title: 'Noli Me Tangere',
    author: 'J. Rizal',
    isbn: '978-9715690317',
    category: 'Fiction',
    shelf: 'F-04',
    totalCopies: 2,
    availableCopies: 1, // 1 copy left (also tests last-copy lock)
  },
  {
    id: 'B-103',
    barcode: 'LIB-0103',
    title: 'Intro to Algorithms',
    author: 'T. Cormen',
    isbn: '978-0262046305',
    category: 'Computing',
    shelf: 'C-08',
    totalCopies: 3,
    availableCopies: 0, // 0 copies left
  },
  {
    id: 'B-104',
    barcode: 'LIB-0104',
    title: 'Principles of Economics',
    author: 'N. Gregory Mankiw',
    isbn: '978-0357038314',
    category: 'Social Science',
    shelf: 'S-02',
    totalCopies: 4,
    availableCopies: 2,
  },
  {
    id: 'B-105',
    barcode: 'LIB-0105',
    title: 'Calculus',
    author: 'J. Stewart',
    isbn: '978-1285741550',
    category: 'Mathematics',
    shelf: 'M-01',
    totalCopies: 2,
    availableCopies: 0,
  },
  {
    id: 'B-106',
    barcode: 'LIB-0106',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    category: 'Computing',
    shelf: 'C-14',
    totalCopies: 4,
    availableCopies: 3,
  },
  {
    id: 'B-107',
    barcode: 'LIB-0107',
    title: 'Operating System Concepts',
    author: 'A. Silberschatz',
    isbn: '978-1119800361',
    category: 'Computing',
    shelf: 'C-15',
    totalCopies: 3,
    availableCopies: 2,
  },
  {
    id: 'B-108',
    barcode: 'LIB-0108',
    title: 'Linear Algebra Done Right',
    author: 'S. Axler',
    isbn: '978-3031410253',
    category: 'Mathematics',
    shelf: 'M-05',
    totalCopies: 3,
    availableCopies: 3,
  },
  {
    id: 'B-109',
    barcode: 'LIB-0109',
    title: 'El Filibusterismo',
    author: 'J. Rizal',
    isbn: '978-9715690324',
    category: 'Fiction',
    shelf: 'F-05',
    totalCopies: 2,
    availableCopies: 2,
  },
  {
    id: 'B-110',
    barcode: 'LIB-0110',
    title: 'Organic Chemistry',
    author: 'P. Bruice',
    isbn: '978-0134042282',
    category: 'Science',
    shelf: 'SC-03',
    totalCopies: 4,
    availableCopies: 3,
  },
  {
    id: 'B-111',
    barcode: 'LIB-0111',
    title: 'Design Patterns',
    author: 'E. Gamma',
    isbn: '978-0201633610',
    category: 'Computing',
    shelf: 'C-19',
    totalCopies: 2,
    availableCopies: 2,
  },
  {
    id: 'B-112',
    barcode: 'LIB-0112',
    title: 'Philippine History & Culture',
    author: 'T. Agoncillo',
    isbn: '978-9711005016',
    category: 'History',
    shelf: 'H-01',
    totalCopies: 3,
    availableCopies: 3,
  },
  {
    id: 'B-113',
    barcode: 'LIB-0113',
    title: 'Discrete Mathematics',
    author: 'K. Rosen',
    isbn: '978-1259676512',
    category: 'Mathematics',
    shelf: 'M-03',
    totalCopies: 3,
    availableCopies: 1,
  },
  {
    id: 'B-114',
    barcode: 'LIB-0114',
    title: 'Molecular Biology of the Cell',
    author: 'B. Alberts',
    isbn: '978-0393884821',
    category: 'Science',
    shelf: 'SC-09',
    totalCopies: 2,
    availableCopies: 2,
  },
  {
    id: 'B-115',
    barcode: 'LIB-0115',
    title: 'Modern Physics',
    author: 'R. Serway',
    isbn: '978-1133109754',
    category: 'Science',
    shelf: 'SC-11',
    totalCopies: 3,
    availableCopies: 2,
  },
];

export const SEED_LOANS: Loan[] = [
  {
    id: 'L-1001',
    bookId: 'B-221',
    memberId: 'U-1', // Juan Dela Cruz
    borrowedDate: '2026-12-08',
    dueDate: '2026-12-15',
    status: 'Due soon',
    renewedCount: 0,
  },
  {
    id: 'L-1002',
    bookId: 'B-104', // Principles of Economics
    memberId: 'U-1', // Juan Dela Cruz
    borrowedDate: '2026-12-01',
    dueDate: '2026-12-10',
    status: 'Overdue',
    renewedCount: 0,
  },
  {
    id: 'L-1003',
    bookId: 'B-103', // Intro to Algorithms
    memberId: 'U-2', // Leo Cruz (Suspended, overdue 5 days)
    borrowedDate: '2026-12-01',
    dueDate: '2026-12-08',
    status: 'Overdue',
    renewedCount: 0,
  },
  {
    id: 'L-1004',
    bookId: 'B-106', // Clean Code
    memberId: 'U-3', // Clara Mendoza (3 active loans)
    borrowedDate: '2026-12-09',
    dueDate: '2026-12-16',
    status: 'Active',
    renewedCount: 0,
  },
  {
    id: 'L-1005',
    bookId: 'B-107', // Operating System Concepts
    memberId: 'U-3', // Clara Mendoza
    borrowedDate: '2026-12-10',
    dueDate: '2026-12-17',
    status: 'Active',
    renewedCount: 0,
  },
  {
    id: 'L-1006',
    bookId: 'B-115', // Modern Physics
    memberId: 'U-3', // Clara Mendoza
    borrowedDate: '2026-12-11',
    dueDate: '2026-12-18',
    status: 'Active',
    renewedCount: 0,
  },
  {
    id: 'L-1007',
    bookId: 'B-113', // Discrete Mathematics
    memberId: 'U-5', // Prof. Elena Bautista
    borrowedDate: '2026-12-09',
    dueDate: '2026-12-16',
    status: 'Active',
    renewedCount: 0,
  },
  {
    id: 'L-0990',
    bookId: 'B-103', // Intro to Algorithms (Juan historical returned loan)
    memberId: 'U-1',
    borrowedDate: '2026-11-10',
    dueDate: '2026-11-17',
    returnedDate: '2026-11-20',
    status: 'Returned',
    renewedCount: 0,
  },
  {
    id: 'L-0991',
    bookId: 'B-102', // Noli Me Tangere (historical)
    memberId: 'U-5',
    borrowedDate: '2026-11-22',
    dueDate: '2026-11-29',
    returnedDate: '2026-11-28',
    status: 'Returned',
    renewedCount: 0,
  },
];

export const SEED_RESERVATIONS: Reservation[] = [
  {
    id: 'R-301',
    bookId: 'B-103', // Intro to Algorithms
    memberId: 'U-3', // 1st in line
    createdAt: '2026-12-09',
    status: 'Waiting',
    queuePosition: 1,
  },
  {
    id: 'R-302',
    bookId: 'B-103', // Intro to Algorithms
    memberId: 'U-1', // Juan 2nd in line
    createdAt: '2026-12-10',
    status: 'Waiting',
    queuePosition: 2,
  },
  {
    id: 'R-303',
    bookId: 'B-105', // Calculus
    memberId: 'U-1', // Juan 1st in line Ready for pickup
    createdAt: '2026-12-08',
    status: 'Ready for pickup',
    queuePosition: 1,
  },
];

export const SEED_FINES: Fine[] = [
  {
    id: 'FN-1',
    ref: 'F-2041',
    loanId: 'L-1002',
    memberId: 'U-1', // Juan
    bookId: 'B-104', // Principles of Economics
    daysLate: 3,
    amount: 30,
    status: 'Unpaid',
    createdAt: '2026-12-12',
  },
  {
    id: 'FN-2',
    ref: 'F-1988',
    loanId: 'L-0990',
    memberId: 'U-1', // Juan
    bookId: 'B-103', // Intro to Algorithms
    daysLate: 3,
    amount: 30,
    status: 'Paid',
    createdAt: '2026-11-20',
  },
  {
    id: 'FN-3',
    ref: 'F-2042',
    loanId: 'L-1003',
    memberId: 'U-2', // Leo Cruz
    bookId: 'B-103', // Intro to Algorithms
    daysLate: 5,
    amount: 50,
    status: 'Unpaid',
    createdAt: '2026-12-12',
  },
  {
    id: 'FN-4',
    ref: 'F-2035',
    loanId: 'L-0991',
    memberId: 'U-6', // Paolo Navarro
    bookId: 'B-110', // Organic Chemistry
    daysLate: 2,
    amount: 20,
    status: 'Unpaid',
    createdAt: '2026-12-06',
  },
];

export const SEED_DONATIONS: Donation[] = [
  {
    id: 'D-018',
    donorId: 'U-7',
    donorName: 'Maria Santos',
    submittedDate: '2026-12-10',
    status: 'Pending',
    notes: 'Used undergraduate STEM textbooks from recent graduation.',
    items: [
      {
        title: 'Calculus',
        author: 'J. Stewart',
        isbn: '978-1285741559',
        category: 'Mathematics',
        condition: 'Good',
        quantity: 1,
      },
      {
        title: 'Physics I',
        author: 'Halliday',
        isbn: '978-1118230718',
        category: 'Science',
        condition: 'Worn',
        quantity: 1,
      },
    ],
  },
  {
    id: 'D-017',
    donorId: 'U-8',
    donorName: 'Pedro Lim',
    submittedDate: '2026-12-08',
    status: 'Pending',
    notes: 'Alumni book drive batch #2.',
    items: [
      {
        title: 'Design Patterns',
        author: 'E. Gamma',
        isbn: '978-0201633610',
        category: 'Computing',
        condition: 'Good',
        quantity: 3,
      },
      {
        title: 'Modern Physics',
        author: 'R. Serway',
        isbn: '978-1133109754',
        category: 'Science',
        condition: 'New',
        quantity: 5,
      },
    ],
  },
  {
    id: 'D-014',
    donorId: 'U-7',
    donorName: 'Maria Santos',
    submittedDate: '2026-12-01',
    status: 'Approved',
    notes: 'Clean copies for CS & Math shelves.',
    reviewerNotes: 'All 4 copies inspected, labeled, and shelved.',
    items: [
      {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '978-0132350884',
        category: 'Computing',
        condition: 'New',
        quantity: 2,
      },
      {
        title: 'Linear Algebra Done Right',
        author: 'S. Axler',
        isbn: '978-3031410253',
        category: 'Mathematics',
        condition: 'Good',
        quantity: 2,
      },
    ],
  },
  {
    id: 'D-009',
    donorId: 'U-7',
    donorName: 'Maria Santos',
    submittedDate: '2026-10-05',
    status: 'Rejected',
    notes: 'Attic cleanout box.',
    reviewerNotes: 'Outdated reference editions with water damage on spines.',
    items: [
      {
        title: 'World Almanac 2012',
        author: 'S. Janssen',
        condition: 'Damaged',
        quantity: 4,
      },
      {
        title: 'Basic Accounting Workbook',
        author: 'R. Valix',
        condition: 'Worn',
        quantity: 2,
      },
    ],
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'N-1',
    message: 'Due date reminder: Database Systems due in 2 days',
    when: 'Today',
    targetRoute: '/member/loans',
    read: false,
    roles: ['Member', 'Librarian', 'Admin'],
  },
  {
    id: 'N-2',
    message: 'Fine of PHP 30 added',
    when: 'Yesterday',
    targetRoute: '/member/fines',
    read: false,
    roles: ['Member', 'Librarian', 'Admin'],
  },
  {
    id: 'N-3',
    message: 'Donation D-014 reviewed',
    when: '2 days ago',
    targetRoute: '/donor/donations/D-014',
    read: false,
    roles: ['Donor', 'Member', 'Librarian', 'Admin'],
  },
];

export const SEED_AUDIT: AuditEntry[] = [
  {
    id: 'A-103',
    time: '10:15',
    user: 'lib.ana',
    action: 'Update',
    record: 'Book #221',
    recordType: 'book',
    recordId: 'B-221',
    changes: [{ field: 'Total copies', before: '4', after: '5' }],
  },
  {
    id: 'A-102',
    time: '09:50',
    user: 'admin',
    action: 'Role change',
    record: 'leo.c',
    recordType: 'user',
    recordId: 'U-2',
    changes: [
      { field: 'Role', before: 'Faculty', after: 'Member' },
      { field: 'Status', before: 'Active', after: 'Suspended' },
    ],
  },
  {
    id: 'A-101',
    time: '09:12',
    user: 'lib.ana',
    action: 'Approve',
    record: 'Donation D-014',
    recordType: 'donation',
    recordId: 'D-014',
    changes: [
      { field: 'Status', before: 'Pending', after: 'Approved' },
      { field: 'Catalog copies added', before: '0', after: '4' },
    ],
  },
];

export const SEED_TRANSACTIONS: CirculationTx[] = [
  {
    id: 'TX-2',
    time: '10:02',
    memberName: 'Juan D.',
    bookTitle: 'Database Systems',
    type: 'Borrow',
  },
  {
    id: 'TX-1',
    time: '09:41',
    memberName: 'Ana R.',
    bookTitle: 'Noli Me Tangere',
    type: 'Return',
  },
];

export const SEED_IMPORT_JOBS: ImportJob[] = [
  {
    id: 'IMP-2',
    file: 'books_dec.csv',
    type: 'Import',
    dataKind: 'Books',
    rows: 120,
    result: 'OK',
  },
  {
    id: 'IMP-1',
    file: 'loans_nov.csv',
    type: 'Export',
    dataKind: 'Loans',
    rows: 412,
    result: 'OK',
  },
];

export const WEEKLY_LOANS_DATA = [
  { day: 'Mon', loans: 48, returns: 41 },
  { day: 'Tue', loans: 64, returns: 52 },
  { day: 'Wed', loans: 71, returns: 63 },
  { day: 'Thu', loans: 59, returns: 55 },
  { day: 'Fri', loans: 82, returns: 70 },
  { day: 'Sat', loans: 54, returns: 49 },
  { day: 'Sun', loans: 34, returns: 28 },
];

export const MONTHLY_LOANS_DATA = [
  { month: 'Jul', loans: 295, fines: 840, donations: 18 },
  { month: 'Aug', loans: 340, fines: 920, donations: 24 },
  { month: 'Sep', loans: 382, fines: 1100, donations: 31 },
  { month: 'Oct', loans: 365, fines: 1050, donations: 22 },
  { month: 'Nov', loans: 398, fines: 1180, donations: 29 },
  { month: 'Dec', loans: 412, fines: 1240, donations: 35 },
];
