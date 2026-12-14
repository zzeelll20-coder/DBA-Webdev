import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLibrary } from '../../context/AppContext';
import {
  Button,
  Card,
  PageHeader,
  SelectField,
  TableCard,
  Tabs,
  Td,
  Th,
} from '../../components/ui';
import {
  ReportPeriod,
  ReportTab,
  downloadCsv,
} from '../../services/libraryService';

export function ReportsPage() {
  const { service } = useLibrary();

  const [tab, setTab] = useState<ReportTab>('Loans');
  const [draftPeriod, setDraftPeriod] = useState<ReportPeriod>('This month');
  const [appliedPeriod, setAppliedPeriod] = useState<ReportPeriod>('This month');

  const report = service.getReportData(tab, appliedPeriod);

  const handleExportCsv = () => {
    downloadCsv(
      `liblib_report_${tab.toLowerCase().replace(/\s+/g, '_')}.csv`,
      ['Item', 'Value'],
      report.summary.map((row) => [row.item, row.value])
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Reports" subtitle={`${tab} · ${appliedPeriod}`} />

      <Tabs
        tabs={['Loans', 'Fines', 'Popular books', 'Donations']}
        value={tab}
        onChange={setTab}
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-64">
          <SelectField
            label="Period"
            value={draftPeriod}
            onChange={(e) => setDraftPeriod(e.target.value as ReportPeriod)}
          >
            <option value="This week">This week</option>
            <option value="This month">This month</option>
            <option value="This semester">This semester</option>
            <option value="This year">This year</option>
          </SelectField>
        </div>
        <Button variant="primary" onClick={() => setAppliedPeriod(draftPeriod)}>
          Apply
        </Button>
      </div>

      <Card className="p-5 space-y-2">
        <div className="text-xs font-medium text-slate-500">
          {report.chartLabel} ({appliedPeriod})
        </div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.chart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" name={report.chartLabel} fill="#15803D" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <TableCard>
        <thead>
          <tr>
            <Th>Item</Th>
            <Th>Value</Th>
          </tr>
        </thead>
        <tbody>
          {report.summary.map((row) => (
            <tr key={row.item}>
              <Td className="font-medium text-slate-900">{row.item}</Td>
              <Td className="tabular-nums font-semibold text-slate-900">{row.value}</Td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <div className="no-print flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={handleExportCsv}>
          Export CSV
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          Print
        </Button>
      </div>
    </div>
  );
}
