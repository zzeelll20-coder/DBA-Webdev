import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  NoticeBanner,
  PageHeader,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';

function formatOrdinal(n: number): string {
  if (n === 1) return '1st in line';
  if (n === 2) return '2nd in line';
  if (n === 3) return '3rd in line';
  return `${n}th in line`;
}

export function MyReservationsPage() {
  const { state, currentUser, service } = useLibrary();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const myRes = state.reservations.filter((r) => r.memberId === currentUser.id);

  return (
    <div className="space-y-5">
      <PageHeader
        title="My reservations"
        subtitle="You will be notified when a copy is free"
      />

      <TableCard isEmpty={myRes.length === 0} empty="You have no active reservations.">
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Queue position</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {myRes.map((res) => {
            const book = state.books.find((b) => b.id === res.bookId);
            return (
              <tr key={res.id}>
                <Td className="font-medium text-slate-900">{book?.title || res.bookId}</Td>
                <Td>{formatOrdinal(res.queuePosition)}</Td>
                <Td>
                  <StatusBadge label={res.status} />
                </Td>
                <Td className="text-right">
                  {res.status === 'Ready for pickup' ? (
                    <Button size="sm" variant="secondary" onClick={() => navigate('/member/loans')}>
                      View my loans
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => service.cancelReservation(res.id)}
                    >
                      Cancel reservation
                    </Button>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>

      <NoticeBanner tone="info">
        Reserved copies are held for 2 days after they are returned.
      </NoticeBanner>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => navigate('/member/catalog')}>
          Find more books
        </Button>
        <Button variant="secondary" onClick={() => navigate('/member/loans')}>
          Back to my loans
        </Button>
      </div>
    </div>
  );
}
