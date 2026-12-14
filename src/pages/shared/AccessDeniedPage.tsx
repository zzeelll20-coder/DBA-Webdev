import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { Button, Card, NoticeBanner, PageHeader } from '../../components/ui';
import { Role } from '../../types';

export function getHomeRouteForRole(role: Role): string {
  switch (role) {
    case 'Member':
      return '/member';
    case 'Donor':
      return '/donor';
    case 'Librarian':
      return '/librarian';
    case 'Admin':
      return '/admin';
  }
}

export function AccessDeniedPage({ attemptedPath }: { attemptedPath?: string }) {
  const { currentUser, service } = useLibrary();
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else if (currentUser) {
      navigate(getHomeRouteForRole(currentUser.role));
    } else {
      navigate('/login');
    }
  };

  const handleLogout = () => {
    service.logout();
    navigate('/login');
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader
        title="Access denied"
        subtitle="Your role does not have permission to open this page"
      />

      <Card className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-200">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-900">
              Permission required for{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-700">
                {attemptedPath || 'this route'}
              </code>
            </p>
            <p className="text-sm text-slate-600">
              You are signed in as <span className="font-medium">{currentUser?.name}</span> (Role:{' '}
              <span className="font-medium">{currentUser?.role}</span>).
            </p>
          </div>
        </div>

        <NoticeBanner tone="warning">
          Role-based access: members and donors cannot open librarian or admin pages, and librarians
          cannot open admin-only controls. This attempt has been written to the audit log.
        </NoticeBanner>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button variant="primary" onClick={handleGoBack}>
            Go back
          </Button>
          {currentUser && (
            <Button
              variant="secondary"
              onClick={() => navigate(getHomeRouteForRole(currentUser.role))}
            >
              Return to {currentUser.role} home
            </Button>
          )}
          <Button variant="ghost" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </Card>
    </div>
  );
}
