import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import { formatShortDate } from '../../services/libraryService';

export function DonationDetailPage() {
  const { id } = useParams();
  const { state, service } = useLibrary();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<string | null>(null);

  const donation = state.donations.find((d) => d.id === id);

  if (!donation) {
    return (
      <div className="space-y-4">
        <PageHeader title="Donation not found" />
        <Button variant="secondary" onClick={() => navigate('/donor/donations')}>
          Back
        </Button>
      </div>
    );
  }

  const handleCancelDonation = () => {
    const res = service.cancelDonation(donation.id);
    if (res.ok) {
      setFeedback(`Donation ${donation.id} has been cancelled.`);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Donation ${donation.id}`}
        subtitle={`Submitted ${formatShortDate(donation.submittedDate)}`}
        actions={<StatusBadge label={donation.status} />}
      />

      {feedback && <NoticeBanner tone="info">{feedback}</NoticeBanner>}

      {donation.notes && (
        <NoticeBanner tone="info" title="Your submission note">
          {donation.notes}
        </NoticeBanner>
      )}

      {donation.reviewerNotes && (
        <NoticeBanner
          tone={donation.status === 'Approved' ? 'success' : 'warning'}
          title="Librarian review notes"
        >
          {donation.reviewerNotes}
        </NoticeBanner>
      )}

      <TableCard>
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Author</Th>
            <Th>Condition</Th>
            <Th>Qty</Th>
          </tr>
        </thead>
        <tbody>
          {donation.items.map((item, idx) => (
            <tr key={idx}>
              <Td className="font-medium text-slate-900">{item.title}</Td>
              <Td>{item.author}</Td>
              <Td>{item.condition}</Td>
              <Td className="tabular-nums">{item.quantity}</Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        {donation.status === 'Pending' && (
          <Button variant="danger" onClick={handleCancelDonation}>
            Cancel donation
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate('/donor/donations')}>
          Back
        </Button>
      </div>
    </div>
  );
}
