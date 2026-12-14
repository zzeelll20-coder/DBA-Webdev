import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { FINE_PER_DAY_PHP, REFERENCE_TODAY } from '../../data/seed';
import { diffDays, downloadCsv } from '../../services/libraryService';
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

export function OverdueFinesPage() {
  const { state, service } = useLibrary();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'Overdue loans' | 'Fines'>('Overdue loans');
  const [feedback, setFeedback] = useState<string | null>(null);

  const overdueLoans = state.loans.filter((l) => l.status === 'Overdue');

  const handleSendReminder = (loanId: string) => {
    const res = service.sendOverdueReminder(loanId);
    if (res.ok && res.data) {
      setFeedback(res.data);
    }
  };

  const handleRecompute = () => {
    const res = service.recomputeFines();
    setFeedback(
      `Recomputed fines at PHP ${FINE_PER_DAY_PHP}/day across ${overdueLoans.length} overdue loan(s) (${res.updatedCount} record(s) updated).`
    );
  };

  const handleExportCsv = () => {
    downloadCsv(
      'liblib_overdue_loans.csv',
      ['Member', 'Book', 'DaysLate', 'FinePHP'],
      overdueLoans.map((l) => {
        const member = state.users.find((u) => u.id === l.memberId);
        const book = state.books.find((b) => b.id === l.bookId);
        const days = Math.max(1, diffDays(REFERENCE_TODAY, l.dueDate));
        return [member?.name || l.memberId, book?.title || l.bookId, days, days * FINE_PER_DAY_PHP];
      })
    );
    setFeedback('Exported overdue_loans.csv.');
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Overdue & fines" subtitle="Track late returns and settle member balances" />

      {feedback && <NoticeBanner tone="success">{feedback}</NoticeBanner>}

      <Tabs tabs={['Overdue loans', 'Fines']} value={tab} onChange={setTab} />

      {tab === 'Overdue loans' ? (
        <div className="space-y-4">
          <TableCard isEmpty={overdueLoans.length === 0} empty="No overdue loans at the moment.">
            <thead>
              <tr>
                <Th>Member</Th>
                <Th>Book</Th>
                <Th>Days late</Th>
                <Th>Fine so far</Th>
                <Th className="text-right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {overdueLoans.map((loan) => {
                const member = state.users.find((u) => u.id === loan.memberId);
                const book = state.books.find((b) => b.id === loan.bookId);
                const daysLate = Math.max(1, diffDays(REFERENCE_TODAY, loan.dueDate));
                const amount = daysLate * FINE_PER_DAY_PHP;
                return (
                  <tr key={loan.id}>
                    <Td className="font-medium text-slate-900">{member?.name || loan.memberId}</Td>
                    <Td>{book?.title || loan.bookId}</Td>
                    <Td className="tabular-nums">{daysLate}</Td>
                    <Td className="tabular-nums font-medium text-rose-600">PHP {amount}</Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleSendReminder(loan.id)}
                        >
                          Send reminder
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/librarian/members/${loan.memberId}`)}
                        >
                          View member
                        </Button>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableCard>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={handleRecompute}>
              Recompute fines
            </Button>
            <Button variant="secondary" onClick={handleExportCsv}>
              Export CSV
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <TableCard isEmpty={state.fines.length === 0} empty="No fines recorded.">
            <thead>
              <tr>
                <Th>Member</Th>
                <Th>Book</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
                <Th className="text-right">Action</Th>
              </tr>
            </thead>
            <tbody>
              {state.fines.map((fine) => {
                const member = state.users.find((u) => u.id === fine.memberId);
                const book = state.books.find((b) => b.id === fine.bookId);
                const actionable = fine.status === 'Unpaid' || fine.status === 'Disputed';
                return (
                  <tr key={fine.id}>
                    <Td className="font-medium text-slate-900">{member?.name || fine.memberId}</Td>
                    <Td>
                      <div>{book?.title || fine.bookId}</div>
                      {fine.disputeReason && (
                        <div className="text-xs text-amber-700 mt-0.5">
                          Dispute: {fine.disputeReason}
                        </div>
                      )}
                    </Td>
                    <Td className="tabular-nums font-medium">PHP {fine.amount}</Td>
                    <Td>
                      <StatusBadge label={fine.status} />
                    </Td>
                    <Td className="text-right">
                      {actionable ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              service.markFinePaid(fine.id);
                              setFeedback(`Marked ${fine.ref} as Paid.`);
                            }}
                          >
                            Mark paid
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              service.waiveFine(fine.id);
                              setFeedback(`Waived fine ${fine.ref}.`);
                            }}
                          >
                            Waive
                          </Button>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableCard>

          <div>
            <Button variant="secondary" onClick={() => setTab('Overdue loans')}>
              Back to overdue
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
