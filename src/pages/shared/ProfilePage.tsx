import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { Button, Card, InputField, NoticeBanner, PageHeader } from '../../components/ui';
import { getHomeRouteForRole } from './AccessDeniedPage';

export function ProfilePage() {
  const { currentUser, service } = useLibrary();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.updateProfile({ name, email, phone });
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Could not save profile.' });
      return;
    }
    setFeedback({ tone: 'success', text: 'Profile changes saved.' });
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader
        title="My profile"
        subtitle={`${currentUser.role}${currentUser.memberCode ? ` · ${currentUser.memberCode}` : ''}`}
      />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <InputField
              label="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+63 917 000 0000"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button type="submit" variant="primary">
              Save changes
            </Button>
            <Button variant="secondary" onClick={() => navigate('/change-password')}>
              Change password
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate(getHomeRouteForRole(currentUser.role))}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
