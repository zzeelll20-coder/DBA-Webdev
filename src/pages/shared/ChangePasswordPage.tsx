import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { Button, Card, InputField, NoticeBanner, PageHeader } from '../../components/ui';

export function ChangePasswordPage() {
  const { service } = useLibrary();
  const navigate = useNavigate();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.changePassword({ current, next, confirm });
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Could not update password.' });
      return;
    }
    setFeedback({ tone: 'success', text: res.data || 'Password updated.' });
    setCurrent('');
    setNext('');
    setConfirm('');
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader title="Change password" subtitle="Update your account credentials" />

      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              label="Current password"
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
            <InputField
              label="New password"
              type="password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
            <InputField
              label="Confirm new password"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button type="submit" variant="primary">
              Update password
            </Button>
            <Button variant="secondary" onClick={() => navigate('/profile')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
