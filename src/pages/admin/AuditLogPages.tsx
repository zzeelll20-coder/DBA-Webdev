import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  PageHeader,
  SelectField,
  TableCard,
  Td,
  Th,
} from '../../components/ui';
import { downloadCsv } from '../../services/libraryService';

export function AuditLogPage() {
  const { state } = useLibrary();
  const navigate = useNavigate();

  const [draftAction, setDraftAction] = useState('All');
  const [draftUser, setDraftUser] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [userFilter, setUserFilter] = useState('All');

  const actions = useMemo(
    () => Array.from(new Set(state.auditLog.map((a) => a.action))).sort(),
    [state.auditLog]
  );
  const actors = useMemo(
    () => Array.from(new Set(state.auditLog.map((a) => a.user))).sort(),
    [state.auditLog]
  );

  const filtered = useMemo(() => {
    return state.auditLog.filter((entry) => {
      if (actionFilter !== 'All' && entry.action !== actionFilter) return false;
      if (userFilter !== 'All' && entry.user !== userFilter) return false;
      return true;
    });
  }, [state.auditLog, actionFilter, userFilter]);

  const handleApplyFilter = () => {
    setActionFilter(draftAction);
    setUserFilter(draftUser);
  };

  const handleExportLog = () => {
    downloadCsv(
      'liblib_audit_log.csv',
      ['ID', 'Time', 'User', 'Action', 'Record'],
      filtered.map((e) => [e.id, e.time, e.user, e.action, e.record])
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Audit log" subtitle="Every critical change is recorded" />

      <div className="grid grid-cols-1 sm:grid-cols-2 max-w-2xl gap-3">
        <SelectField
          label="Action"
          value={draftAction}
          onChange={(e) => setDraftAction(e.target.value)}
        >
          <option value="All">All</option>
          {actions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="User"
          value={draftUser}
          onChange={(e) => setDraftUser(e.target.value)}
        >
          <option value="All">All</option>
          {actors.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </SelectField>
      </div>

      <TableCard isEmpty={filtered.length === 0} empty="No audit entries match filters.">
        <thead>
          <tr>
            <Th>Time</Th>
            <Th>User</Th>
            <Th>Action</Th>
            <Th>Record</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((entry) => (
            <tr key={entry.id} className="hover:bg-slate-50/70">
              <Td className="tabular-nums text-slate-500">{entry.time}</Td>
              <Td className="font-mono text-xs">{entry.user}</Td>
              <Td className="font-medium text-slate-900">{entry.action}</Td>
              <Td>{entry.record}</Td>
              <Td className="text-right">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/admin/audit/${entry.id}`)}
                >
                  View
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={handleApplyFilter}>
          Filter
        </Button>
        <Button variant="secondary" onClick={handleExportLog}>
          Export log
        </Button>
      </div>
    </div>
  );
}

export function AuditEntryPage() {
  const { id } = useParams();
  const { state } = useLibrary();
  const navigate = useNavigate();

  const entry = state.auditLog.find((a) => a.id === id);

  if (!entry) {
    return (
      <div className="space-y-4">
        <PageHeader title="Audit entry not found" />
        <Button variant="secondary" onClick={() => navigate('/admin/audit')}>
          Back to log
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Audit entry"
        subtitle={`${entry.action} · ${entry.record}`}
      />

      <TableCard>
        <thead>
          <tr>
            <Th>Field</Th>
            <Th>Before</Th>
            <Th>After</Th>
          </tr>
        </thead>
        <tbody>
          {entry.changes.map((c, idx) => (
            <tr key={idx}>
              <Td className="font-medium text-slate-900">{c.field}</Td>
              <Td className="text-slate-500">{c.before}</Td>
              <Td className="font-medium text-slate-900">{c.after}</Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <p className="text-sm text-slate-600">
        By <span className="font-mono font-medium text-slate-900">{entry.user}</span> · {entry.time}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => navigate('/admin/audit')}>
          Back to log
        </Button>
        {entry.recordType === 'book' && entry.recordId && (
          <Button
            variant="primary"
            onClick={() => navigate(`/librarian/books/${entry.recordId}/edit`)}
          >
            Open book
          </Button>
        )}
        {entry.recordType === 'donation' && entry.recordId && (
          <Button
            variant="primary"
            onClick={() => navigate(`/librarian/donations/${entry.recordId}`)}
          >
            Open donation
          </Button>
        )}
        {entry.recordType === 'member' && entry.recordId && (
          <Button
            variant="primary"
            onClick={() => navigate(`/librarian/members/${entry.recordId}`)}
          >
            Open member
          </Button>
        )}
        {entry.recordType === 'user' && entry.recordId && (
          <Button
            variant="primary"
            onClick={() => navigate(`/admin/users/${entry.recordId}/edit`)}
          >
            Open user
          </Button>
        )}
      </div>
    </div>
  );
}
