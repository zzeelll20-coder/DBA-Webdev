import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { Button, PageHeader, TableCard, Td, Th } from '../../components/ui';
import { getHomeRouteForRole } from './AccessDeniedPage';
import { NotificationItem } from '../../types';

export function NotificationsPage() {
  const { currentUser, service } = useLibrary();
  const navigate = useNavigate();

  const items = service.getNotificationsForCurrentRole();

  const handleOpen = (item: NotificationItem) => {
    service.markNotificationRead(item.id);
    if (!currentUser) return;
    // Navigate to target route if role permits, otherwise stay or go to role-appropriate area
    if (
      item.targetRoute.startsWith('/member') &&
      currentUser.role !== 'Member'
    ) {
      navigate(currentUser.role === 'Donor' ? '/donor/donations' : '/librarian/overdue');
      return;
    }
    if (
      item.targetRoute.startsWith('/donor') &&
      currentUser.role !== 'Donor'
    ) {
      navigate(currentUser.role === 'Member' ? '/member/loans' : '/librarian/donations');
      return;
    }
    navigate(item.targetRoute);
  };

  const handleClose = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else if (currentUser) {
      navigate(getHomeRouteForRole(currentUser.role));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Notifications" subtitle="Latest alerts" />

      <TableCard isEmpty={items.length === 0} empty="No alerts to show.">
        <thead>
          <tr>
            <Th>Message</Th>
            <Th>When</Th>
            <Th className="w-28 text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className={item.read ? 'bg-white' : 'bg-indigo-50/40'}
            >
              <Td className="font-medium text-slate-900">
                <div className="flex items-center gap-2">
                  {!item.read && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                  )}
                  <span>{item.message}</span>
                </div>
              </Td>
              <Td className="text-slate-500 whitespace-nowrap">{item.when}</Td>
              <Td className="text-right">
                <Button size="sm" variant="secondary" onClick={() => handleOpen(item)}>
                  Open
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => service.markAllNotificationsRead()}>
          Mark all as read
        </Button>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </div>
    </div>
  );
}
