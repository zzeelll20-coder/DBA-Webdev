import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookPlus, Clock, Gift, HeartHandshake } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { HolidayGiftWidget } from '../../components/HolidayDecor';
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
import { formatShortDate } from '../../services/libraryService';

export function DonorHomePage() {
  const { state, currentUser } = useLibrary();
  const navigate = useNavigate();
  const [pledgeCount, setPledgeCount] = useState(18);

  if (!currentUser) return null;

  const myDonations = state.donations.filter((d) => d.donorId === currentUser.id);
  const pendingCount = myDonations.filter((d) => d.status === 'Pending').length;
  const booksAdded = myDonations
    .filter((d) => d.status === 'Approved')
    .reduce((sum, d) => sum + d.items.reduce((s, item) => s + item.quantity, 0), 0);

  const firstName = currentUser.name.split(' ')[0];
  const driveGoal = 25;
  const drivePct = Math.min(100, Math.round((pledgeCount / driveGoal) * 100));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${firstName}`}
        subtitle={`Donor${currentUser.organization ? ` · ${currentUser.organization}` : ''}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => navigate('/donor/donate')}>
              Donate books
            </Button>
            <Button variant="secondary" onClick={() => navigate('/donor/donations')}>
              View my donations
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Donations submitted"
          value={myDonations.length}
          icon={<Gift className="h-4 w-4" />}
          onClick={() => navigate('/donor/donations')}
        />
        <StatCard
          label="Pending review"
          value={pendingCount}
          tone={pendingCount > 0 ? 'warning' : 'default'}
          icon={<Clock className="h-4 w-4" />}
          onClick={() => navigate('/donor/donations')}
        />
        <StatCard
          label="Books added to catalog"
          value={booksAdded}
          tone="accent"
          icon={<BookPlus className="h-4 w-4" />}
        />
      </div>

      <HolidayGiftWidget role="Donor" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent donations</h2>
            <Button size="sm" variant="ghost" onClick={() => navigate('/donor/donations')}>
              View all →
            </Button>
          </div>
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
                const totalQty = don.items.reduce((s, i) => s + i.quantity, 0);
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
        </div>

        <div className="space-y-4">
          <Card className="p-5 space-y-3 border-emerald-200/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <HeartHandshake className="h-4 w-4 text-rose-600" />
                December Book Drive
              </div>
              <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                {pledgeCount} / {driveGoal}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Help reach 25 STEM &amp; literature volumes for students this holiday term.
            </p>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-rose-500 transition-all duration-300"
                style={{ width: `${drivePct}%` }}
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button
                size="sm"
                variant="primary"
                onClick={() => setPledgeCount((c) => Math.min(driveGoal, c + 1))}
                disabled={pledgeCount >= driveGoal}
              >
                {pledgeCount >= driveGoal ? 'Drive goal met! 🎄' : 'Pledge +1 book'}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => navigate('/donor/donate')}>
                Submit form
              </Button>
            </div>
          </Card>

          <div className="rounded-xl p-4 space-y-2 bg-emerald-900 text-white border border-emerald-950 shadow-sm">
            <div className="text-xs font-semibold text-amber-200">Drop-off Guidelines</div>
            <p className="text-xs text-emerald-100 leading-relaxed">
              Clean New, Good, or Worn textbooks are accepted at Desk A. Librarians review every batch within 48 hours.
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
