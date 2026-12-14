import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { AuditReceiptButton } from '../../components/AuditReceiptButton';
import {
  Button,
  Card,
  InputField,
  NoticeBanner,
  PageHeader,
  StatusBadge,
  TableCard,
  Tabs,
  Td,
  Th,
} from '../../components/ui';
import {
  BorrowSuccessData,
  ReturnSuccessData,
  formatShortDate,
} from '../../services/libraryService';

export function CirculationPage() {
  const { state, currentUser, service } = useLibrary();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'Return' ? 'Return' : 'Borrow';
  const [tab, setTab] = useState<'Borrow' | 'Return'>(initialTab);

  // Borrow state
  const [memberQuery, setMemberQuery] = useState('2020-0891');
  const [bookQuery, setBookQuery] = useState('978-0133970777');
  const [simulateLastCopyLock, setSimulateLastCopyLock] = useState(false);
  const [borrowError, setBorrowError] = useState('');

  // Return state
  const [returnQuery, setReturnQuery] = useState(searchParams.get('book') || 'LIB-0221');
  const [returnError, setReturnError] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    const b = searchParams.get('book');
    if (t === 'Return') setTab('Return');
    if (b) setReturnQuery(b);
  }, [searchParams]);

  const handleTabChange = (next: 'Borrow' | 'Return') => {
    setTab(next);
    setBorrowError('');
    setReturnError('');
    setSearchParams(next === 'Return' ? { tab: 'Return' } : {});
  };

  const handleBorrowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBorrowError('');
    const res = service.borrowBook({
      memberQuery,
      bookQuery,
      simulateLastCopyLock,
    });
    if (!res.ok || !res.data) {
      setBorrowError(res.error || 'Checkout failed.');
      return;
    }
    navigate('/librarian/circulation/loan-recorded', { state: res.data });
  };

  // Lookup matching active loan for Return tab
  const matchedBook = service.findBookByQuery(returnQuery);
  const matchedLoan = matchedBook
    ? state.loans.find((l) => l.bookId === matchedBook.id && l.status !== 'Returned')
    : state.loans.find((l) => l.id.toLowerCase() === returnQuery.trim().toLowerCase() && l.status !== 'Returned');
  const matchedMember = matchedLoan
    ? state.users.find((u) => u.id === matchedLoan.memberId)
    : undefined;

  const handleReturn = (simulateOverdueDays = 0) => {
    setReturnError('');
    const res = service.returnBook({
      loanId: matchedLoan?.id,
      bookQuery: returnQuery,
      simulateOverdueDays,
    });
    if (!res.ok || !res.data) {
      setReturnError(res.error || 'Return failed.');
      return;
    }
    navigate('/librarian/circulation/return-recorded', { state: res.data });
  };

  const applyPreset = (
    m: string,
    b: string,
    lock = false
  ) => {
    setMemberQuery(m);
    setBookQuery(b);
    setSimulateLastCopyLock(lock);
    setBorrowError('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Borrow / Return"
        subtitle={`Desk operator: ${currentUser?.name}`}
      />

      <Tabs tabs={['Borrow', 'Return']} value={tab} onChange={handleTabChange} />

      {tab === 'Borrow' ? (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            {borrowError && <NoticeBanner tone="error">{borrowError}</NoticeBanner>}

            <form onSubmit={handleBorrowSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Member ID"
                  value={memberQuery}
                  onChange={(e) => setMemberQuery(e.target.value)}
                  placeholder="2021-0044"
                />
                <InputField
                  label="Book barcode / ISBN"
                  value={bookQuery}
                  onChange={(e) => setBookQuery(e.target.value)}
                  placeholder="978-0133970777 or LIB-0221"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateLastCopyLock}
                  onChange={(e) => setSimulateLastCopyLock(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Simulate last-copy lock conflict (concurrent checkout)
              </label>

              <NoticeBanner tone="info">
                System checks: member active, under 3 loans, no blocking fines, and a copy is available (the last copy is locked so two people cannot borrow it at once).
              </NoticeBanner>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" variant="primary">
                  Confirm borrow
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setMemberQuery('');
                    setBookQuery('');
                    setBorrowError('');
                    setSimulateLastCopyLock(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>

            {/* Quick scenario testers for rules & error states */}
            <div className="border-t border-slate-100 pt-3">
              <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400 mb-2">
                Quick test presets (rules &amp; inline error states)
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="ghost" onClick={() => applyPreset('2020-0891', '978-0133970777', false)}>
                  Eligible (Marco)
                </Button>
                <Button size="sm" variant="ghost" onClick={() => applyPreset('2022-0310', '978-0133970777', false)}>
                  Suspended (Leo)
                </Button>
                <Button size="sm" variant="ghost" onClick={() => applyPreset('2023-0118', '978-0133970777', false)}>
                  Limit 3/3 (Clara)
                </Button>
                <Button size="sm" variant="ghost" onClick={() => applyPreset('2021-0044', '978-0133970777', false)}>
                  Blocking fine (Juan)
                </Button>
                <Button size="sm" variant="ghost" onClick={() => applyPreset('2020-0891', '978-0262046305', false)}>
                  0 copies left
                </Button>
                <Button size="sm" variant="ghost" onClick={() => applyPreset('2020-0891', '978-9715690317', true)}>
                  Last copy locked
                </Button>
              </div>
            </div>
          </Card>

          <section className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Recent transactions</h2>
            <TableCard isEmpty={state.transactions.length === 0}>
              <thead>
                <tr>
                  <Th>Time</Th>
                  <Th>Member</Th>
                  <Th>Book</Th>
                  <Th>Type</Th>
                </tr>
              </thead>
              <tbody>
                {state.transactions.slice(0, 6).map((tx) => (
                  <tr key={tx.id}>
                    <Td className="tabular-nums text-slate-500">{tx.time}</Td>
                    <Td className="font-medium text-slate-900">{tx.memberName}</Td>
                    <Td>{tx.bookTitle}</Td>
                    <Td>
                      <StatusBadge label={tx.type} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          </section>
        </div>
      ) : (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            {returnError && <NoticeBanner tone="error">{returnError}</NoticeBanner>}

            <div className="max-w-md">
              <InputField
                label="Book barcode / ISBN"
                value={returnQuery}
                onChange={(e) => setReturnQuery(e.target.value)}
                placeholder="LIB-0221 or Database Systems"
              />
            </div>

            <TableCard
              isEmpty={!matchedLoan}
              empty="No active loan matched. Try LIB-0221 (Database Systems), LIB-0104 (Economics), or LIB-0103 (Algorithms)."
            >
              <thead>
                <tr>
                  <Th>Book</Th>
                  <Th>Member</Th>
                  <Th>Due</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {matchedLoan && matchedBook && (
                  <tr>
                    <Td className="font-medium text-slate-900">{matchedBook.title}</Td>
                    <Td>{matchedMember?.name || matchedLoan.memberId}</Td>
                    <Td className="tabular-nums">{formatShortDate(matchedLoan.dueDate)}</Td>
                    <Td>
                      <StatusBadge
                        label={matchedLoan.status === 'Overdue' ? 'Overdue' : 'On time'}
                      />
                    </Td>
                  </tr>
                )}
              </tbody>
            </TableCard>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                disabled={!matchedLoan}
                onClick={() => handleReturn(0)}
              >
                Confirm return
              </Button>
              <Button
                variant="secondary"
                disabled={!matchedLoan}
                onClick={() => handleReturn(3)}
              >
                Return overdue (adds fine)
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export function LoanRecordedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state as BorrowSuccessData | undefined;

  if (!data) {
    return (
      <div className="space-y-4">
        <PageHeader title="Loan recorded" />
        <Button variant="primary" onClick={() => navigate('/librarian/circulation')}>
          Back to Borrow / Return
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Loan recorded"
        subtitle={`${data.book.title} to ${data.member.name} · Due ${formatShortDate(data.loan.dueDate)}`}
      />

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900">Inventory updated automatically</h2>
        <TableCard>
          <thead>
            <tr>
              <Th>Book</Th>
              <Th>Copies available before</Th>
              <Th>Copies available after</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td className="font-medium text-slate-900">{data.book.title}</Td>
              <Td className="tabular-nums">
                {data.copiesBefore} / {data.book.totalCopies}
              </Td>
              <Td className="tabular-nums font-semibold text-indigo-700">
                {data.copiesAfter} / {data.book.totalCopies}
              </Td>
            </tr>
          </tbody>
        </TableCard>
      </section>

      <NoticeBanner tone="success">
        Written to the audit log: loan created by {data.auditEntry.user} at {data.auditEntry.time}.
      </NoticeBanner>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => navigate('/librarian/circulation')}>
          Borrow another
        </Button>
        <AuditReceiptButton auditEntry={data.auditEntry} />
        <Button variant="secondary" onClick={() => navigate('/librarian/catalog')}>
          Open catalog
        </Button>
      </div>
    </div>
  );
}

export function ReturnRecordedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state as ReturnSuccessData | undefined;

  if (!data) {
    return (
      <div className="space-y-4">
        <PageHeader title="Return recorded" />
        <Button variant="primary" onClick={() => navigate('/librarian/circulation?tab=Return')}>
          Back to Borrow / Return
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Return recorded"
        subtitle={
          data.fineAdded
            ? `${data.book.title} from ${data.member.name} · Returned overdue (PHP ${data.fineAdded.amount} fine added)`
            : `${data.book.title} from ${data.member.name} · Returned on time`
        }
      />

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900">Inventory updated automatically</h2>
        <TableCard>
          <thead>
            <tr>
              <Th>Book</Th>
              <Th>Copies available before</Th>
              <Th>Copies available after</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td className="font-medium text-slate-900">{data.book.title}</Td>
              <Td className="tabular-nums">
                {data.copiesBefore} / {data.book.totalCopies}
              </Td>
              <Td className="tabular-nums font-semibold text-emerald-700">
                {data.copiesAfter} / {data.book.totalCopies}
              </Td>
            </tr>
          </tbody>
        </TableCard>
      </section>

      {data.promotedReservation && (
        <NoticeBanner tone="info" title="Reservation queue updated">
          First waiting reservation ({data.promotedReservation.id}) is now marked Ready for pickup.
        </NoticeBanner>
      )}

      <NoticeBanner tone="success">
        Written to the audit log: return processed by {data.auditEntry.user} at {data.auditEntry.time}. If anyone is waiting, the first reservation is marked ready.
      </NoticeBanner>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => navigate('/librarian/circulation?tab=Return')}>
          Return another
        </Button>
        <AuditReceiptButton auditEntry={data.auditEntry} />
        <Button variant="secondary" onClick={() => navigate('/librarian')}>
          Back to dashboard
        </Button>
      </div>
    </div>
  );
}
