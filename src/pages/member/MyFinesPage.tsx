import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { Button, PageHeader, StatusBadge, TableCard, Td, Th } from '../../components/ui';

export function MyFinesPage() {
  const { state, currentUser } = useLibrary();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const myFines = state.fines.filter((f) => f.memberId === currentUser.id);
  const unpaidTotal = myFines
    .filter((f) => f.status === 'Unpaid' || f.status === 'Disputed')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-5">
      <PageHeader title="My fines" subtitle={`Unpaid total: PHP ${unpaidTotal}`} />

      <TableCard isEmpty={myFines.length === 0} empty="You have no fines on record.">
        <thead>
          <tr>
            <Th>Book</Th>
            <Th>Days late</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {myFines.map((fine) => {
            const book = state.books.find((b) => b.id === fine.bookId);
            return (
              <tr key={fine.id}>
                <Td className="font-medium text-slate-900">{book?.title || fine.bookId}</Td>
                <Td className="tabular-nums">{fine.daysLate}</Td>
                <Td className="tabular-nums font-medium">PHP {fine.amount}</Td>
                <Td>
                  <StatusBadge label={fine.status} />
                </Td>
                <Td className="text-right">
                  {fine.status === 'Unpaid' ? (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => navigate(`/member/fines/pay/${fine.id}`)}
                    >
                      Pay at desk
                    </Button>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => navigate('/member/fines/dispute')}>
          Dispute a fine
        </Button>
        <Button variant="ghost" onClick={() => navigate('/member/loans')}>
          Back
        </Button>
      </div>
    </div>
  );
}
