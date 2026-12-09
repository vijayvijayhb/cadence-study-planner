export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(baseISO: string, offsetDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  return toISODate(date);
}

export function parseISODateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDateShort(isoDate: string): string {
  if (!isoDate) return '—';
  const date = parseISODateLocal(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateCompact(isoDate: string): string {
  if (!isoDate) return '—';
  const date = parseISODateLocal(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns Monday 00:00 of the current week as an ISO date string (YYYY-MM-DD).
 */
export function getWeekStartISO(referenceDate: Date = new Date()): string {
  const copy = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const day = copy.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return toISODate(copy);
}

export function getWeekEndISO(referenceDate: Date = new Date()): string {
  return addDaysISO(getWeekStartISO(referenceDate), 6);
}

export function isDateInCurrentWeek(isoDate: string): boolean {
  const start = getWeekStartISO();
  const end = getWeekEndISO();
  return isoDate >= start && isoDate <= end;
}

export function isDateInCurrentMonth(isoDate: string): boolean {
  const today = getTodayISO();
  return isoDate.slice(0, 7) === today.slice(0, 7);
}

export interface DeadlineMeta {
  label: string;
  tone: 'overdue' | 'urgent' | 'upcoming' | 'normal';
  diffDays: number;
}

export function getDeadlineMeta(dueDateISO: string, completed: boolean): DeadlineMeta {
  const today = parseISODateLocal(getTodayISO());
  const due = parseISODateLocal(dueDateISO);
  const diffMs = due.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (completed) {
    return { label: formatDateCompact(dueDateISO), tone: 'normal', diffDays };
  }
  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: overdueDays === 1 ? 'Overdue 1d' : `Overdue ${overdueDays}d`,
      tone: 'overdue',
      diffDays,
    };
  }
  if (diffDays === 0) {
    return { label: 'Due today', tone: 'urgent', diffDays };
  }
  if (diffDays === 1) {
    return { label: 'Due tomorrow', tone: 'urgent', diffDays };
  }
  if (diffDays <= 7) {
    return { label: `In ${diffDays} days`, tone: 'upcoming', diffDays };
  }
  return { label: formatDateCompact(dueDateISO), tone: 'normal', diffDays };
}

export function formatDurationMinutes(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatHoursDecimal(minutes: number): string {
  const hours = minutes / 60;
  return hours.toFixed(1);
}
