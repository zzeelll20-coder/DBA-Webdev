import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  BookCoverPlaceholder,
  Button,
  Card,
  NoticeBanner,
  PageHeader,
  StatusBadge,
} from '../../components/ui';
import { formatShortDate } from '../../services/libraryService';

export function BookDetailPage() {
  const { id } = useParams();
  const { currentUser, service } = useLibrary();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const book = id ? service.getBookById(id) : undefined;

  if (!book) {
    return (
      <div className="space-y-4">
        <PageHeader title="Book not found" />
        <Button variant="secondary" onClick={() => navigate('/member/catalog')}>
          Back to results
        </Button>
      </div>
    );
  }

  const handleBorrow = () => {
    if (!currentUser) return;
    const res = service.borrowBook({ memberQuery: currentUser.id, bookQuery: book.id });
    if (!res.ok || !res.data) {
      setFeedback({ tone: 'error', text: res.error || 'Could not borrow book.' });
      return;
    }
    setFeedback({
      tone: 'success',
      text: `Borrowed "${book.title}". Due ${formatShortDate(res.data.loan.dueDate)}. Copies available: ${res.data.copiesAfter} of ${book.totalCopies}.`,
    });
  };

  const handleReserve = () => {
    if (!currentUser) return;
    const res = service.reserveBook(currentUser.id, book.id);
    if (!res.ok || !res.data) {
      setFeedback({ tone: 'error', text: res.error || 'Could not reserve book.' });
      return;
    }
    setFeedback({
      tone: 'success',
      text: `Reservation placed (${res.data.status} · queue #${res.data.queuePosition}).`,
    });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title={book.title}
        subtitle={`by ${book.author} · ISBN ${book.isbn}`}
      />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <BookCoverPlaceholder title={book.title} category={book.category} shelf={book.shelf} />

          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={book.availableCopies > 0 ? 'Available' : 'Waiting'} />
              {book.isNewDonation && book.donationRef && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 border border-indigo-200">
                  new, from {book.donationRef}
                </span>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Category</dt>
                <dd className="font-medium text-slate-900">{book.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Shelf</dt>
                <dd className="font-medium font-mono text-slate-900">{book.shelf}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Copies available</dt>
                <dd className="font-medium tabular-nums text-slate-900">
                  {book.availableCopies} of {book.totalCopies}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Barcode</dt>
                <dd className="font-medium font-mono text-slate-700">{book.barcode}</dd>
              </div>
            </dl>

            <NoticeBanner tone="info">
              Loan period 7 days · max 3 books · PHP 10 fine per overdue day
            </NoticeBanner>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button variant="primary" onClick={handleBorrow}>
                Borrow this book
              </Button>
              <Button variant="secondary" onClick={handleReserve}>
                Reserve
              </Button>
              <Button variant="ghost" onClick={() => navigate('/member/catalog')}>
                Back to results
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
