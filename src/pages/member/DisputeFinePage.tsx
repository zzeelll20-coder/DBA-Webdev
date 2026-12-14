import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  NoticeBanner,
  PageHeader,
  SelectField,
  TextareaField,
} from '../../components/ui';

export function DisputeFinePage() {
  const { id } = useParams();
  const { state, currentUser, service } = useLibrary();
  const navigate = useNavigate();

  const unpaidFines = currentUser
    ? state.fines.filter((f) => f.memberId === currentUser.id && f.status === 'Unpaid')
    : [];

  const [selectedFineId, setSelectedFineId] = useState(id || unpaidFines[0]?.id || '');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFineId) {
      setFeedback({ tone: 'error', text: 'No unpaid fine selected to dispute.' });
      return;
    }
    const res = service.disputeFine(selectedFineId, reason);
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Could not submit dispute.' });
      return;
    }
    setFeedback({
      tone: 'success',
      text: `Dispute for ${res.data!.ref} sent to the librarian for review.`,
    });
    setReason('');
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Dispute a fine" subtitle="Submit a fine review request to the librarian" />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectField
            label="Fine"
            value={selectedFineId}
            onChange={(e) => setSelectedFineId(e.target.value)}
            disabled={unpaidFines.length === 0}
          >
            {unpaidFines.length === 0 ? (
              <option value="">No unpaid fines available</option>
            ) : (
              unpaidFines.map((fine) => {
                const book = state.books.find((b) => b.id === fine.bookId);
                return (
                  <option key={fine.id} value={fine.id}>
                    {book?.title || fine.bookId} – PHP {fine.amount} ({fine.ref})
                  </option>
                );
              })
            )}
          </SelectField>

          <TextareaField
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this fine should be reviewed or waived (e.g. returned before desk closing)…"
          />

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" variant="primary" disabled={unpaidFines.length === 0}>
              Send to librarian
            </Button>
            <Button variant="secondary" onClick={() => navigate('/member/fines')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
