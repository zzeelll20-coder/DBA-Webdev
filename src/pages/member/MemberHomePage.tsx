import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, Clock, Receipt, Search, Sparkles } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { HolidayGiftWidget } from '../../components/HolidayDecor';
import {
  BookCoverPlaceholder,
  Button,
  Card,
  InputField,
  NoticeBanner,
  PageHeader,
  StatCard,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';
import { diffDays, formatShortDate } from '../../services/libraryService';
import { REFERENCE_TODAY } from '../../data/seed';

export function MemberHomePage() {
  const { state, currentUser, service } = useLibrary();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [readingDays, setReadingDays] = useState(5);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  if (!currentUser) return null;

  const activeLoans = state.loans.filter(
    (l) => l.memberId === currentUser.id && l.status !== 'Returned'
  );
  const dueSoonLoans = activeLoans.filter(
    (l) => l.status === 'Due soon' || diffDays(l.dueDate, REFERENCE_TODAY) <= 2
  );
  const myReservations = state.reservations.filter((r) => r.memberId === currentUser.id);
  const unpaidTotal = state.fines
    .filter((f) => f.memberId === currentUser.id && (f.status === 'Unpaid' || f.status === 'Disputed'))
    .reduce((sum, f) => sum + f.amount, 0);

  const recommendedBooks = state.books
    .filter((b) => ['Database Systems', 'Noli Me Tangere', 'Intro to Algorithms'].includes(b.title))
    .slice(0, 3);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/member/catalog${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  const handleRenew = (loanId: string) => {
    const res = service.renewLoan(loanId);
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Cannot renew loan.' });
      return;
    }
    setFeedback({ tone: 'success', text: `Loan renewed. New due date: ${formatShortDate(res.data!.dueDate)}.` });
  };

  const firstName = currentUser.name.split(' ')[0];
  const challengeGoal = 10;
  const challengePct = Math.min(100, Math.round((readingDays / challengeGoal) * 100));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${firstName}`}
        subtitle={`Member · ${currentUser.memberCategory || 'Student'}${currentUser.memberCode ? ` · ${currentUser.memberCode}` : ''}`}
      />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Books on loan"
          value={activeLoans.length}
          hint="Max 3 active loans"
          icon={<BookOpen className="h-4 w-4" />}
          onClick={() => navigate('/member/loans')}
        />
        <StatCard
          label="Due soon"
          value={dueSoonLoans.length}
          hint="Within 2 days"
          tone={dueSoonLoans.length > 0 ? 'warning' : 'default'}
          icon={<Clock className="h-4 w-4" />}
          onClick={() => navigate('/member/loans')}
        />
        <StatCard
          label="Unpaid fines"
          value={`PHP ${unpaidTotal}`}
          hint={unpaidTotal > 0 ? 'Settle at library desk' : 'All clear'}
          tone={unpaidTotal > 0 ? 'danger' : 'default'}
          icon={<Receipt className="h-4 w-4" />}
          onClick={() => navigate('/member/fines')}
        />
        <StatCard
          label="Find books"
          value="Search"
          hint="Browse library catalog"
          tone="accent"
          icon={<Search className="h-4 w-4" />}
          onClick={() => navigate('/member/catalog')}
        />
      </div>

      {/* Quick Catalog Search */}
      <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <InputField
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search catalog by title, author, or ISBN…"
          />
        </div>
        <Button type="submit" variant="primary">
          <Search className="h-4 w-4" />
          Search catalog
        </Button>
      </form>

      <HolidayGiftWidget role="Member" />

      {/* Main 2-column bento layout to eliminate deadspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Due soon table */}
          <section className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Due soon</h2>
            <TableCard isEmpty={dueSoonLoans.length === 0} empty="No books due soon.">
              <thead>
                <tr>
                  <Th>Title</Th>
                  <Th>Due</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {dueSoonLoans.map((loan) => {
                  const book = state.books.find((b) => b.id === loan.bookId);
                  const days = diffDays(loan.dueDate, REFERENCE_TODAY);
                  const label =
                    loan.status === 'Overdue'
                      ? 'Overdue'
                      : days === 2
                        ? 'Due in 2 days'
                        : days <= 0
                          ? 'Due today'
                          : `Due in ${days}d`;
                  return (
                    <tr key={loan.id}>
                      <Td className="font-medium text-slate-900">{book?.title || loan.bookId}</Td>
                      <Td className="tabular-nums">{formatShortDate(loan.dueDate)}</Td>
                      <Td>
                        <StatusBadge label={loan.status === 'Overdue' ? 'Overdue' : 'Due soon'} />
                        <span className="ml-2 text-xs text-slate-500">{label}</span>
                      </Td>
                      <Td className="text-right">
                        {loan.status === 'Overdue' ? (
                          <Button size="sm" variant="secondary" onClick={() => navigate('/member/fines')}>
                            Pay fine
                          </Button>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => handleRenew(loan.id)}>
                            Renew
                          </Button>
                        )}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </TableCard>
          </section>

          {/* Recommended */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recommended</h2>
              <Button size="sm" variant="ghost" onClick={() => navigate('/member/catalog')}>
                Browse all →
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recommendedBooks.map((book) => (
                <Card
                  key={book.id}
                  className="p-3.5 flex flex-col justify-between gap-3 hover:border-emerald-300 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <BookCoverPlaceholder title={book.title} category={book.category} compact />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">{book.title}</div>
                      <div className="text-xs text-slate-500 truncate">{book.author}</div>
                      <div className="mt-1 text-[11px] font-medium text-emerald-700 tabular-nums">
                        {book.availableCopies} / {book.totalCopies} available
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/member/catalog/${book.id}`)}
                  >
                    {book.title}
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Interactive Winter Reading Challenge & Reservations */}
        <div className="space-y-4">
          <Card className="p-5 space-y-3 border-emerald-200/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Winter Reading Challenge
              </div>
              <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                {readingDays} / {challengeGoal} days
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Read 10 days this December to earn a festive library bookmark at the desk!
            </p>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-rose-500 transition-all duration-300"
                style={{ width: `${challengePct}%` }}
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Button
                size="sm"
                variant="primary"
                onClick={() => setReadingDays((d) => Math.min(challengeGoal, d + 1))}
                disabled={readingDays >= challengeGoal}
              >
                {readingDays >= challengeGoal ? 'Goal reached! 🎉' : 'Log reading day'}
              </Button>
              {readingDays > 0 && (
                <Button size="sm" variant="ghost" onClick={() => setReadingDays(0)}>
                  Reset
                </Button>
              )}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">My reservations</h3>
              <Button size="sm" variant="ghost" onClick={() => navigate('/member/reservations')}>
                Open
              </Button>
            </div>
            {myReservations.length === 0 ? (
              <p className="text-xs text-slate-500">No active reservations.</p>
            ) : (
              <ul className="space-y-2">
                {myReservations.map((res) => {
                  const book = state.books.find((b) => b.id === res.bookId);
                  return (
                    <li
                      key={res.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-slate-900 truncate">
                        {book?.title || res.bookId}
                      </span>
                      <StatusBadge label={res.status} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <div className="rounded-xl p-4 space-y-2 bg-emerald-900 text-white border border-emerald-950 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <Calendar className="h-3.5 w-3.5" />
              Holiday Library Hours
            </div>
            <p className="text-xs text-emerald-100 leading-relaxed">
              Dec 14–23: 8:00 AM – 6:00 PM. Returns slot stays open 24/7 at the main lobby.
            </p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate('/admin')}
              className="mt-1 w-full bg-white/15 border-white/25 text-white hover:bg-white/25"
            >
              Demo: try an admin-only page
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
