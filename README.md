# Liblib — Library Management Front End

High-fidelity React + TypeScript + Vite front-end prototype of **Liblib**, backed by a seeded in-memory mock service layer so a REST/GraphQL API can replace it cleanly later.

## Run Steps

```bash
npm install
npm run dev
```

Build production bundle:

```bash
npm run build
```

On `/login`, use any of the four role buttons (**Log in as Member / Donor / Librarian / Admin**) to preview each workspace immediately.

## Routes per Role

- **Auth & Shared (all roles)**: `/login`, `/register`, `/forgot-password`, `/notifications`, `/profile`, `/change-password`, `/access-denied`
- **Member**: `/member`, `/member/catalog`, `/member/catalog/:id`, `/member/loans`, `/member/reservations`, `/member/fines`, `/member/fines/pay/:id?`, `/member/fines/dispute/:id?`
- **Donor**: `/donor`, `/donor/donate`, `/donor/donations`, `/donor/donations/:id`
- **Librarian** *(also accessible by Admin)*: `/librarian`, `/librarian/catalog`, `/librarian/books/new`, `/librarian/books/:id/edit`, `/librarian/members`, `/librarian/members/new`, `/librarian/members/:id`, `/librarian/members/:id/edit`, `/librarian/circulation`, `/librarian/circulation/loan-recorded`, `/librarian/circulation/return-recorded`, `/librarian/overdue`, `/librarian/donations`, `/librarian/donations/:id`, `/librarian/donations/:id/approved`, `/librarian/import-export`, `/librarian/import-export/preview`
- **Admin only**: `/admin`, `/admin/users`, `/admin/users/new`, `/admin/users/:id/edit`, `/admin/reports`, `/admin/audit`, `/admin/audit/:id`

## Mock Service Functions (`src/services/libraryService.ts`)

- **Auth & Profile**: `loginAsRole`, `logout`, `registerAccount`, `requestPasswordReset`, `updateProfile`, `changePassword`
- **Notifications & RBAC**: `getNotificationsForCurrentRole`, `markNotificationRead`, `markAllNotificationsRead`, `logAccessDenied`
- **Catalog**: `getBookCategories`, `getBookById`, `saveBook`, `deleteBook` *(enforces active-loan delete block)*
- **Members & Users**: `getMembers`, `getMemberById`, `getActiveLoansForMember`, `getUnpaidFinesForMember`, `saveMember`, `toggleMemberSuspend`, `saveUserAccount`, `resetUserPassword`
- **Circulation & Reservations**: `findMemberByQuery`, `findBookByQuery`, `borrowBook` *(enforces active status, max 3 loans, zero blocking fines, copy availability, and last-copy lock)*, `returnBook` *(updates copies, assesses PHP 10/day overdue fine, promotes first waiting reservation)*, `renewLoan`, `reserveBook`, `cancelReservation`
- **Overdue & Fines**: `disputeFine`, `markFinePaid`, `waiveFine`, `recomputeFines`, `sendOverdueReminder`
- **Donations**: `submitDonation`, `cancelDonation`, `approveDonation` *(auto-creates tagged catalog records + notifies donor)*, `rejectDonation`
- **Import / Export & Reports**: `buildSampleImportPreview`, `commitImportRows`, `exportLibraryCsv`, `getReportData`
