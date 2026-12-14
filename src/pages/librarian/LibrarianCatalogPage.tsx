import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  InputField,
  PageHeader,
  Pagination,
  TableCard,
  Td,
  Th,
} from '../../components/ui';

const PAGE_SIZE = 7;

export function LibrarianCatalogPage() {
  const { state } = useLibrary();
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const hasNewDonations = state.books.some((b) => b.isNewDonation);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.books.filter(
      (b) =>
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.barcode.toLowerCase().includes(q)
    );
  }, [state.books, query]);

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
      <PageHeader
        title="Catalog management"
        subtitle={
          hasNewDonations
            ? 'Newly added donated books are shown at the top'
            : `${filtered.length} titles in catalog`
        }
      />

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <InputField
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search title, author, ISBN"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" variant="secondary">
            Search
          </Button>
          <Button variant="primary" onClick={() => navigate('/librarian/books/new')}>
            Add book
          </Button>
          <Button variant="secondary" onClick={() => navigate('/librarian/import-export')}>
            Import / Export
          </Button>
        </div>
      </form>

      <TableCard isEmpty={pageItems.length === 0} empty="No books found.">
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Author</Th>
            <Th>Category</Th>
            <Th>Avail. / Total</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((book) => (
            <tr key={book.id} className="hover:bg-slate-50/70">
              <Td className="font-medium text-slate-900">
                <span>{book.title}</span>
                {book.isNewDonation && book.donationRef && (
                  <span className="ml-2 inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                    (new, from {book.donationRef})
                  </span>
                )}
              </Td>
              <Td>{book.author}</Td>
              <Td>{book.category}</Td>
              <Td className="tabular-nums font-medium">
                {book.availableCopies} / {book.totalCopies}
              </Td>
              <Td className="text-right">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/librarian/books/${book.id}/edit`)}
                >
                  Edit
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
