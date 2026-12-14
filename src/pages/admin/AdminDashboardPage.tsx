import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookOpen, Gift, Receipt, Users } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { MONTHLY_LOANS_DATA } from '../../data/seed';
import { Button, Card, PageHeader, StatCard, TableCard, Td, Th } from '../../components/ui';

export function AdminDashboardPage() {
  const { state } = useLibrary();
  const navigate = useNavigate();

  const activeLoans = state.loans.filter((l) => l.status !== 'Returned');
  const unpaidTotal = state.fines
    .filter((f) => f.status === 'Unpaid' || f.status === 'Disputed')
    .reduce((s, f) => s + f.amount, 0);
  const pendingDonations = state.donations.filter((d) => d.status === 'Pending');

  const categoryCounts = state.books.reduce<Record<string, number>>((acc, b) => {
    acc[b.category] = (acc[b.category] || 0) + 1;
    return acc;
  }, {});

  const roleCounts = state.users.reduce<Record<string, number>>((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader title="Admin dashboard" subtitle="System overview, users, reports, and audit trail" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Users"
          value={state.users.length}
          hint="540 directory accounts"
          icon={<Users className="h-4 w-4" />}
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          label="Active loans"
          value={activeLoans.length}
          hint="412 this month"
          tone="accent"
          icon={<BookOpen className="h-4 w-4" />}
          onClick={() => navigate('/librarian/circulation')}
        />
        <StatCard
          label="Unpaid fines"
          value={`PHP ${unpaidTotal.toLocaleString()}`}
          hint="PHP 1,240 term total"
          tone={unpaidTotal > 0 ? 'danger' : 'default'}
          icon={<Receipt className="h-4 w-4" />}
          onClick={() => navigate('/librarian/overdue')}
        />
        <StatCard
          label="Pending donations"
          value={pendingDonations.length}
          tone={pendingDonations.length > 0 ? 'warning' : 'default'}
          icon={<Gift className="h-4 w-4" />}
          onClick={() => navigate('/librarian/donations')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Loans per month</h2>
                <p className="text-xs text-slate-500">6-month library circulation trend</p>
              </div>
              <span className="text-xs font-medium text-emerald-700">+8% vs last month</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_LOANS_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="liblibLoansFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#15803D" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#15803D" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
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
                  <Area
                    type="monotone"
                    dataKey="loans"
                    name="Loans"
                    stroke="#15803D"
                    strokeWidth={2}
                    fill="url(#liblibLoansFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <section className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Latest audit entries</h2>
            <TableCard isEmpty={state.auditLog.length === 0}>
              <thead>
                <tr>
                  <Th>Time</Th>
                  <Th>User</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {state.auditLog.slice(0, 4).map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => navigate(`/admin/audit/${entry.id}`)}
                    className="hover:bg-slate-50/70 cursor-pointer"
                  >
                    <Td className="tabular-nums text-slate-500">{entry.time}</Td>
                    <Td className="font-mono text-xs">{entry.user}</Td>
                    <Td className="font-medium text-slate-900">
                      {entry.action} · {entry.record}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          </section>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => navigate('/admin/audit')}>
              Open audit log
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/reports')}>
              View reports
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Catalog by category</h3>
            <div className="space-y-2">
              {Object.entries(categoryCounts).map(([cat, count]) => (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700">{cat}</span>
                    <span className="font-medium text-slate-900 tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${Math.min(100, (count / state.books.length) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Role distribution</h3>
              <Button size="sm" variant="ghost" onClick={() => navigate('/admin/users')}>
                Manage
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(['Member', 'Donor', 'Librarian', 'Admin'] as const).map((r) => (
                <div
                  key={r}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 flex items-center justify-between"
                >
                  <span className="text-slate-600">{r}</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {roleCounts[r] || 0}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
