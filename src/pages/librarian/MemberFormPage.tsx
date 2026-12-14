import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  InputField,
  NoticeBanner,
  PageHeader,
  SelectField,
} from '../../components/ui';
import { AccountStatus, MemberCategory } from '../../types';

export function MemberFormPage() {
  const { id } = useParams();
  const { service } = useLibrary();
  const navigate = useNavigate();

  const existing = id ? service.getMemberById(id) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [memberCode, setMemberCode] = useState(existing?.memberCode || '');
  const [memberCategory, setMemberCategory] = useState<MemberCategory>(
    existing?.memberCategory || 'Student'
  );
  const [status, setStatus] = useState<AccountStatus>(existing?.status || 'Active');
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.saveMember({
      id: existing?.id,
      name,
      email,
      memberCode,
      memberCategory,
      status,
    });
    if (!res.ok || !res.data) {
      setError(res.error || 'Could not save member.');
      return;
    }
    navigate(`/librarian/members/${res.data.id}`);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader title="Member details" subtitle="Create or update borrower record" />

      {error && <NoticeBanner tone="error">{error}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Juan Dela Cruz"
            />
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juan@school.edu"
            />
            <InputField
              label="ID number"
              value={memberCode}
              onChange={(e) => setMemberCode(e.target.value)}
              placeholder="2026-0102"
            />
            <SelectField
              label="Type"
              value={memberCategory}
              onChange={(e) => setMemberCategory(e.target.value as MemberCategory)}
            >
              <option value="Student">Student</option>
              <option value="Faculty">Faculty</option>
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
              Save member
            </Button>
            <Button variant="secondary" onClick={() => navigate('/librarian/members')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
