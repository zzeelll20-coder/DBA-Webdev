import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { registerDbUser } from '../../services/apiClient';
import { LiblibLogo } from '../../components/AppShell';
import { Button, Card, InputField, NoticeBanner, SelectField } from '../../components/ui';
import { getHomeRouteForRole } from '../shared/AccessDeniedPage';

export function RegisterPage() {
  const { state, service } = useLibrary();
  const navigate = useNavigate();

  const hasAdmin = state.users.some((u) => u.role === 'Admin');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'Student' | 'Librarian' | 'Donor' | 'Admin'>('Student');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.registerAccount({ name, email, password, accountType, identifier });
    if (!res.ok || !res.data) {
      setError(res.error || 'Could not create account.');
      return;
    }
    try {
      await registerDbUser({ name, email, password, accountType, identifier });
    } catch {
      // Backend optional; in-memory state still updated
    }
    service.logout();
    navigate('/login', {
      state: { message: `Account created for ${email}! Please log in as ${accountType}.` },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-rose-950 flex flex-col">
      <header className="h-14 border-b border-white/10 bg-emerald-950/90 px-4 lg:px-6 flex items-center">
        <LiblibLogo dark />
      </header>

      <div className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Create account</h1>
            <p className="mt-1 text-sm text-slate-500">Join Liblib as a student, faculty member, or book donor</p>
          </div>

          {error && <NoticeBanner tone="error">{error}</NoticeBanner>}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <InputField
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Marco Villanueva"
            />
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@school.edu"
            />
            <InputField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
            <SelectField
              label="I am a"
              value={accountType}
              onChange={(e) =>
                setAccountType(e.target.value as 'Student' | 'Librarian' | 'Donor' | 'Admin')
              }
            >
              <option value="Student">Student</option>
              <option value="Librarian">Librarian</option>
              <option value="Donor">Donor</option>
              {!hasAdmin && <option value="Admin">Admin (sole administrator)</option>}
            </SelectField>
            <InputField
              label="ID number / organization"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={accountType === 'Donor' ? 'Organization or Foundation name' : 'e.g. 2026-0194'}
            />

            <div className="flex items-center gap-2 pt-2">
              <Button type="submit" variant="primary">
                Create account
              </Button>
              <Button variant="secondary" onClick={() => navigate('/login')}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
