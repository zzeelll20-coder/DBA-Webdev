import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useLibrary } from '../context/AppContext';
import { AuditEntry } from '../types';
import { Button, TableCard, Td, Th } from './ui';

export function AuditReceiptButton({
  auditEntry,
  label = 'View audit entry',
}: {
  auditEntry?: AuditEntry;
  label?: string;
}) {
  const { currentUser } = useLibrary();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!auditEntry) return null;

  const handleClick = () => {
    if (currentUser?.role === 'Admin') {
      navigate(`/admin/audit/${auditEntry.id}`);
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={handleClick}>
        {label}
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Audit entry · {auditEntry.id}
                </h2>
                <p className="text-xs text-slate-500">
                  {auditEntry.action} · {auditEntry.record} · By {auditEntry.user} at {auditEntry.time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <TableCard>
              <thead>
                <tr>
                  <Th>Field</Th>
                  <Th>Before</Th>
                  <Th>After</Th>
                </tr>
              </thead>
              <tbody>
                {auditEntry.changes.map((c, idx) => (
                  <tr key={idx}>
                    <Td className="font-medium text-slate-900">{c.field}</Td>
                    <Td className="text-slate-500">{c.before}</Td>
                    <Td className="font-medium text-slate-900">{c.after}</Td>
                  </tr>
                ))}
              </tbody>
            </TableCard>

            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
