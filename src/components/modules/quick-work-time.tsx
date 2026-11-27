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
  const appointmentsStore = useCollection('appointments');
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
  const [vacationFrom, setVacationFrom] = useState(today());
  const [vacationTo, setVacationTo] = useState(today());
  const [absenceType, setAbsenceType] = useState<'vacation' | 'vacationHalf' | 'sick' | 'accident' | 'military' | 'personal'>('vacation');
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
  const vacationEntries = appointments.filter((appointment) => {
    const own = !settings.profileName || appointment.assignee === settings.profileName;
    return own && appointment.type === 'absence';
  });
  const isVacation = (appointment: (typeof vacationEntries)[number]) =>
    (appointment.description ?? 'vacation').startsWith('vacation');
  const vacationWeight = (appointment: (typeof vacationEntries)[number]) =>
    appointment.description === 'vacationHalf' ||
    (appointment.description === '' && appointment.title.toLowerCase().includes('halb'))
      ? 0.5
      : 1;
  const vacationDays = vacationEntries.filter((appointment) => appointment.date.startsWith(month));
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
  const yearVacationDays = vacationEntries
    .filter((appointment) => appointment.date.startsWith(year) && isVacation(appointment))
    .reduce((sum, appointment) => sum + vacationWeight(appointment), 0);
  const yearSickDays = vacationEntries
    .filter((appointment) => appointment.date.startsWith(year) && appointment.description === 'sick')
    .length;
  const yearOtherAbsences = vacationEntries
    .filter(
      (appointment) =>
        appointment.date.startsWith(year) && appointment.description && !isVacation(appointment),
    ).length;
  const vacationBalance =
    (Number(vacationAllowance) || 0) - yearVacationDays;
  const daysInMonth = new Date(Number(year), monthIndex, 0).getDate();
  const workedByDate: Record<string, number> = {};
  const labelByDate: Record<string, string> = {};
  monthReports.forEach((report) => {
    workedByDate[report.date] =
      (workedByDate[report.date] ?? 0) +
      workedMinutes({ start: report.workStart, end: report.workEnd, breakMinutes: report.breakMinutes }) / 60;
  });
  vacationDays.forEach((appointment) => {
    labelByDate[appointment.date] = appointment.title || t('quickWorkTime.vacation');
  });
  const weekdayName = (iso: string) =>
    new Intl.DateTimeFormat(settings.language || 'de-CH', { weekday: 'short' }).format(
      new Date(`${iso}T12:00:00`),
    );
  const monthDays = Array.from({ length: daysInMonth }, (_, index) => {
    const iso = `${month}-${String(index + 1).padStart(2, '0')}`;
    const weekday = new Date(`${iso}T12:00:00`).getDay();
    return {
      iso,
      label: `${weekdayName(iso)} ${String(index + 1).padStart(2, '0')}.`,
      hours: Math.round((workedByDate[iso] ?? 0) * 100) / 100,
      absence: labelByDate[iso] ?? '',
      weekend: weekday === 0 || weekday === 6,
    };
  });
  const isoWeek = (iso: string) => {
    const date = new Date(`${iso}T12:00:00`);
    const day = (date.getDay() + 6) % 7;
    date.setDate(date.getDate() + 3 - day);
    const firstThursday = new Date(date.getFullYear(), 0, 4);
    const firstDay = (firstThursday.getDay() + 6) % 7;
    firstThursday.setDate(firstThursday.getDate() + 3 - firstDay);
    return 1 + Math.round((date.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000));
  };
  const weekTotals: Record<number, number> = {};
  monthDays.forEach((day) => {
    const week = isoWeek(day.iso);
    weekTotals[week] = (weekTotals[week] ?? 0) + day.hours;
  });
  const ABSENCE_TITLES: Record<typeof absenceType, string> = {
    vacation: t('quickWorkTime.absence.vacation'),
    vacationHalf: t('quickWorkTime.absence.vacationHalf'),
    sick: t('quickWorkTime.absence.sick'),
    accident: t('quickWorkTime.absence.accident'),
    military: t('quickWorkTime.absence.military'),
    personal: t('quickWorkTime.absence.personal'),
  };
  const addVacation = () => {
    if (!vacationFrom || !vacationTo) return;
    const title = ABSENCE_TITLES[absenceType];
    const start = new Date(`${vacationFrom}T12:00:00`);
    const end = new Date(`${vacationTo}T12:00:00`);
    for (let day = new Date(start); day <= end; day.setDate(day.getDate() + 1)) {
      appointmentsStore.create(
        {
          title,
          type: 'absence',
          status: 'done',
          date: day.toISOString().slice(0, 10),
          timeStart: '',
          timeEnd: '',
          location: '',
          assignee: settings.profileName || settings.companyName,
          assigneeUserId: '',
          customerId: '',
          propertyId: '',
          buildingId: '',
          roomId: '',
          assetId: '',
          outdoorAreaId: '',
          description: absenceType,
        },
        settings.profileName || settings.companyName,
      );
    }
  };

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

          <div className="rounded-lg border">
            <p className="border-b bg-muted/50 px-3 py-2 text-sm font-medium">{t('quickWorkTime.workTimeBlock')}</p>
            <dl className="divide-y text-sm">
              <div className="flex justify-between px-3 py-2">
                <dt className="text-muted-foreground">{t('quickWorkTime.targetHours')}</dt>
                <dd className="font-medium">{(Number(sollHours) || 0).toFixed(2)} h</dd>
              </div>
              <div className="flex justify-between px-3 py-2">
                <dt className="text-muted-foreground">{t('quickWorkTime.worked')}</dt>
                <dd className="font-medium">{monthHours.toFixed(2)} h</dd>
              </div>
              <div className="flex justify-between px-3 py-2">
                <dt className="text-muted-foreground">{t('quickWorkTime.difference')}</dt>
                <dd className="font-medium">{overtime > 0 ? '+' : ''}{overtime.toFixed(2)} h</dd>
              </div>
              <div className="flex justify-between px-3 py-2">
                <dt className="text-muted-foreground">{t('quickWorkTime.overtimeBalance')}</dt>
                <dd className="font-medium">{overtimeBalance > 0 ? '+' : ''}{overtimeBalance.toFixed(2)} h</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border">
            <p className="border-b bg-muted/50 px-3 py-2 text-sm font-medium">
              {monthLabel}
            </p>
            <div className="divide-y text-sm">
              {monthDays.map((day) => (
                <div
                  key={day.iso}
                  className={`flex items-center justify-between gap-3 px-3 py-2 ${day.weekend ? 'bg-muted/50' : ''}`}
                >
                  <span className="whitespace-nowrap text-muted-foreground">{day.label}</span>
                  {day.absence ? (
                    <span className="text-sm font-medium text-sky-600">{day.absence}</span>
                  ) : (
                    day.hours > 0 && (
                      <span className="flex-1">
                        <span
                          className="inline-block h-3 rounded-sm bg-sky-500 align-middle"
                          style={{ width: `${Math.min(100, (day.hours / 12) * 100)}%` }}
                        />
                      </span>
                    )
                  )}
                  <span className="w-16 text-right font-medium tabular-nums">
                    {day.hours > 0 ? day.hours.toFixed(2) : '0.00'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border">
            <p className="border-b bg-muted/50 px-3 py-2 text-sm font-medium">{t('quickWorkTime.addVacation')}</p>
            <div className="flex flex-wrap items-end gap-3 p-3">
              <div className="grid flex-1 gap-1.5">
                <Label htmlFor="vacation-from">{t('quickWorkTime.from')}</Label>
                <Input
                  id="vacation-from"
                  type="date"
                  value={vacationFrom}
                  onChange={(event) => setVacationFrom(event.target.value)}
                />
              </div>
              <div className="grid flex-1 gap-1.5">
                <Label htmlFor="vacation-to">{t('quickWorkTime.to')}</Label>
                <Input
                  id="vacation-to"
                  type="date"
                  value={vacationTo}
                  onChange={(event) => setVacationTo(event.target.value)}
                />
              </div>
              <div className="grid flex-1 gap-1.5">
                <Label htmlFor="absence-type">{t('quickWorkTime.absenceType')}</Label>
                <select
                  id="absence-type"
                  className="rounded-md border bg-background px-3 py-2 text-sm"
                  value={absenceType}
                  onChange={(event) => setAbsenceType(event.target.value as typeof absenceType)}
                >
                  <option value="vacation">{t('quickWorkTime.absence.vacation')}</option>
                  <option value="vacationHalf">{t('quickWorkTime.absence.vacationHalf')}</option>
                  <option value="sick">{t('quickWorkTime.absence.sick')}</option>
                  <option value="accident">{t('quickWorkTime.absence.accident')}</option>
                  <option value="military">{t('quickWorkTime.absence.military')}</option>
                  <option value="personal">{t('quickWorkTime.absence.personal')}</option>
                </select>
              </div>
              <Button type="button" onClick={addVacation} disabled={!vacationFrom || !vacationTo}>
                {t('quickWorkTime.addVacation')}
              </Button>
            </div>
          </div>

          <div className="rounded-lg border">
            <p className="border-b bg-muted/50 px-3 py-2 text-sm font-medium">{t('quickWorkTime.weekTotals')}</p>
            <div className="divide-y text-sm">
              {Object.keys(weekTotals).length === 0 ? (
                <p className="px-3 py-2 text-muted-foreground">{t('quickWorkTime.noEntries')}</p>
              ) : (
                Object.entries(weekTotals)
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .map(([week, hours]) => (
                    <div key={week} className="flex justify-between px-3 py-2">
                      <span className="text-muted-foreground">{t('quickWorkTime.calendarWeek')} {week}</span>
                      <span className="font-medium">{hours.toFixed(2)} h</span>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="rounded-lg border">
            <p className="border-b bg-muted/50 px-3 py-2 text-sm font-medium">
              {t('quickWorkTime.vacationQuota')} – {year}
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">{t('quickWorkTime.vacationAllowance')}</th>
                  <th className="px-3 py-2 font-medium">{t('quickWorkTime.vacationTaken')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('quickWorkTime.vacationBalance')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-3 py-2">{Number(vacationAllowance) || 0} {t('quickWorkTime.daysUnit')}</td>
                  <td className="px-3 py-2">{yearVacationDays} {t('quickWorkTime.daysUnit')}</td>
                  <td className="px-3 py-2 text-right font-medium">{vacationBalance} {t('quickWorkTime.daysUnit')}</td>
                </tr>
                <tr className="border-t">
                  <td className="px-3 py-2">{t('quickWorkTime.absence.sick')}</td>
                  <td className="px-3 py-2">{yearSickDays} {t('quickWorkTime.daysUnit')}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">–</td>
                </tr>
                <tr className="border-t">
                  <td className="px-3 py-2">{t('quickWorkTime.otherAbsences')}</td>
                  <td className="px-3 py-2">{yearOtherAbsences} {t('quickWorkTime.daysUnit')}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">–</td>
                </tr>
              </tbody>
            </table>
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
