import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  InputField,
  PageHeader,
  Pagination,
  SelectField,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';

const PAGE_SIZE = 6;

export function MemberCatalogPage() {
  const { state, service } = useLibrary();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [draftQuery, setDraftQuery] = useState(searchParams.get('q') || '');
  const [appliedQuery, setAppliedQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [page, setPage] = useState(1);

  const categories = service.getBookCategories();

  const filtered = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    return state.books.filter((b) => {
      if (q) {
        const hit =
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (category !== 'All' && b.category !== category) return false;
      if (availability === 'Available' && b.availableCopies <= 0) return false;
      if (availability === 'Unavailable' && b.availableCopies > 0) return false;
      return true;
    });
  }, [state.books, appliedQuery, category, availability]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(draftQuery);
    setPage(1);
    setSearchParams(draftQuery.trim() ? { q: draftQuery.trim() } : {});
  };

  const handleClear = () => {
    setDraftQuery('');
    setAppliedQuery('');
    setCategory('All');
    setAvailability('All');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Search catalog" subtitle={`${filtered.length} title(s) matching filters`} />

      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <InputField
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Title, author, ISBN…"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" variant="primary">
              Search
            </Button>
            <Button variant="secondary" onClick={handleClear}>
              Clear
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 max-w-2xl gap-3">
          <SelectField
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Availability"
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All</option>
            <option value="Available">Available now</option>
            <option value="Unavailable">Out of stock (0 available)</option>
          </SelectField>
        </div>
      </form>

      <TableCard isEmpty={pageItems.length === 0} empty="No books match your search.">
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Author</Th>
            <Th>Category</Th>
            <Th>Available</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((book) => (
            <tr key={book.id} className="hover:bg-slate-50/70">
              <Td className="font-medium text-slate-900">
                {book.title}
                {book.isNewDonation && book.donationRef && (
                  <span className="ml-2 inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                    new, from {book.donationRef}
                  </span>
                )}
              </Td>
              <Td>{book.author}</Td>
              <Td>{book.category}</Td>
              <Td className="tabular-nums">
                <span className="mr-2 font-medium text-slate-900">
                  {book.availableCopies} / {book.totalCopies}
                </span>
                <StatusBadge label={book.availableCopies > 0 ? 'Available' : 'Waiting'} />
              </Td>
              <Td className="text-right">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/member/catalog/${book.id}`)}
                >
                  View
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
