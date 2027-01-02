window.LIBLIB_SEED = {
  TODAY: new Date().toISOString().slice(0, 10),
  LOAN_DAYS: 7,
  MAX_LOANS: 3,
  FINE_PER_DAY: 10,

  TRACKS: [
    { id: 'jingle-bells', label: 'Jingle Bells (Instrumental)', videoId: '1WZ0_6cuG-8', start: 2 },
    { id: 'silent-night', label: 'Silent Night (Instrumental)', videoId: 'IJsy77j56gA', start: 2 },
    { id: 'we-wish-you', label: 'We Wish You a Merry Christmas (Instrumental)', videoId: '8vdXR_igALU', start: 2 },
    { id: 'deck-the-halls', label: 'Deck the Halls (Instrumental)', videoId: 'Sy4JN7OlBh0', start: 2 },
    { id: 'alex-crichton', label: 'Merry Christmas, I Miss You — Alex Crichton', videoId: '6HGUD_oI3w4', start: 3 },
  ],

  QUOTES: [
    '“A room without books is like a body without a soul.” — Marcus Tullius Cicero',
    'Fun fact: The tradition of giving books at Christmas (Jólabókaflóð) started in Iceland in 1944!',
    '“Books are a uniquely portable magic.” — Stephen King',
    '“Christmas isn’t a season. It’s a feeling.” — Edna Ferber',
    'Fun fact: Jingle Bells was originally written for Thanksgiving, not Christmas!',
  ],

  BOOK_COVERS: {
    'Database Systems': '/covers/database-systems.jpg',
    'Noli Me Tangere': '/covers/noli-me-tangere.jpg',
    'Intro to Algorithms': '/covers/intro-to-algorithms.jpg',
    'Principles of Economics': '/covers/principles-of-economics.jpg',
    Calculus: '/covers/calculus.jpg',
    'Clean Code': '/covers/clean-code.jpg',
    'Operating System Concepts': 'https://covers.openlibrary.org/b/isbn/9781118063330-M.jpg',
    'Linear Algebra Done Right': 'https://covers.openlibrary.org/b/isbn/9783319110790-M.jpg',
    'El Filibusterismo': 'https://covers.openlibrary.org/b/isbn/9789715690393-M.jpg',
    'Organic Chemistry': 'https://covers.openlibrary.org/b/isbn/9780134042282-M.jpg',
    'Design Patterns': 'https://covers.openlibrary.org/b/isbn/9780201633610-M.jpg',
    'Philippine History & Culture': 'https://covers.openlibrary.org/b/isbn/9789715422758-M.jpg',
    'Discrete Mathematics': 'https://covers.openlibrary.org/b/isbn/9781259676512-M.jpg',
    'Molecular Biology of the Cell': 'https://covers.openlibrary.org/b/isbn/9780815344322-M.jpg',
    'Modern Physics': 'https://covers.openlibrary.org/b/isbn/9781133109754-M.jpg',
  },

  users: [
    { id: 'U-1', name: 'Juan Dela Cruz', email: 'juan@school.edu', phone: '+63 917 555 0144', role: 'Member', status: 'Active', memberCode: '2021-0044', memberCategory: 'Student', handle: 'juan.dc' },
    { id: 'U-2', name: 'Leo Cruz', email: 'leo.c@school.edu', phone: '+63 917 555 0198', role: 'Member', status: 'Suspended', memberCode: '2022-0310', memberCategory: 'Student', handle: 'leo.c' },
    { id: 'U-3', name: 'Clara Mendoza', email: 'clara.m@school.edu', phone: '+63 918 555 0121', role: 'Member', status: 'Active', memberCode: '2023-0118', memberCategory: 'Student', handle: 'clara.m' },
    { id: 'U-4', name: 'Marco Villanueva', email: 'marco.v@school.edu', phone: '+63 919 555 0175', role: 'Member', status: 'Active', memberCode: '2020-0891', memberCategory: 'Student', handle: 'marco.v' },
    { id: 'U-6', name: 'Paolo Navarro', email: 'paolo.n@school.edu', phone: '+63 920 555 0162', role: 'Member', status: 'Active', memberCode: '2024-0502', memberCategory: 'Student', handle: 'paolo.n' },
    { id: 'U-7', name: 'Maria Santos', email: 'maria@email.com', phone: '+63 917 555 0210', role: 'Donor', status: 'Active', organization: 'Santos Family Foundation', handle: 'maria.s' },
    { id: 'U-8', name: 'Pedro Lim', email: 'pedro.l@email.com', phone: '+63 918 555 0245', role: 'Donor', status: 'Active', organization: 'Metro Tech Alumni', handle: 'pedro.l' },
    { id: 'U-9', name: 'Ana Reyes', email: 'ana@school.edu', phone: '+63 917 555 0012', role: 'Librarian', status: 'Active', memberCode: 'F-0012', handle: 'lib.ana' },
    { id: 'U-10', name: 'Admin', email: 'admin', phone: '+63 917 555 0001', role: 'Admin', status: 'Active', handle: 'admin' },
  ],

  books: [
    { id: 'B-221', barcode: 'LIB-0221', title: 'Database Systems', author: 'R. Elmasri', isbn: '978-0133970777', category: 'Computing', shelf: 'C-12', totalCopies: 5, availableCopies: 3 },
    { id: 'B-102', barcode: 'LIB-0102', title: 'Noli Me Tangere', author: 'J. Rizal', isbn: '978-9715690317', category: 'Fiction', shelf: 'F-04', totalCopies: 2, availableCopies: 1 },
    { id: 'B-103', barcode: 'LIB-0103', title: 'Intro to Algorithms', author: 'T. Cormen', isbn: '978-0262046305', category: 'Computing', shelf: 'C-08', totalCopies: 3, availableCopies: 0 },
    { id: 'B-104', barcode: 'LIB-0104', title: 'Principles of Economics', author: 'N. Gregory Mankiw', isbn: '978-0357038314', category: 'Social Science', shelf: 'S-02', totalCopies: 4, availableCopies: 2 },
    { id: 'B-105', barcode: 'LIB-0105', title: 'Calculus', author: 'J. Stewart', isbn: '978-1285741550', category: 'Mathematics', shelf: 'M-01', totalCopies: 2, availableCopies: 0 },
    { id: 'B-106', barcode: 'LIB-0106', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Computing', shelf: 'C-14', totalCopies: 4, availableCopies: 3 },
    { id: 'B-107', barcode: 'LIB-0107', title: 'Operating System Concepts', author: 'A. Silberschatz', isbn: '978-1119800361', category: 'Computing', shelf: 'C-15', totalCopies: 3, availableCopies: 2 },
    { id: 'B-108', barcode: 'LIB-0108', title: 'Linear Algebra Done Right', author: 'S. Axler', isbn: '978-3031410253', category: 'Mathematics', shelf: 'M-05', totalCopies: 3, availableCopies: 3 },
    { id: 'B-109', barcode: 'LIB-0109', title: 'El Filibusterismo', author: 'J. Rizal', isbn: '978-9715690324', category: 'Fiction', shelf: 'F-05', totalCopies: 2, availableCopies: 2 },
    { id: 'B-110', barcode: 'LIB-0110', title: 'Organic Chemistry', author: 'P. Bruice', isbn: '978-0134042282', category: 'Science', shelf: 'SC-03', totalCopies: 4, availableCopies: 3 },
    { id: 'B-111', barcode: 'LIB-0111', title: 'Design Patterns', author: 'E. Gamma', isbn: '978-0201633610', category: 'Computing', shelf: 'C-19', totalCopies: 2, availableCopies: 2 },
    { id: 'B-112', barcode: 'LIB-0112', title: 'Philippine History & Culture', author: 'T. Agoncillo', isbn: '978-9711005016', category: 'History', shelf: 'H-01', totalCopies: 3, availableCopies: 3 },
    { id: 'B-113', barcode: 'LIB-0113', title: 'Discrete Mathematics', author: 'K. Rosen', isbn: '978-1259676512', category: 'Mathematics', shelf: 'M-03', totalCopies: 3, availableCopies: 1 },
    { id: 'B-114', barcode: 'LIB-0114', title: 'Molecular Biology of the Cell', author: 'B. Alberts', isbn: '978-0393884821', category: 'Science', shelf: 'SC-09', totalCopies: 2, availableCopies: 2 },
    { id: 'B-115', barcode: 'LIB-0115', title: 'Modern Physics', author: 'R. Serway', isbn: '978-1133109754', category: 'Science', shelf: 'SC-11', totalCopies: 3, availableCopies: 2 },
  ],

  loans: [
    { id: 'L-1001', bookId: 'B-221', memberId: 'U-1', borrowedDate: '2026-12-08', dueDate: '2026-12-15', status: 'Due soon', renewedCount: 0 },
    { id: 'L-1002', bookId: 'B-104', memberId: 'U-1', borrowedDate: '2026-12-01', dueDate: '2026-12-10', status: 'Overdue', renewedCount: 0 },
    { id: 'L-1003', bookId: 'B-103', memberId: 'U-2', borrowedDate: '2026-12-01', dueDate: '2026-12-08', status: 'Overdue', renewedCount: 0 },
    { id: 'L-1004', bookId: 'B-106', memberId: 'U-3', borrowedDate: '2026-12-09', dueDate: '2026-12-16', status: 'Active', renewedCount: 0 },
    { id: 'L-1005', bookId: 'B-107', memberId: 'U-3', borrowedDate: '2026-12-10', dueDate: '2026-12-17', status: 'Active', renewedCount: 0 },
    { id: 'L-1006', bookId: 'B-115', memberId: 'U-3', borrowedDate: '2026-12-11', dueDate: '2026-12-18', status: 'Active', renewedCount: 0 },
    { id: 'L-0990', bookId: 'B-103', memberId: 'U-1', borrowedDate: '2026-11-10', dueDate: '2026-11-17', returnedDate: '2026-11-20', status: 'Returned', renewedCount: 0 },
  ],

  reservations: [
    { id: 'R-301', bookId: 'B-103', memberId: 'U-3', createdAt: '2026-12-09', status: 'Waiting', queuePosition: 1 },
    { id: 'R-302', bookId: 'B-103', memberId: 'U-1', createdAt: '2026-12-10', status: 'Waiting', queuePosition: 2 },
    { id: 'R-303', bookId: 'B-105', memberId: 'U-1', createdAt: '2026-12-08', status: 'Ready for pickup', queuePosition: 1 },
  ],

  fines: [
    { id: 'FN-1', ref: 'F-2041', loanId: 'L-1002', memberId: 'U-1', bookId: 'B-104', daysLate: 3, amount: 30, status: 'Unpaid', createdAt: '2026-12-12' },
    { id: 'FN-2', ref: 'F-1988', loanId: 'L-0990', memberId: 'U-1', bookId: 'B-103', daysLate: 3, amount: 30, status: 'Paid', createdAt: '2026-11-20' },
    { id: 'FN-3', ref: 'F-2042', loanId: 'L-1003', memberId: 'U-2', bookId: 'B-103', daysLate: 5, amount: 50, status: 'Unpaid', createdAt: '2026-12-12' },
    { id: 'FN-4', ref: 'F-2035', loanId: 'L-0990', memberId: 'U-6', bookId: 'B-110', daysLate: 2, amount: 20, status: 'Unpaid', createdAt: '2026-12-06' },
  ],

  donations: [
    {
      id: 'D-018', donorId: 'U-7', donorName: 'Maria Santos', submittedDate: '2026-12-10', status: 'Pending',
      notes: 'Used undergraduate STEM textbooks from recent graduation.',
      items: [
        { title: 'Calculus', author: 'J. Stewart', isbn: '978-1285741559', category: 'Mathematics', condition: 'Good', quantity: 1 },
        { title: 'Physics I', author: 'Halliday', isbn: '978-1118230718', category: 'Science', condition: 'Worn', quantity: 1 },
      ],
    },
    {
      id: 'D-017', donorId: 'U-8', donorName: 'Pedro Lim', submittedDate: '2026-12-08', status: 'Pending',
      notes: 'Alumni book drive batch #2.',
      items: [
        { title: 'Design Patterns', author: 'E. Gamma', isbn: '978-0201633610', category: 'Computing', condition: 'Good', quantity: 3 },
        { title: 'Modern Physics', author: 'R. Serway', isbn: '978-1133109754', category: 'Science', condition: 'New', quantity: 5 },
      ],
    },
    {
      id: 'D-014', donorId: 'U-7', donorName: 'Maria Santos', submittedDate: '2026-12-01', status: 'Approved',
      notes: 'Clean copies for CS & Math shelves.', reviewerNotes: 'All 4 copies inspected, labeled, and shelved.',
      items: [
        { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Computing', condition: 'New', quantity: 2 },
        { title: 'Linear Algebra Done Right', author: 'S. Axler', isbn: '978-3031410253', category: 'Mathematics', condition: 'Good', quantity: 2 },
      ],
    },
    {
      id: 'D-009', donorId: 'U-7', donorName: 'Maria Santos', submittedDate: '2026-10-05', status: 'Rejected',
      notes: 'Attic cleanout box.', reviewerNotes: 'Outdated reference editions with water damage on spines.',
      items: [
        { title: 'World Almanac 2012', author: 'S. Janssen', condition: 'Damaged', quantity: 4 },
      ],
    },
  ],

  notifications: [
    { id: 'N-1', message: 'Due date reminder: Database Systems due in 2 days', when: 'Today', targetRoute: '#/member/loans', read: false },
    { id: 'N-2', message: 'Fine of PHP 30 added', when: 'Yesterday', targetRoute: '#/member/fines', read: false },
    { id: 'N-3', message: 'Donation D-014 reviewed', when: '2 days ago', targetRoute: '#/donor/donations/D-014', read: false },
  ],

  auditLog: [
    { id: 'A-103', time: '10:15', user: 'lib.ana', action: 'Update', record: 'Book #221', changes: [{ field: 'Total copies', before: '4', after: '5' }] },
    { id: 'A-102', time: '09:50', user: 'admin', action: 'Role change', record: 'leo.c', changes: [{ field: 'Status', before: 'Active', after: 'Suspended' }] },
    { id: 'A-101', time: '09:12', user: 'lib.ana', action: 'Approve', record: 'Donation D-014', changes: [{ field: 'Status', before: 'Pending', after: 'Approved' }] },
  ],

  transactions: [
    { id: 'TX-2', time: '10:02', memberName: 'Juan D.', bookTitle: 'Database Systems', type: 'Borrow' },
    { id: 'TX-1', time: '09:41', memberName: 'Ana R.', bookTitle: 'Noli Me Tangere', type: 'Return' },
  ],

  importJobs: [
    { id: 'IMP-2', file: 'books_dec.csv', type: 'Import', rows: 120, result: 'OK' },
    { id: 'IMP-1', file: 'loans_nov.csv', type: 'Export', rows: 412, result: 'OK' },
  ],
};
