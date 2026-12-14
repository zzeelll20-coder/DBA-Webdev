import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { LiblibLogo } from '../../components/AppShell';
import { Button, Card, InputField, NoticeBanner } from '../../components/ui';

export function ForgotPasswordPage() {
  const { service } = useLibrary();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = service.requestPasswordReset(email);
    if (!res.ok) {
      setFeedback({ tone: 'error', text: res.error || 'Invalid email.' });
      return;
    }
    setFeedback({ tone: 'success', text: res.data || 'Reset link sent.' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-rose-950 flex flex-col">
      <header className="h-14 border-b border-white/10 bg-emerald-950/90 px-4 lg:px-6 flex items-center">
        <LiblibLogo dark />
      </header>

      <div className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Reset password</h1>
            <p className="mt-1 text-sm text-slate-500">Enter your email to receive a reset link</p>
          </div>

          {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@school.edu"
            />

            <div className="flex items-center gap-2">
              <Button type="submit" variant="primary">
                Send reset link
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
