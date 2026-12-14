import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  NoticeBanner,
  PageHeader,
  StatCard,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';
import { formatShortDate } from '../../services/libraryService';

export function MemberDetailPage() {
  const { id } = useParams();
  const { state, service } = useLibrary();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<string | null>(null);

  const member = id ? service.getMemberById(id) : undefined;

  if (!member) {
    return (
      <div className="space-y-4">
        <PageHeader title="Member not found" />
        <Button variant="secondary" onClick={() => navigate('/librarian/members')}>
          Back
        </Button>
      </div>
    );
  }

  const activeLoans = service.getActiveLoansForMember(member.id);
  const unpaidTotal = service
    .getUnpaidFinesForMember(member.id)
    .reduce((sum, f) => sum + f.amount, 0);

  const handleToggleSuspend = () => {
    const res = service.toggleMemberSuspend(member.id);
    if (res.ok && res.data) {
      setFeedback(`${res.data.name} status updated to ${res.data.status}.`);
    }
  };

  const firstLoanBook = activeLoans[0]
    ? state.books.find((b) => b.id === activeLoans[0].bookId)
    : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        title={member.name}
        subtitle={`${member.memberCategory || 'Student'} · ${member.memberCode || '—'} · ${member.status}`}
        actions={<StatusBadge label={member.status} />}
      />

      {feedback && <NoticeBanner tone="info">{feedback}</NoticeBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Current loans" value={activeLoans.length} hint="Max 3 active loans" />
        <StatCard
          label="Unpaid fines"
          value={`PHP ${unpaidTotal}`}
          tone={unpaidTotal > 0 ? 'danger' : 'default'}
        />
      </div>

      <TableCard isEmpty={activeLoans.length === 0} empty="No active loans for this member.">
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Due</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {activeLoans.map((loan) => {
            const book = state.books.find((b) => b.id === loan.bookId);
            const label = loan.status === 'Overdue' ? 'Overdue' : 'On time';
            return (
              <tr key={loan.id}>
                <Td className="font-medium text-slate-900">{book?.title || loan.bookId}</Td>
                <Td className="tabular-nums">{formatShortDate(loan.dueDate)}</Td>
                <Td>
                  <StatusBadge label={label} />
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          onClick={() => navigate(`/librarian/members/${member.id}/edit`)}
        >
          Edit member
        </Button>
        <Button
          variant={member.status === 'Active' ? 'danger' : 'secondary'}
          onClick={handleToggleSuspend}
        >
          {member.status === 'Active' ? 'Suspend' : 'Activate'}
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            navigate(
              `/librarian/circulation?tab=Return${
                firstLoanBook ? `&book=${encodeURIComponent(firstLoanBook.barcode)}` : ''
              }`
            )
          }
        >
          Process return
        </Button>
        <Button variant="ghost" onClick={() => navigate('/librarian/members')}>
          Back
        </Button>
      </div>
    </div>
  );
}
