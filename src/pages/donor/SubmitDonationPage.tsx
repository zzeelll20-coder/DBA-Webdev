import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  InputField,
  NoticeBanner,
  PageHeader,
  SelectField,
  TextareaField,
} from '../../components/ui';
import { DonationBookItem, DonationCondition } from '../../types';

const EMPTY_ITEM: DonationBookItem = {
  title: '',
  author: '',
  isbn: '',
  category: 'General',
  condition: 'Good',
  quantity: 1,
};

export function SubmitDonationPage() {
  const { service } = useLibrary();
  const navigate = useNavigate();

  const [items, setItems] = useState<DonationBookItem[]>([{ ...EMPTY_ITEM }]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const updateItem = (idx: number, patch: Partial<DonationBookItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addRow = () => {
    setItems((prev) => [...prev, { ...EMPTY_ITEM }]);
  };

  const removeRow = (idx: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.submitDonation({ items, notes });
    if (!res.ok || !res.data) {
      setError(res.error || 'Could not submit donation.');
      return;
    }
    navigate(`/donor/donations/${res.data.id}`);
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title="Submit a donation"
        subtitle="Our librarians will review it"
      />

      {error && <NoticeBanner tone="error">{error}</NoticeBanner>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3">
          {items.map((item, idx) => (
            <Card key={idx} className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Book #{idx + 1}
                </span>
                {items.length > 1 && (
                  <Button size="sm" variant="ghost" onClick={() => removeRow(idx)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <InputField
                  label="Book title"
                  value={item.title}
                  onChange={(e) => updateItem(idx, { title: e.target.value })}
                  placeholder="e.g. Calculus"
                />
                <InputField
                  label="Author"
                  value={item.author}
                  onChange={(e) => updateItem(idx, { author: e.target.value })}
                  placeholder="e.g. J. Stewart"
                />
                <InputField
                  label="ISBN (optional)"
                  value={item.isbn || ''}
                  onChange={(e) => updateItem(idx, { isbn: e.target.value })}
                  placeholder="978-..."
                />
                <SelectField
                  label="Category"
                  value={item.category || 'General'}
                  onChange={(e) => updateItem(idx, { category: e.target.value })}
                >
                  <option value="Computing">Computing</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="Fiction">Fiction</option>
                  <option value="History">History</option>
                  <option value="Social Science">Social Science</option>
                  <option value="General">General</option>
                </SelectField>
                <SelectField
                  label="Condition"
                  value={item.condition}
                  onChange={(e) =>
                    updateItem(idx, { condition: e.target.value as DonationCondition })
                  }
                >
                  <option value="New">New</option>
                  <option value="Good">Good</option>
                  <option value="Worn">Worn</option>
                  <option value="Damaged">Damaged</option>
                </SelectField>
                <InputField
                  label="Quantity"
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })
                  }
                />
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-4 sm:p-5">
          <TextareaField
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Drop-off schedule, condition details, or special instructions…"
          />
        </Card>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={addRow}>
            <Plus className="h-4 w-4" />
            Add another book
          </Button>
          <Button type="submit" variant="primary">
            Submit donation
          </Button>
          <Button variant="ghost" onClick={() => navigate('/donor/donations')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
