import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, BookOpen, Gift, Library } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { WEEKLY_LOANS_DATA } from '../../data/seed';
import {
  Button,
  Card,
  PageHeader,
  StatCard,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';

export function LibrarianDashboardPage() {
  const { state } = useLibrary();
  const navigate = useNavigate();

  const activeLoans = state.loans.filter((l) => l.status !== 'Returned');
  const overdueLoans = activeLoans.filter((l) => l.status === 'Overdue');
  const pendingDonations = state.donations.filter((d) => d.status === 'Pending');
  const lowStockBooks = state.books.filter((b) => b.availableCopies <= 1);

  return (
    <div className="space-y-6">
      <PageHeader title="Librarian dashboard" subtitle="Daily circulation, catalog, and reviews" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Books on loan"
          value={activeLoans.length}
          hint="412 this term"
          icon={<BookOpen className="h-4 w-4" />}
          onClick={() => navigate('/librarian/circulation')}
        />
        <StatCard
          label="Overdue"
          value={overdueLoans.length}
          hint="PHP 10/day fine"
          tone={overdueLoans.length > 0 ? 'danger' : 'default'}
          icon={<AlertTriangle className="h-4 w-4" />}
          onClick={() => navigate('/librarian/overdue')}
        />
        <StatCard
          label="Donations to review"
          value={pendingDonations.length}
          tone={pendingDonations.length > 0 ? 'warning' : 'default'}
          icon={<Gift className="h-4 w-4" />}
          onClick={() => navigate('/librarian/donations')}
        />
        <StatCard
          label="Titles in catalog"
          value={state.books.length}
          tone="accent"
          icon={<Library className="h-4 w-4" />}
          onClick={() => navigate('/librarian/catalog')}
        />
      </div>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => navigate('/librarian/circulation')}>
            Borrow / Return
          </Button>
          <Button variant="secondary" onClick={() => navigate('/librarian/books/new')}>
            Add book
          </Button>
          <Button variant="secondary" onClick={() => navigate('/librarian/members/new')}>
            Add member
          </Button>
          <Button variant="secondary" onClick={() => navigate('/librarian/import-export')}>
            Import CSV
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Loans this week</h2>
                <p className="text-xs text-slate-500">Daily checkouts across main circulation desk</p>
              </div>
              <span className="text-xs font-medium text-emerald-700 tabular-nums">412 total checkouts</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WEEKLY_LOANS_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="loans" name="Loans" fill="#15803D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <section className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Recent desk activity</h2>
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
                {state.transactions.slice(0, 5).map((tx) => (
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

        <div className="space-y-4">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Pending donations</h3>
              <Button size="sm" variant="ghost" onClick={() => navigate('/librarian/donations')}>
                All
              </Button>
            </div>
            {pendingDonations.length === 0 ? (
              <p className="text-xs text-slate-500">All donations reviewed.</p>
            ) : (
              <ul className="space-y-2">
                {pendingDonations.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-mono font-semibold text-slate-900">{d.id}</div>
                      <div className="text-slate-500">{d.donorName}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => navigate(`/librarian/donations/${d.id}`)}
                    >
                      Review
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Low-copy watch</h3>
            <ul className="space-y-2">
              {lowStockBooks.slice(0, 4).map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                >
                  <span className="font-medium text-slate-800 truncate">{b.title}</span>
                  <span className="shrink-0 font-mono text-rose-600 tabular-nums">
                    {b.availableCopies}/{b.totalCopies}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
