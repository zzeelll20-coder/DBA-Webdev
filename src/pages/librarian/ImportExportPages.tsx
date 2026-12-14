import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  NoticeBanner,
  PageHeader,
  SelectField,
  StatusBadge,
  TableCard,
  Td,
  Th,
} from '../../components/ui';
import { downloadCsv } from '../../services/libraryService';
import { ImportPreviewRow } from '../../types';

export function ImportExportPage() {
  const { state, service } = useLibrary();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [importKind, setImportKind] = useState<'Books' | 'Loans'>('Books');
  const [exportKind, setExportKind] = useState<'Books' | 'Loans'>('Loans');
  const [selectedFile, setSelectedFile] = useState('books_dec_batch.csv');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleDownloadTemplate = () => {
    if (importKind === 'Books') {
      downloadCsv(
        'liblib_books_template.csv',
        ['Title', 'Author', 'ISBN', 'Category', 'TotalCopies', 'Shelf'],
        [['Introduction to Databases', 'C. J. Date', '978-0321197849', 'Computing', 3, 'C-10']]
      );
    } else {
      downloadCsv(
        'liblib_loans_template.csv',
        ['MemberCode', 'BookBarcode', 'BorrowedDate', 'DueDate'],
        [['2021-0044', 'LIB-0221', '2026-12-13', '2026-12-20']]
      );
    }
    setFeedback(`Downloaded ${importKind.toLowerCase()} CSV template.`);
  };

  const handlePreview = () => {
    const preview = service.buildSampleImportPreview(selectedFile);
    navigate('/librarian/import-export/preview', { state: preview });
  };

  const handleExport = () => {
    const job = service.exportLibraryCsv(exportKind);
    setFeedback(`Exported ${job.file} (${job.rows} rows).`);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Import / Export" subtitle="CSV files for books and loans" />

      {feedback && <NoticeBanner tone="success">{feedback}</NoticeBanner>}

      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <SelectField
            label="Import data"
            value={importKind}
            onChange={(e) => setImportKind(e.target.value as 'Books' | 'Loans')}
          >
            <option value="Books">Books</option>
            <option value="Loans">Loans</option>
          </SelectField>

          <SelectField
            label="Export data"
            value={exportKind}
            onChange={(e) => setExportKind(e.target.value as 'Books' | 'Loans')}
          >
            <option value="Loans">Loans</option>
            <option value="Books">Books</option>
          </SelectField>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setSelectedFile(f.name);
          }}
        />

        <div className="text-xs text-slate-500">
          Selected file: <span className="font-mono text-slate-700">{selectedFile}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            Choose file…
          </Button>
          <Button variant="primary" onClick={handlePreview}>
            Preview import
          </Button>
          <Button variant="secondary" onClick={handleDownloadTemplate}>
            Download template
          </Button>
          <Button variant="secondary" onClick={handleExport}>
            Export CSV
          </Button>
        </div>
      </Card>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900">Recent jobs</h2>
        <TableCard>
          <thead>
            <tr>
              <Th>File</Th>
              <Th>Type</Th>
              <Th>Rows</Th>
              <Th>Result</Th>
            </tr>
          </thead>
          <tbody>
            {state.importJobs.map((job) => (
              <tr key={job.id}>
                <Td className="font-mono text-xs font-medium text-slate-900">{job.file}</Td>
                <Td>{job.type}</Td>
                <Td className="tabular-nums">{job.rows}</Td>
                <Td>
                  <StatusBadge label="OK" />
                  <span className="ml-2 text-xs text-slate-500">{job.result}</span>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      </section>
    </div>
  );
}

export function ImportPreviewPage() {
  const { service } = useLibrary();
  const location = useLocation();
  const navigate = useNavigate();

  const preview =
    (location.state as {
      fileName: string;
      totalRows: number;
      errorCount: number;
      rows: ImportPreviewRow[];
    } | null) || service.buildSampleImportPreview('books_dec_batch.csv');

  const handleImportValid = () => {
    service.commitImportRows(preview.fileName, preview.rows);
    navigate('/librarian/import-export');
  };

  const handleDownloadErrors = () => {
    const errors = preview.rows.filter((r) => r.check !== 'OK');
    downloadCsv(
      'liblib_import_errors.csv',
      ['Row', 'Title', 'ISBN', 'Check'],
      errors.map((r) => [r.row, r.title, r.isbn, r.check])
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Import preview"
        subtitle={`${preview.totalRows} rows · ${preview.errorCount} errors (${preview.fileName})`}
      />

      <TableCard>
        <thead>
          <tr>
            <Th>Row</Th>
            <Th>Title</Th>
            <Th>ISBN</Th>
            <Th>Check</Th>
          </tr>
        </thead>
        <tbody>
          {preview.rows.map((r) => (
            <tr key={r.row}>
              <Td className="tabular-nums">{r.row}</Td>
              <Td className="font-medium text-slate-900">{r.title}</Td>
              <Td className="font-mono text-xs">{r.isbn}</Td>
              <Td>
                <StatusBadge label={r.check} />
              </Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={handleImportValid}>
          Import valid rows
        </Button>
        <Button variant="secondary" onClick={handleDownloadErrors}>
          Download error report
        </Button>
        <Button variant="ghost" onClick={() => navigate('/librarian/import-export')}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
