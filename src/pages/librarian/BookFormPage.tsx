import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  ConfirmDialog,
  InputField,
  NoticeBanner,
  PageHeader,
  SelectField,
} from '../../components/ui';

export function BookFormPage() {
  const { id } = useParams();
  const { service } = useLibrary();
  const navigate = useNavigate();

  const existing = id ? service.getBookById(id) : undefined;
  const isEditing = Boolean(existing);

  const [title, setTitle] = useState(existing?.title || '');
  const [author, setAuthor] = useState(existing?.author || '');
  const [isbn, setIsbn] = useState(existing?.isbn || '');
  const [category, setCategory] = useState(existing?.category || 'Computing');
  const [totalCopies, setTotalCopies] = useState(existing?.totalCopies ?? 1);
  const [shelf, setShelf] = useState(existing?.shelf || '');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.saveBook({
      id: existing?.id,
      title,
      author,
      isbn,
      category,
      totalCopies,
      shelf,
    });
    if (!res.ok) {
      setError(res.error || 'Could not save book.');
      return;
    }
    navigate('/librarian/catalog');
  };

  const handleConfirmDelete = () => {
    if (!existing) return;
    const res = service.deleteBook(existing.id);
    setConfirmOpen(false);
    if (!res.ok) {
      setError(res.error || 'Cannot delete book.');
      return;
    }
    navigate('/librarian/catalog');
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Book details"
        subtitle="Add or edit a catalog record"
      />

      {error && <NoticeBanner tone="error">{error}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Database Systems"
            />
            <InputField
              label="Author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="R. Elmasri"
            />
            <InputField
              label="ISBN"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              placeholder="978-0133970777"
            />
            <SelectField
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Computing">Computing</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="Fiction">Fiction</option>
              <option value="History">History</option>
              <option value="Social Science">Social Science</option>
              <option value="General">General</option>
            </SelectField>
            <InputField
              label="Total copies"
              type="number"
              min={1}
              value={totalCopies}
              onChange={(e) => setTotalCopies(Math.max(1, Number(e.target.value) || 1))}
            />
            <InputField
              label="Shelf location"
              value={shelf}
              onChange={(e) => setShelf(e.target.value)}
              placeholder="C-12"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button type="submit" variant="primary">
              Save book
            </Button>
            {isEditing && (
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Delete
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate('/librarian/catalog')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this book?"
        description="This cannot be undone. Books with active loans cannot be deleted."
        confirmLabel="Yes, delete"
        cancelLabel="Keep it"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
