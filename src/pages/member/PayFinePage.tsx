import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { Button, Card, NoticeBanner, PageHeader } from '../../components/ui';

export function PayFinePage() {
  const { id } = useParams();
  const { state, currentUser } = useLibrary();
  const navigate = useNavigate();
  const [showSlip, setShowSlip] = useState(false);

  if (!currentUser) return null;

  const fine =
    state.fines.find((f) => f.id === id) ||
    state.fines.find((f) => f.memberId === currentUser.id && f.status === 'Unpaid');

  const book = fine ? state.books.find((b) => b.id === fine.bookId) : undefined;
  const refCode = fine?.ref || 'F-2041';
  const amount = fine?.amount ?? 30;

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Pay fine" subtitle="Fines are settled at the library desk" />

      <Card className="p-5 sm:p-6 space-y-4">
        <div className="text-sm text-slate-700">
          Reference <span className="font-mono font-semibold text-slate-900">{refCode}</span> · Amount{' '}
          <span className="font-semibold text-slate-900">PHP {amount}</span>
          {book && <span className="text-slate-500"> · {book.title}</span>}
        </div>

        <NoticeBanner tone="info">
          Present your reference number at the main circulation desk. Once processed by a librarian,
          borrowing privileges are restored immediately.
        </NoticeBanner>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => setShowSlip(true)}>
            Show payment slip
          </Button>
          <Button variant="secondary" onClick={() => navigate('/member/fines')}>
            Cancel
          </Button>
        </div>
      </Card>

      {showSlip && (
        <Card className="p-5 sm:p-6 border-indigo-200 bg-indigo-50/30 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Liblib Desk Payment Slip</h2>
              <p className="text-xs text-slate-500">Present this slip to the circulation librarian</p>
            </div>
            <Button size="sm" variant="secondary" className="no-print" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-slate-200 bg-white p-3 text-xs">
            <div>
              <dt className="text-slate-500">Reference</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900">{refCode}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Member</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{currentUser.name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Member ID</dt>
              <dd className="mt-0.5 font-mono text-slate-700">{currentUser.memberCode || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount Due</dt>
              <dd className="mt-0.5 font-semibold text-rose-600">PHP {amount}</dd>
            </div>
          </dl>
        </Card>
      )}
    </div>
  );
}
