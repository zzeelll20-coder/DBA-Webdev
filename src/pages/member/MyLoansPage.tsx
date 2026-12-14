import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  NoticeBanner,
  PageHeader,
  StatusBadge,
  TableCard,
  Tabs,
  Td,
  Th,
} from '../../components/ui';
import { formatShortDate } from '../../services/libraryService';

export function MyLoansPage() {
  const { state, currentUser, service } = useLibrary();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'Current' | 'History'>('Current');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  if (!currentUser) return null;

  const myLoans = state.loans.filter((l) => l.memberId === currentUser.id);
  const currentLoans = myLoans.filter((l) => l.status !== 'Returned');
  const historyLoans = myLoans.filter((l) => l.status === 'Returned');

  const handleRenew = (loanId: string) => {
    const res = service.renewLoan(loanId);
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Could not renew loan.' });
      return;
    }
    setFeedback({
      tone: 'success',
      text: `Loan renewed. New due date: ${formatShortDate(res.data!.dueDate)}.`,
    });
  };

  const rows = tab === 'Current' ? currentLoans : historyLoans;

  return (
    <div className="space-y-5">
      <PageHeader title="My loans" subtitle="Active checkouts and borrowing history" />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Tabs tabs={['Current', 'History']} value={tab} onChange={setTab} />

      <TableCard
        isEmpty={rows.length === 0}
        empty={tab === 'Current' ? 'You have no active loans.' : 'No past loans recorded.'}
      >
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Borrowed</Th>
            <Th>Due</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {rows.map((loan) => {
            const book = state.books.find((b) => b.id === loan.bookId);
            const fine = state.fines.find((f) => f.loanId === loan.id && f.status === 'Unpaid');
            return (
              <tr key={loan.id}>
                <Td className="font-medium text-slate-900">{book?.title || loan.bookId}</Td>
                <Td className="tabular-nums">{formatShortDate(loan.borrowedDate)}</Td>
                <Td className="tabular-nums">{formatShortDate(loan.dueDate)}</Td>
                <Td>
                  <StatusBadge label={loan.status} />
                </Td>
                <Td className="text-right">
                  {tab === 'Current' ? (
                    loan.status === 'Overdue' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          navigate(fine ? `/member/fines/pay/${fine.id}` : '/member/fines')
                        }
                      >
                        Pay fine
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => handleRenew(loan.id)}>
                        Renew
                      </Button>
                    )
                  ) : (
                    <span className="text-xs text-slate-400">
                      {loan.returnedDate ? `Returned ${formatShortDate(loan.returnedDate)}` : '—'}
                    </span>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => navigate('/member/catalog')}>
          Find more books
        </Button>
        <Button variant="secondary" onClick={() => navigate('/member/reservations')}>
          My reservations
        </Button>
      </div>
    </div>
  );
}
