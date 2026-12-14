import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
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
  Td,
  Th,
} from '../../components/ui';
import {
  DonationApprovalResult,
  formatShortDate,
} from '../../services/libraryService';

export function DonationReviewListPage() {
  const { state } = useLibrary();
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <PageHeader title="Donation review" subtitle="Inspect donated books before adding to catalog" />

      <TableCard isEmpty={state.donations.length === 0} empty="No donations found.">
        <thead>
          <tr>
            <Th>Ref</Th>
            <Th>Donor</Th>
            <Th>Books</Th>
            <Th>Date</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {state.donations.map((don) => {
            const totalQty = don.items.reduce((s, it) => s + it.quantity, 0);
            return (
              <tr key={don.id}>
                <Td className="font-mono font-medium text-slate-900">{don.id}</Td>
                <Td>{don.donorName}</Td>
                <Td className="tabular-nums">{totalQty}</Td>
                <Td className="tabular-nums">{formatShortDate(don.submittedDate)}</Td>
                <Td>
                  <StatusBadge label={don.status} />
                </Td>
                <Td className="text-right">
                  <Button
                    size="sm"
                    variant={don.status === 'Pending' ? 'primary' : 'secondary'}
                    onClick={() => navigate(`/librarian/donations/${don.id}`)}
                  >
                    {don.status === 'Pending' ? 'Review' : 'View'}
                  </Button>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>
    </div>
  );
}

export function DonationReviewDetailPage() {
  const { id } = useParams();
  const { state, service } = useLibrary();
  const navigate = useNavigate();
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [error, setError] = useState('');

  const donation = state.donations.find((d) => d.id === id);

  if (!donation) {
    return (
      <div className="space-y-4">
        <PageHeader title="Donation not found" />
        <Button variant="secondary" onClick={() => navigate('/librarian/donations')}>
          Back
        </Button>
      </div>
    );
  }

  const handleApprove = () => {
    const res = service.approveDonation(donation.id, reviewerNotes);
    if (!res.ok || !res.data) {
      setError(res.error || 'Could not approve donation.');
      return;
    }
    navigate(`/librarian/donations/${donation.id}/approved`, { state: res.data });
  };

  const handleReject = () => {
    const res = service.rejectDonation(donation.id, reviewerNotes);
    if (!res.ok) {
      setError(res.error || 'Could not reject donation.');
      return;
    }
    navigate('/librarian/donations');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Review ${donation.id}`}
        subtitle={`Donor: ${donation.donorName} · ${formatShortDate(donation.submittedDate)}`}
        actions={<StatusBadge label={donation.status} />}
      />

      {error && <NoticeBanner tone="error">{error}</NoticeBanner>}

      {donation.notes && (
        <NoticeBanner tone="info" title="Donor notes">
          {donation.notes}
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

      {donation.status === 'Pending' ? (
        <Card className="p-5 space-y-4">
          <div className="max-w-md">
            <InputField
              label="Reviewer notes"
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="Condition verification or shelf notes…"
            />
          </div>

          <NoticeBanner tone="info">
            Approving adds these books to the catalog automatically.
          </NoticeBanner>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={handleApprove}>
              Approve &amp; add to catalog
            </Button>
            <Button variant="danger" onClick={handleReject}>
              Reject
            </Button>
            <Button variant="secondary" onClick={() => navigate('/librarian/donations')}>
              Back
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {donation.reviewerNotes && (
            <NoticeBanner tone="info" title="Reviewer notes">
              {donation.reviewerNotes}
            </NoticeBanner>
          )}
          <Button variant="secondary" onClick={() => navigate('/librarian/donations')}>
            Back
          </Button>
        </div>
      )}
    </div>
  );
}

export function DonationApprovedPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state as DonationApprovalResult | undefined;

  if (!data) {
    return (
      <div className="space-y-4">
        <PageHeader title="Donation approved" />
        <Button variant="primary" onClick={() => navigate('/librarian/donations')}>
          Back to donations
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title={`Donation ${data.donation.id} approved`}
        subtitle={`${data.booksAdded.length} books were added to the catalog`}
      />

      <TableCard>
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Author</Th>
            <Th>Copies added</Th>
            <Th>Result</Th>
          </tr>
        </thead>
        <tbody>
          {data.booksAdded.map((book) => (
            <tr key={book.id}>
              <Td className="font-medium text-slate-900">{book.title}</Td>
              <Td>{book.author}</Td>
              <Td className="tabular-nums">{book.totalCopies}</Td>
              <Td>
                <StatusBadge label="Approved" />
                <span className="ml-2 text-xs text-slate-500">Added to catalog</span>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <NoticeBanner tone="success">
        Written to the audit log: donation approved by {data.auditEntry.user}, {data.booksAdded.length} catalog records created. The donor is notified.
      </NoticeBanner>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => navigate('/librarian/catalog')}>
          View in catalog
        </Button>
        <Button variant="secondary" onClick={() => navigate('/librarian/donations')}>
          Back to donations
        </Button>
        <AuditReceiptButton auditEntry={data.auditEntry} />
      </div>
    </div>
  );
}
