import { useState } from 'react';
import { dateKey } from '../../utils/schedule.js';
import {
  Archive,
  ArrowLeft,
  CalendarPlus,
  Clock3,
  FileText,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  StickyNote,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';

const fieldClass = 'mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';

export function ClientHeader({ onCreate }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-sm font-medium text-stone-500">Relationships & records</p>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">Clients</h1>
        <p className="mt-1 text-sm text-stone-500">Manage client details, meetings, notes, and history.</p>
      </div>
      <button type="button" onClick={onCreate} className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700">
        <Plus size={18} /> Create client
      </button>
    </header>
  );
}

export function ClientAlerts({ error, notice, onDismiss }) {
  if (!error && !notice) return null;
  return (
    <div role={error ? 'alert' : 'status'} className={`mb-5 flex items-start justify-between gap-3 rounded-lg border p-3 text-sm ${
      error ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
    }`}>
      <p>{error || notice}</p>
      <button type="button" aria-label="Dismiss message" onClick={onDismiss} className="rounded p-0.5 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
  );
}

export function ClientDirectory({
  clients,
  selectedClientId,
  search,
  onSearch,
  onSelect,
  onCreate,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 p-4">
        <div>
          <h2 className="font-semibold text-stone-900">Client directory</h2>
          <p className="mt-1 text-sm text-stone-500">{clients.length} client{clients.length === 1 ? '' : 's'}</p>
        </div>
        <label className="relative block w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search clients" className={`${fieldClass} mt-0 pl-9`} />
        </label>
      </div>
      {clients.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <UserRound size={28} className="mx-auto mb-3 text-stone-300" />
          <h3 className="font-medium text-stone-800">No clients found</h3>
          <p className="mt-1 text-sm text-stone-500">Create a client record to keep their details and history together.</p>
          <button type="button" onClick={onCreate} className="mt-4 text-sm font-semibold text-amber-700 hover:text-amber-800">Create client</button>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {clients.map((client) => (
            <button
              key={client._id}
              type="button"
              onClick={() => onSelect(client)}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-stone-50 ${
                selectedClientId === client._id ? 'bg-amber-50/70' : ''
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold text-stone-600">
                {client.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-stone-800">{client.name}</span>
                <span className="mt-0.5 block truncate text-xs text-stone-500">{client.email}</span>
              </span>
              <span className={`rounded-full px-2 py-1 text-[11px] font-medium capitalize ${
                client.status === 'archived' ? 'bg-stone-100 text-stone-500' : 'bg-emerald-50 text-emerald-700'
              }`}>{client.status}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function IncomingBookings({ bookings, onAccept, onCreateClient, busyId }) {
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="border-b border-stone-200 p-4">
        <h2 className="font-semibold text-stone-900">Incoming bookings</h2>
        <p className="mt-1 text-sm text-stone-500">New requests can be accepted into the Schedule or added as a client.</p>
      </div>
      {bookings.length === 0 ? (
        <p className="px-4 py-6 text-sm text-stone-500">No booking requests waiting for review.</p>
      ) : (
        <div className="divide-y divide-stone-100">
          {bookings.map((booking) => (
            <div key={booking._id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-stone-800">{booking.clientName}</span>
                <span className="mt-0.5 block truncate text-xs text-stone-500">
                  {booking.clientEmail} · {new Date(booking.scheduledDate).toLocaleString()}
                </span>
              </span>
              <button
                type="button"
                disabled={busyId === booking._id}
                onClick={() => onCreateClient(booking)}
                className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                Create client
              </button>
              <button
                type="button"
                disabled={busyId === booking._id}
                onClick={() => onAccept(booking)}
                className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {busyId === booking._id ? 'Saving…' : 'Accept & schedule'}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function ClientProfile({
  client,
  meetings,
  onBack,
  onEdit,
  onDelete,
  onToggleArchive,
  onMeeting,
  onNotesSave,
}) {
  const [notes, setNotes] = useState(client.workspaceNotes || '');
  const [notesSaved, setNotesSaved] = useState(true);
  const clientMeetings = meetings.filter(
    (meeting) => meeting.clientEmail?.toLowerCase() === client.email.toLowerCase()
  );

  function updateNotes(value) {
    setNotes(value);
    setNotesSaved(value === (client.workspaceNotes || ''));
  }

  async function saveNotes() {
    if (await onNotesSave(notes)) setNotesSaved(true);
  }

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900">
        <ArrowLeft size={16} /> All clients
      </button>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-100 text-lg font-semibold text-amber-900">
              {client.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-2xl font-semibold text-stone-900">{client.name}</h2>
                <span className={`rounded-full px-2 py-1 text-[11px] font-medium capitalize ${
                  client.status === 'archived' ? 'bg-stone-100 text-stone-500' : 'bg-emerald-50 text-emerald-700'
                }`}>{client.status}</span>
              </div>
              <p className="mt-1 text-sm text-stone-500">Client since {new Date(client.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {client.status === 'archived' && (
              <button
                type="button"
                onClick={onToggleArchive}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <RotateCcw size={16} /> Restore to active
              </button>
            )}
            <button type="button" onClick={onMeeting} className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-700">
              <CalendarPlus size={16} /> Set up meeting
            </button>
            <button type="button" onClick={onEdit} aria-label="Edit client" className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-50"><Pencil size={17} /></button>
            <div className="group relative">
              <button type="button" aria-label="More client actions" className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-50"><MoreHorizontal size={17} /></button>
              <div className="absolute right-0 top-full z-10 hidden w-48 rounded-lg border border-stone-200 bg-white p-1 shadow-lg group-focus-within:block group-hover:block">
                {client.status !== 'archived' && (
                  <button type="button" onClick={onToggleArchive} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50">
                    <Archive size={15} /> Archive client
                  </button>
                )}
                <button type="button" onClick={onDelete} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50">
                  <Trash2 size={15} /> Delete client
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <ContactItem icon={Mail} label="Email" value={client.email} />
          <ContactItem icon={Phone} label="Phone" value={client.phone || 'Not provided'} />
          <ContactItem icon={UserRound} label="Company" value={client.company || 'Not provided'} />
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StickyNote size={17} className="text-amber-700" />
              <h3 className="font-semibold text-stone-900">Workspace notes</h3>
            </div>
            <button
              type="button"
              disabled={notesSaved}
              onClick={saveNotes}
              className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-700 disabled:cursor-default disabled:bg-stone-200 disabled:text-stone-500"
            >
              Save notes
            </button>
          </div>
          <textarea
            rows={7}
            maxLength={10000}
            value={notes}
            onChange={(event) => updateNotes(event.target.value)}
            placeholder="Keep ongoing notes and useful context for this client..."
            className="w-full resize-y rounded-lg border border-stone-200 p-3 text-sm leading-6 text-stone-700 outline-none focus:border-amber-500"
          />
          <p className="mt-2 flex items-center gap-2 text-xs text-stone-500"><FileText size={14} /> File attachments can be added after persistent storage is configured.</p>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock3 size={17} className="text-amber-700" />
              <h3 className="font-semibold text-stone-900">Activity history</h3>
            </div>
            <span className="text-xs text-stone-500">{clientMeetings.length} meeting{clientMeetings.length === 1 ? '' : 's'}</span>
          </div>
          <ActivityTimeline client={client} meetings={clientMeetings} />
        </section>
      </div>
    </div>
  );
}

export function ClientForm({ initial = {}, onClose, onSubmit, saving }) {
  const [form, setForm] = useState({
    name: initial.name || '',
    email: initial.email || '',
    phone: initial.phone || '',
    company: initial.company || '',
    status: initial.status || 'active',
  });

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <Modal title={initial._id ? 'Edit client' : 'Create client'} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form);
      }}>
        <label className="block text-sm font-medium text-stone-700">
          Full name <span className="text-rose-600">*</span>
          <input required maxLength={120} value={form.name} onChange={(event) => setField('name', event.target.value)} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-stone-700">
          Email address <span className="text-rose-600">*</span>
          <input required type="email" maxLength={160} value={form.email} onChange={(event) => setField('email', event.target.value)} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-stone-700">
          Phone number
          <input type="tel" maxLength={40} value={form.phone} onChange={(event) => setField('phone', event.target.value)} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-stone-700">
          Company (optional)
          <input maxLength={160} value={form.company} onChange={(event) => setField('company', event.target.value)} className={fieldClass} />
        </label>
        <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Cancel</button>
          <button disabled={saving} type="submit" className="rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60">
            {saving ? 'Saving…' : initial._id ? 'Save changes' : 'Create client'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function MeetingForm({ client, onClose, onSubmit, saving }) {
  const [form, setForm] = useState({ date: '', time: '', notes: '' });
  return (
    <Modal title={`Set up a meeting`} subtitle={`For ${client.name}`} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form);
      }}>
        <label className="block text-sm font-medium text-stone-700">
          Date <span className="text-rose-600">*</span>
          <input required type="date" min={dateKey(new Date())} value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-stone-700">
          Time <span className="text-rose-600">*</span>
          <input required type="time" value={form.time} onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-stone-700">
          Notes
          <textarea rows={3} maxLength={2000} value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} className={fieldClass} />
        </label>
        <p className="rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">This meeting will be accepted and appear on the Schedule page.</p>
        <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Cancel</button>
          <button disabled={saving} type="submit" className="rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60">
            {saving ? 'Saving…' : 'Create meeting'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ActivityTimeline({ client, meetings }) {
  const history = [
    {
      id: `client-created-${client._id}`,
      date: new Date(client.createdAt),
      title: 'Client profile created',
      description: client.name,
    },
    ...(client.statusHistory || []).map((entry, index) => ({
      id: `client-status-${client._id}-${index}`,
      date: new Date(entry.changedAt),
      title: index === 0 ? `Client status: ${entry.status}` : `Client status changed to ${entry.status}`,
    })),
    ...meetings.flatMap((meeting) => [
      {
        id: `meeting-created-${meeting._id}`,
        date: new Date(meeting.createdAt),
        title: `Meeting requested (${meeting.status})`,
        description: `Scheduled for: ${new Date(meeting.scheduledDate).toLocaleString()}${meeting.notes ? ` • ${meeting.notes}` : ''}`,
      },
      ...(meeting.statusHistory || []).map((entry, index) => ({
        id: `meeting-status-${meeting._id}-${index}`,
        date: new Date(entry.changedAt),
        title: index === 0 ? `Meeting status: ${entry.status}` : `Meeting status changed to ${entry.status}`,
        description: `Scheduled for: ${new Date(meeting.scheduledDate).toLocaleString()}`,
      })),
    ]),
  ].filter((item) => !Number.isNaN(item.date.getTime()))
    .sort((a, b) => b.date - a.date);

  if (history.length === 0) {
    return <p className="py-5 text-center text-sm text-stone-500">No activity recorded yet.</p>;
  }
  return (
    <ol className="space-y-0">
      {history.map((item, index) => (
        <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
          <span className="relative flex w-3 shrink-0 justify-center">
            <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-amber-500 ring-4 ring-amber-50" />
            {index < history.length - 1 && <span className="absolute bottom-0 top-4 w-px bg-stone-200" />}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-stone-800">{item.title}</span>
            {item.description && <span className="mt-0.5 block truncate text-xs text-stone-500">{item.description}</span>}
            <time className="mt-1 block text-[11px] text-stone-400">{item.date.toLocaleString()}</time>
          </span>
        </li>
      ))}
    </ol>
  );
}

function ContactItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={16} className="mt-0.5 text-stone-400" />
      <span><span className="block text-xs text-stone-500">{label}</span><span className="mt-0.5 block break-all text-sm text-stone-800">{value}</span></span>
    </div>
  );
}

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div><h2 className="text-lg font-semibold text-stone-900">{title}</h2>{subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}</div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><X size={18} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}
