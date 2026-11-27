'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCollection, useCollectionItems } from '@/lib/data/store';
import { useT } from '@/lib/i18n/provider';
import { defaultValuesOf } from '@/lib/module-config';
import { useSettings } from '@/lib/settings/provider';
import { formatDate, today } from '@/lib/utils/format';
import { formatWorkTime, hasWorkTime, workedMinutes } from '@/lib/reports/work-time';

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const mondayOf = (value: string) => {
  const date = new Date(`${value}T12:00:00`);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return isoDate(date);
};

const addDays = (value: string, days: number) => {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return isoDate(date);
};

export function QuickWorkTime() {
  const t = useT();
  const router = useRouter();
  const { settings } = useSettings();
  const { create, remove, update } = useCollection('reports');
  const appointments = useCollectionItems('appointments');
  const reports = useCollectionItems('reports');
  const [weekStart, setWeekStart] = useState(() => mondayOf(today()));
  const [date, setDate] = useState(today());
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [breakMinutes, setBreakMinutes] = useState('0');
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [sollHours, setSollHours] = useState(() => {
    if (typeof window === 'undefined') return '168';
    return window.localStorage.getItem('workTime.sollHours') ?? '168';
  });
  const [vacationAllowance, setVacationAllowance] = useState(() => {
    if (typeof window === 'undefined') return '25';
    return window.localStorage.getItem('workTime.vacationAllowance') ?? '25';
  });
  const weekEnd = addDays(weekStart, 6);
  const entries = reports.filter((report) => {
    const own = !settings.profileName || report.author === settings.profileName;
    return (
      own &&
      !report.orderId &&
      hasWorkTime({
        start: report.workStart,
        end: report.workEnd,
        breakMinutes: report.breakMinutes,
      }) &&
      report.date >= weekStart &&
      report.date <= weekEnd
    );
  });
  const totalMinutes = entries.reduce(
    (sum, report) =>
      sum +
      workedMinutes({
        start: report.workStart,
        end: report.workEnd,
        breakMinutes: report.breakMinutes,
      }),
    0,
  );
  const totalHours = Math.round((totalMinutes / 60) * 100) / 100;

  const monthReports = reports.filter((report) => {
    const own = !settings.profileName || report.author === settings.profileName;
    return (
      own &&
      !report.orderId &&
      hasWorkTime({
        start: report.workStart,
        end: report.workEnd,
        breakMinutes: report.breakMinutes,
      }) &&
      report.date.startsWith(month)
    );
  });
  const monthMinutes = monthReports.reduce(
    (sum, report) =>
      sum +
      workedMinutes({
        start: report.workStart,
        end: report.workEnd,
        breakMinutes: report.breakMinutes,
      }),
    0,
  );
  const monthHours = Math.round((monthMinutes / 60) * 100) / 100;
  const vacationDays = appointments.filter((appointment) => {
    const own = !settings.profileName || appointment.assignee === settings.profileName;
    return own && appointment.type === 'absence' && appointment.date.startsWith(month);
  });
  const overtime = Math.round((monthHours - (Number(sollHours) || 0)) * 100) / 100;
  const year = month.slice(0, 4);
  const isOwnEntry = (author: string) => !settings.profileName || author === settings.profileName;
  const yearReports = reports.filter(
    (report) =>
      isOwnEntry(report.author) &&
      !report.orderId &&
      hasWorkTime({
        start: report.workStart,
        end: report.workEnd,
        breakMinutes: report.breakMinutes,
      }) &&
      report.date.startsWith(year) &&
      report.date.slice(0, 7) <= month,
  );
  const monthIndex = Number(month.slice(5, 7));
  const yearHours = Array.from({ length: monthIndex }, (_, index) => {
    const prefix = `${year}-${String(index + 1).padStart(2, '0')}`;
    return yearReports
      .filter((report) => report.date.startsWith(prefix))
      .reduce(
        (sum, report) =>
          sum +
          workedMinutes({
            start: report.workStart,
            end: report.workEnd,
            breakMinutes: report.breakMinutes,
          }),
        0,
      ) / 60;
  });
  const overtimeBalance = Math.round(
    (yearHours.reduce((sum, hours) => sum + hours, 0) - (Number(sollHours) || 0) * monthIndex) * 100,
  ) / 100;
  const yearVacationDays = appointments.filter(
    (appointment) =>
      isOwnEntry(appointment.assignee) &&
      appointment.type === 'absence' &&
      appointment.date.startsWith(year),
  ).length;
  const vacationBalance =
    (Number(vacationAllowance) || 0) - yearVacationDays;
  type DayRow = { date: string; label: string; start: string; end: string; pause: string; hours: string };
  const dayRows: DayRow[] = [
    ...monthReports.map(
      (report): DayRow => ({
        date: report.date,
        label: report.title || '',
        start: report.workStart,
        end: report.workEnd,
        pause: `${report.breakMinutes || 0} min`,
        hours: `${formatWorkTime({ start: report.workStart, end: report.workEnd, breakMinutes: report.breakMinutes })} h`,
      }),
    ),
    ...vacationDays.map(
      (appointment): DayRow => ({
        date: appointment.date,
        label: appointment.title || t('quickWorkTime.vacation'),
        start: '–',
        end: '–',
        pause: '–',
        hours: t('quickWorkTime.vacation'),
      }),
    ),
  ].sort((left, right) => left.date.localeCompare(right.date));
  const monthLabel = new Intl.DateTimeFormat(settings.language || 'de-CH', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${month}-15T12:00:00`));
  const shiftMonth = (delta: number) => {
    const date = new Date(`${month}-15T12:00:00`);
    date.setMonth(date.getMonth() + delta);
    setMonth(date.toISOString().slice(0, 7));
  };

  const resetForm = () => {
    setEditingId(null);
    setDate(today());
    setStart('');
    setEnd('');
    setBreakMinutes('0');
    setTitle('');
  };

  const save = () => {
    const values = {
      title: title.trim() || t('quickWorkTime.title'),
      date,
      workStart: start,
      workEnd: end,
      breakMinutes: Number(breakMinutes) || 0,
    };
    if (editingId) {
      update(editingId, values, 'history.workTimeCorrected', settings.profileName || settings.companyName);
    } else {
      create({
        ...defaultValuesOf('reports'),
        ...values,
        type: 'daily',
        status: 'draft',
        author: settings.profileName || settings.companyName,
      });
    }
    resetForm();
    router.push('/work-time');
  };

  const edit = (report: (typeof entries)[number]) => {
    setEditingId(report.id);
    setDate(report.date);
    setStart(report.workStart);
    setEnd(report.workEnd);
    setBreakMinutes(String(report.breakMinutes ?? 0));
    setTitle(report.title);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const deleteEntry = (report: (typeof entries)[number]) => {
    if (!window.confirm(t('detail.deleteText'))) return;
    remove(report.id);
    if (editingId === report.id) resetForm();
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <Button
          variant="ghost"
          className="mb-2 -ml-3 w-fit gap-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('action.back')}
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">{t('quickWorkTime.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('quickWorkTime.hint')}</p>
      </header>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle className="text-base">{t('quickWorkTime.week')}</CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label={t('quickWorkTime.previousWeek')}
              onClick={() => setWeekStart((value) => addDays(value, -7))}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={t('quickWorkTime.nextWeek')}
              onClick={() => setWeekStart((value) => addDays(value, 7))}
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {formatDate(weekStart, settings.language)} – {formatDate(weekEnd, settings.language)}
          </p>
          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="text-3xl font-semibold">{totalHours} h</p>
            <p className="text-sm text-muted-foreground">{t('quickWorkTime.total')}</p>
          </div>
          <div className="space-y-2">
            {entries.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.noEntries')}</p>
            ) : (
              entries
                .sort((left, right) => left.date.localeCompare(right.date))
                .map((report) => (
                    <div key={report.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                      <div>
                        <p className="font-medium">{formatDate(report.date, settings.language)}</p>
                        <p className="text-sm text-muted-foreground">
                          {report.workStart} – {report.workEnd}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {formatWorkTime({
                            start: report.workStart,
                            end: report.workEnd,
                            breakMinutes: report.breakMinutes,
                          })} h
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => edit(report)}
                          aria-label={t('action.edit')}
                          data-testid={`work-edit-${report.id}`}
                        >
                          {t('action.edit')}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteEntry(report)}
                          aria-label={t('action.delete')}
                          data-testid={`work-delete-${report.id}`}
                        >
                          {t('action.delete')}
                        </Button>
                      </div>
                  </div>
                ))
            )}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle className="text-base">{t('quickWorkTime.month')}</CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label={t('quickWorkTime.previousMonth')}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={t('quickWorkTime.nextMonth')}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm font-medium capitalize text-muted-foreground">{monthLabel}</p>
          {dayRows.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('quickWorkTime.noEntries')}</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="px-3 py-2 font-medium">{t('common.date')}</th>
                    <th className="px-3 py-2 font-medium">{t('quickWorkTime.activity')}</th>
                    <th className="px-3 py-2 font-medium">{t('quickWorkTime.fromTo')}</th>
                    <th className="px-3 py-2 font-medium">{t('quickWorkTime.pause')}</th>
                    <th className="px-3 py-2 text-right font-medium">h</th>
                  </tr>
                </thead>
                <tbody>
                  {dayRows.map((row) => (
                    <tr key={`${row.date}-${row.label}-${row.start}`} className="border-b last:border-0">
                      <td className="px-3 py-2 whitespace-nowrap">{formatDate(row.date, settings.language)}</td>
                      <td className="px-3 py-2">{row.label}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{row.start}{row.end ? ` – ${row.end}` : ''}</td>
                      <td className="px-3 py-2">{row.pause}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">{row.hours}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t bg-muted/30 font-medium">
                    <td className="px-3 py-2" colSpan={4}>{t('quickWorkTime.monthTotal')}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">{monthHours} h</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-2xl font-semibold">
                {overtime > 0 ? '+' : ''}
                {overtime} h
              </p>
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.overtimeMonth')}</p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-2xl font-semibold">
                {overtimeBalance > 0 ? '+' : ''}
                {overtimeBalance} h
              </p>
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.overtimeBalance')}</p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-2xl font-semibold">{vacationDays.length}</p>
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.vacationDays')}</p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-2xl font-semibold">{vacationBalance}</p>
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.vacationBalance')}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="work-soll">{t('quickWorkTime.targetHours')}</Label>
              <Input
                id="work-soll"
                type="number"
                min="0"
                step="0.5"
                value={sollHours}
                onChange={(event) => {
                  setSollHours(event.target.value);
                  window.localStorage.setItem('workTime.sollHours', event.target.value);
                }}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="work-vacation-allowance">{t('quickWorkTime.vacationAllowance')}</Label>
              <Input
                id="work-vacation-allowance"
                type="number"
                min="0"
                step="0.5"
                value={vacationAllowance}
                onChange={(event) => {
                  setVacationAllowance(event.target.value);
                  window.localStorage.setItem('workTime.vacationAllowance', event.target.value);
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle className="text-base">{t('quickWorkTime.month')}</CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label={t('quickWorkTime.previousMonth')}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={t('quickWorkTime.nextMonth')}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm font-medium capitalize text-muted-foreground">{monthLabel}</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-2xl font-semibold">{monthHours} h</p>
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.total')}</p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-2xl font-semibold">{vacationDays.length}</p>
              <p className="text-sm text-muted-foreground">{t('quickWorkTime.vacationDays')}</p>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="work-soll">{t('quickWorkTime.targetHours')}</Label>
            <Input
              id="work-soll"
              type="number"
              min="0"
              step="0.5"
              value={sollHours}
              onChange={(event) => {
                setSollHours(event.target.value);
                window.localStorage.setItem('workTime.sollHours', event.target.value);
              }}
            />
          </div>
          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="text-2xl font-semibold">
              {overtime > 0 ? '+' : ''}
              {overtime} h
            </p>
            <p className="text-sm text-muted-foreground">{t('quickWorkTime.overtime')}</p>
          </div>
          {vacationDays.length > 0 ? (
            <div className="space-y-1">
              {vacationDays
                .sort((left, right) => left.date.localeCompare(right.date))
                .map((appointment) => (
                  <p key={appointment.id} className="text-sm text-muted-foreground">
                    {formatDate(appointment.date, settings.language)} – {appointment.title || t('quickWorkTime.vacation')}
                  </p>
                ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
      <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {editingId ? t('quickWorkTime.correct') : t('tab.workTime')}
            </CardTitle>
          </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="work-date">{t('common.date')}</Label>
            <Input id="work-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="work-title">{t('common.title')}</Label>
            <Input id="work-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('quickWorkTime.title')} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="work-start">{t('work.start')}</Label>
            <Input id="work-start" type="time" value={start} onChange={(event) => setStart(event.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="work-end">{t('work.end')}</Label>
            <Input id="work-end" type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="work-break">{t('work.break')}</Label>
            <Input id="work-break" type="number" min="0" value={breakMinutes} onChange={(event) => setBreakMinutes(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button onClick={save} disabled={!date || !start || !end}>
              {editingId ? t('quickWorkTime.correctSave') : t('action.save')}
            </Button>
            <Button
              variant="outline"
              onClick={() => (editingId ? resetForm() : router.back())}
            >
              {t('action.cancel')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
