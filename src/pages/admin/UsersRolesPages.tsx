import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  InputField,
  NoticeBanner,
  PageHeader,
  SelectField,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';
import { AccountStatus, Role } from '../../types';

export function UsersRolesPage() {
  const { state } = useLibrary();
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Member' | 'Donor' | 'Librarian'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      return (
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [state.users, query, roleFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(draft);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Users & roles" subtitle="Manage accounts and role-based permissions" />

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <InputField
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search users"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" variant="secondary">
            Search
          </Button>
          <Button variant="primary" onClick={() => navigate('/admin/users/new')}>
            Add user
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'All', label: 'All' },
            { key: 'Member', label: 'Students' },
            { key: 'Donor', label: 'Donors' },
            { key: 'Librarian', label: 'Librarians' },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.key}
            size="sm"
            variant={roleFilter === tab.key ? 'primary' : 'secondary'}
            onClick={() => setRoleFilter(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <TableCard isEmpty={filtered.length === 0} empty="No users found.">
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((user) => (
            <tr key={user.id} className="hover:bg-slate-50/70">
              <Td className="font-medium text-slate-900">{user.name}</Td>
              <Td className="text-slate-600">{user.email}</Td>
              <Td>
                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {user.role}
                </span>
              </Td>
              <Td>
                <StatusBadge label={user.status} />
              </Td>
              <Td className="text-right">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/admin/users/${user.id}/edit`)}
                >
                  Edit
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}

export function UserFormPage() {
  const { id } = useParams();
  const { state, service } = useLibrary();
  const navigate = useNavigate();

  const existing = id ? state.users.find((u) => u.id === id) : undefined;
  const isEditing = Boolean(existing);

  const [name, setName] = useState(existing?.name || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [role, setRole] = useState<Role>(existing?.role || 'Member');
  const [status, setStatus] = useState<AccountStatus>(existing?.status || 'Active');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.saveUserAccount({
      id: existing?.id,
      name,
      email,
      role,
      status,
    });
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Could not save user.' });
      return;
    }
    navigate('/admin/users');
  };

  const handleResetPassword = () => {
    if (!existing) return;
    const res = service.resetUserPassword(existing.id);
    if (res.ok && res.data) {
      setFeedback({ tone: 'success', text: res.data });
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="User access"
        subtitle={isEditing ? `Configure role and status for ${existing!.name}` : 'Create user account'}
      />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
            />
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@school.edu"
            />
            <SelectField
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
            >
              <option value="Member">Member</option>
              <option value="Donor">Donor</option>
              <option value="Librarian">Librarian</option>
              <option value="Admin">Admin</option>
            </SelectField>
            <SelectField
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AccountStatus)}
            >
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </SelectField>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button type="submit" variant="primary">
              Save user
            </Button>
            {isEditing && (
              <Button variant="secondary" onClick={handleResetPassword}>
                Reset password
              </Button>
            )}
            <Button variant="ghost" onClick={() => navigate('/admin/users')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
