import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  InputField,
  PageHeader,
  Pagination,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';

const PAGE_SIZE = 6;

export function MembersListPage() {
  const { service } = useLibrary();
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const allMembers = service.getMembers();
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMembers.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        (m.memberCode || '').toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }, [allMembers, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(draft);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Members" subtitle={`${filtered.length} registered borrowers`} />

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <InputField
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search name or ID"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" variant="secondary">
            Search
          </Button>
          <Button variant="primary" onClick={() => navigate('/librarian/members/new')}>
            Add member
          </Button>
        </div>
      </form>

      <TableCard isEmpty={pageItems.length === 0} empty="No members match your search.">
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>ID</Th>
            <Th>Type</Th>
            <Th>Loans</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((m) => {
            const loanCount = service.getActiveLoansForMember(m.id).length;
            return (
              <tr key={m.id} className="hover:bg-slate-50/70">
                <Td className="font-medium text-slate-900">{m.name}</Td>
                <Td className="font-mono text-xs">{m.memberCode || '—'}</Td>
                <Td>{m.memberCategory || 'Student'}</Td>
                <Td className="tabular-nums">{loanCount}</Td>
                <Td>
                  <StatusBadge label={m.status} />
                </Td>
                <Td className="text-right">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/librarian/members/${m.id}`)}
                  >
                    View
                  </Button>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableCard>

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
