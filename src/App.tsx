import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LibraryProvider, useLibrary } from './context/AppContext';
import { AppShell, RequireRole } from './components/AppShell';
import { GooeyMediaWidget, PersistentMusicPlayer } from './components/HolidayEffects';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ProfilePage } from './pages/shared/ProfilePage';
import { ChangePasswordPage } from './pages/shared/ChangePasswordPage';
import { AccessDeniedPage, getHomeRouteForRole } from './pages/shared/AccessDeniedPage';
import { MemberHomePage } from './pages/member/MemberHomePage';
import { MemberCatalogPage } from './pages/member/MemberCatalogPage';
import { BookDetailPage } from './pages/member/BookDetailPage';
import { MyLoansPage } from './pages/member/MyLoansPage';
import { MyReservationsPage } from './pages/member/MyReservationsPage';
import { MyFinesPage } from './pages/member/MyFinesPage';
import { PayFinePage } from './pages/member/PayFinePage';
import { DisputeFinePage } from './pages/member/DisputeFinePage';
import { DonorHomePage } from './pages/donor/DonorHomePage';
import { SubmitDonationPage } from './pages/donor/SubmitDonationPage';
import { MyDonationsPage } from './pages/donor/MyDonationsPage';
import { DonationDetailPage } from './pages/donor/DonationDetailPage';
import { LibrarianDashboardPage } from './pages/librarian/LibrarianDashboardPage';
import { LibrarianCatalogPage } from './pages/librarian/LibrarianCatalogPage';
import { BookFormPage } from './pages/librarian/BookFormPage';
import { MembersListPage } from './pages/librarian/MembersListPage';
import { MemberFormPage } from './pages/librarian/MemberFormPage';
import { MemberDetailPage } from './pages/librarian/MemberDetailPage';
import {
  CirculationPage,
  LoanRecordedPage,
  ReturnRecordedPage,
} from './pages/librarian/CirculationPage';
import { OverdueFinesPage } from './pages/librarian/OverdueFinesPage';
import {
  DonationApprovedPage,
  DonationReviewDetailPage,
  DonationReviewListPage,
} from './pages/librarian/DonationReviewPages';
import {
  ImportExportPage,
  ImportPreviewPage,
} from './pages/librarian/ImportExportPages';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { UserFormPage, UsersRolesPage } from './pages/admin/UsersRolesPages';
import { ReportsPage } from './pages/admin/ReportsPage';
import { AuditEntryPage, AuditLogPage } from './pages/admin/AuditLogPages';

function RootRedirect() {
  const { currentUser } = useLibrary();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
}

export function App() {
  return (
    <LibraryProvider>
      <PersistentMusicPlayer />
      <GooeyMediaWidget />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Authenticated Shell */}
          <Route element={<AppShell />}>
            {/* Shared logged-in pages */}
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route path="/access-denied" element={<AccessDeniedPage />} />

            {/* Member routes */}
            <Route element={<RequireRole allowed={['Member']} />}>
              <Route path="/member" element={<MemberHomePage />} />
              <Route path="/member/catalog" element={<MemberCatalogPage />} />
              <Route path="/member/catalog/:id" element={<BookDetailPage />} />
              <Route path="/member/loans" element={<MyLoansPage />} />
              <Route path="/member/reservations" element={<MyReservationsPage />} />
              <Route path="/member/fines" element={<MyFinesPage />} />
              <Route path="/member/fines/pay/:id" element={<PayFinePage />} />
              <Route path="/member/fines/pay" element={<PayFinePage />} />
              <Route path="/member/fines/dispute/:id" element={<DisputeFinePage />} />
              <Route path="/member/fines/dispute" element={<DisputeFinePage />} />
            </Route>

            {/* Donor routes */}
            <Route element={<RequireRole allowed={['Donor']} />}>
              <Route path="/donor" element={<DonorHomePage />} />
              <Route path="/donor/donate" element={<SubmitDonationPage />} />
              <Route path="/donor/donations" element={<MyDonationsPage />} />
              <Route path="/donor/donations/:id" element={<DonationDetailPage />} />
            </Route>

            {/* Librarian + Admin routes */}
            <Route element={<RequireRole allowed={['Librarian', 'Admin']} />}>
              <Route path="/librarian" element={<LibrarianDashboardPage />} />
              <Route path="/librarian/catalog" element={<LibrarianCatalogPage />} />
              <Route path="/librarian/books/new" element={<BookFormPage />} />
              <Route path="/librarian/books/:id/edit" element={<BookFormPage />} />
              <Route path="/librarian/members" element={<MembersListPage />} />
              <Route path="/librarian/members/new" element={<MemberFormPage />} />
              <Route path="/librarian/members/:id" element={<MemberDetailPage />} />
              <Route path="/librarian/members/:id/edit" element={<MemberFormPage />} />
              <Route path="/librarian/circulation" element={<CirculationPage />} />
              <Route path="/librarian/circulation/loan-recorded" element={<LoanRecordedPage />} />
              <Route path="/librarian/circulation/return-recorded" element={<ReturnRecordedPage />} />
              <Route path="/librarian/overdue" element={<OverdueFinesPage />} />
              <Route path="/librarian/donations" element={<DonationReviewListPage />} />
              <Route path="/librarian/donations/:id" element={<DonationReviewDetailPage />} />
              <Route path="/librarian/donations/:id/approved" element={<DonationApprovedPage />} />
              <Route path="/librarian/import-export" element={<ImportExportPage />} />
              <Route path="/librarian/import-export/preview" element={<ImportPreviewPage />} />
            </Route>

            {/* Admin-only routes */}
            <Route element={<RequireRole allowed={['Admin']} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<UsersRolesPage />} />
              <Route path="/admin/users/new" element={<UserFormPage />} />
              <Route path="/admin/users/:id/edit" element={<UserFormPage />} />
              <Route path="/admin/reports" element={<ReportsPage />} />
              <Route path="/admin/audit" element={<AuditLogPage />} />
              <Route path="/admin/audit/:id" element={<AuditEntryPage />} />
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LibraryProvider>
  );
}

export default App;
