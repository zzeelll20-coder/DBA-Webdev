import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { Button, PageHeader, StatusBadge, TableCard, Td, Th } from '../../components/ui';
import { formatShortDate } from '../../services/libraryService';

export function MyDonationsPage() {
  const { state, currentUser } = useLibrary();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const myDonations = state.donations.filter((d) => d.donorId === currentUser.id);

  return (
    <div className="space-y-5">
      <PageHeader title="My donations" subtitle="Track submissions and review status" />

      <TableCard isEmpty={myDonations.length === 0} empty="No donations submitted yet.">
        <thead>
          <tr>
            <Th>Ref</Th>
            <Th>Date</Th>
            <Th>Books</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {myDonations.map((don) => {
            const totalQty = don.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <tr key={don.id}>
                <Td className="font-mono font-medium text-slate-900">{don.id}</Td>
                <Td className="tabular-nums">{formatShortDate(don.submittedDate)}</Td>
                <Td className="tabular-nums">{totalQty}</Td>
                <Td>
                  <StatusBadge label={don.status} />
                </Td>
                <Td className="text-right">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/donor/donations/${don.id}`)}
                  >
                    View
                  </Button>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>

      <div>
        <Button variant="primary" onClick={() => navigate('/donor/donate')}>
          New donation
        </Button>
      </div>
    </div>
  );
}
