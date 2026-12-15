export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export const SCHEDULE_API_URL = `${API_URL}/api/schedule`;
export const MEETINGS_API_URL = `${API_URL}/api/meetings`;
export const HOURS = Array.from({ length: 11 }, (_, index) => index + 8);

export const emptyEntry = {
  title: '',
  type: 'task',
  description: '',
  date: '',
  time: '',
  priority: 'medium',
  participant: '',
};

export function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(value) {
  if (value instanceof Date) return value;
  return new Date(`${value}T00:00:00`);
}

export function startOfWeek(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - result.getDay());
  return result;
}

export function formatRange(date, view) {
  if (view === 'week') {
    const start = startOfWeek(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const startText = start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const endText = end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    return `${startText} – ${endText}`;
  }
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function getCalendarDays(date, view) {
  const firstDay = view === 'week'
    ? startOfWeek(date)
    : new Date(date.getFullYear(), date.getMonth(), 1);
  const count = view === 'week' ? 7 : 42;
  const start = view === 'month' ? startOfWeek(firstDay) : firstDay;
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

export function eventDateTime(event) {
  if (!event.time) return null;
  const [hours, minutes] = event.time.split(':').map(Number);
  return Number.isNaN(hours) || Number.isNaN(minutes) ? null : hours;
}

export function eventColor(type) {
  if (type === 'meeting') return 'border-violet-300 bg-violet-50 text-violet-800';
  if (type === 'client') return 'border-emerald-300 bg-emerald-50 text-emerald-800';
  return 'border-amber-300 bg-amber-50 text-amber-900';
}

export function eventLabel(type) {
  if (type === 'meeting') return 'Meeting';
  if (type === 'client') return 'Client session';
  return 'Task';
}

export function formatTime(time) {
  if (!time) return 'Any time';
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function makeClientEvent(meeting) {
  const date = new Date(meeting.scheduledDate);
  return {
    id: `client-${meeting._id}`,
    sourceId: meeting._id,
    type: 'client',
    title: `Session with ${meeting.clientName}`,
    description: meeting.notes || '',
    participant: `${meeting.clientName}${meeting.clientEmail ? ` · ${meeting.clientEmail}` : ''}`,
    date: dateKey(date),
    time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
    priority: 'medium',
    status: meeting.status,
    readOnly: true,
  };
}

export function makeScheduleEvent(item) {
  return {
    id: String(item._id),
    sourceId: String(item._id),
    type: item.type,
    title: item.title,
    description: item.description || '',
    participant: item.participant || '',
    date: item.date,
    time: item.time || '',
    priority: item.priority || 'medium',
    status: item.status,
    readOnly: false,
  };
}
