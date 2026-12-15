import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListTodo,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  dateKey,
  eventColor,
  eventDateTime,
  eventLabel,
  formatTime,
  HOURS,
  parseDate,
} from '../../utils/schedule.js';

export function ScheduleHeader({ onCreate }) {
  const todaysDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-sm font-medium text-stone-500">Today · {todaysDate}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">Schedule</h1>
        <p className="mt-1 text-sm text-stone-500">Your work, meetings, and client sessions in one place.</p>
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
      >
        <Plus size={18} />
        Add Task / Meeting
      </button>
    </header>
  );
}

export function ScheduleAlerts({ meetingError, scheduleError }) {
  if (!meetingError && !scheduleError) return null;
  return (
    <div role="alert" className="mb-5 space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
      {meetingError && <p className="flex items-start gap-2"><AlertCircle size={17} className="mt-0.5 shrink-0" />{meetingError}</p>}
      {scheduleError && <p className="flex items-start gap-2"><AlertCircle size={17} className="mt-0.5 shrink-0" />{scheduleError}</p>}
    </div>
  );
}

export function ScheduleToolbar({
  mainView,
  calendarView,
  selectedRange,
  category,
  priorityFilter,
  onMainViewChange,
  onCalendarViewChange,
  onMoveRange,
  onToday,
  onCategoryChange,
  onPriorityChange,
}) {
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1 shadow-sm">
          {[
            { id: 'calendar', label: 'Calendar', icon: CalendarDays },
            { id: 'agenda', label: 'Agenda', icon: Clock3 },
            { id: 'tasks', label: 'Task list', icon: ListTodo },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onMainViewChange(id)}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                mainView === id ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mainView === 'calendar' && (
            <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1">
              {['month', 'week'].map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => onCalendarViewChange(view)}
                  className={`rounded-md px-3 py-1.5 text-sm capitalize ${
                    calendarView === view ? 'bg-amber-100 font-semibold text-amber-900' : 'text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          )}
          <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white p-1">
            <button type="button" aria-label="Previous date range" onClick={() => onMoveRange(-1)} className="rounded-md p-2 text-stone-600 hover:bg-stone-100">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={onToday} className="px-2 text-sm font-semibold text-stone-700 hover:text-amber-800">Today</button>
            <button type="button" aria-label="Next date range" onClick={() => onMoveRange(1)} className="rounded-md p-2 text-stone-600 hover:bg-stone-100">
              <ChevronRight size={18} />
            </button>
          </div>
          <p className="min-w-36 text-right text-sm font-semibold text-stone-700">{selectedRange}</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-stone-200 bg-white p-3 shadow-sm">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
          <ChevronDown size={14} /> Filter
        </span>
        {[
          ['all', 'All'],
          ['task', 'Tasks'],
          ['meeting', 'Meetings'],
          ['client', 'Client sessions'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onCategoryChange(value)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              category === value ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto text-xs text-stone-500">Priority</span>
        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(event) => onPriorityChange(event.target.value)}
          className="rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-700 outline-none focus:border-amber-500"
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>
    </>
  );
}

export function ScheduleSidebar({ date, dayEvents, upcomingEvents, onSelectEvent }) {
  return (
    <aside className="space-y-5">
      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-stone-900">Selected day</h2>
          <span className="rounded-full bg-stone-100 px-2 py-1 text-xs text-stone-600">{dayEvents.length}</span>
        </div>
        <p className="mb-4 text-sm text-stone-500">
          {date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        {dayEvents.length === 0 ? (
          <p className="rounded-lg bg-stone-50 px-3 py-4 text-center text-sm text-stone-500">Nothing scheduled for this day.</p>
        ) : (
          <div className="space-y-2">
            {dayEvents.slice(0, 4).map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => onSelectEvent(event)}
                className={`block w-full rounded-lg border-l-4 px-3 py-2 text-left ${eventColor(event.type)} hover:brightness-95`}
              >
                <span className="block truncate text-sm font-semibold">{event.title}</span>
                <span className="mt-0.5 block text-xs opacity-80">{formatTime(event.time)}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-stone-900">Upcoming</h2>
        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-stone-500">No upcoming items yet.</p>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map((event) => (
              <button key={event.id} type="button" onClick={() => onSelectEvent(event)} className="flex w-full items-start gap-3 text-left">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                  event.type === 'meeting' ? 'bg-violet-500' : event.type === 'client' ? 'bg-emerald-500' : 'bg-amber-500'
                }`} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-stone-800">{event.title}</span>
                  <span className="block text-xs text-stone-500">
                    {parseDate(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    {event.time ? ` · ${formatTime(event.time)}` : ''}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-stone-900">Event types</h2>
        <ul className="space-y-2.5 text-sm text-stone-600">
          <Legend color="bg-amber-500" label="Personal task" />
          <Legend color="bg-violet-500" label="Self-scheduled meeting" />
          <Legend color="bg-emerald-500" label="Accepted client booking" />
        </ul>
      </section>
    </aside>
  );
}

export function CalendarGrid({ days, events, view, selectedDate, onSelectDay, onSelectEvent }) {
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50">
        {weekdays.map((day) => (
          <div key={day} className="px-2 py-3 text-center text-xs font-semibold uppercase tracking-wide text-stone-500 sm:px-4">{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const date = dateKey(day);
          const dayEvents = events.filter((event) => event.date === date);
          const isCurrentMonth = day.getMonth() === selectedDate.getMonth();
          const isToday = date === dateKey(new Date());
          const isSelected = date === dateKey(selectedDate);
          return (
            <div
              key={date}
              className={`min-h-28 border-b border-r border-stone-100 p-1.5 transition sm:min-h-32 sm:p-2 ${
                view === 'month' && !isCurrentMonth ? 'bg-stone-50/70' : 'bg-white'
              } ${isSelected ? 'ring-2 ring-inset ring-amber-400' : ''}`}
            >
              <button
                type="button"
                onClick={() => onSelectDay(day)}
                className={`mb-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                  isToday ? 'bg-amber-600 text-white' : isCurrentMonth ? 'text-stone-700 hover:bg-stone-100' : 'text-stone-400 hover:bg-stone-100'
                }`}
              >
                {day.getDate()}
              </button>
              <div className="space-y-1">
                {dayEvents.slice(0, 2).map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onSelectEvent(event)}
                    className={`block w-full truncate rounded border-l-2 px-1.5 py-1 text-left text-[10px] font-medium leading-tight sm:text-xs ${eventColor(event.type)}`}
                    title={`${event.title} · ${formatTime(event.time)}`}
                  >
                    {event.time && <span className="mr-1 opacity-70">{formatTime(event.time)}</span>}
                    {event.title}
                  </button>
                ))}
                {dayEvents.length > 2 && (
                  <button type="button" onClick={() => onSelectDay(day)} className="px-1 text-[10px] font-medium text-stone-500 hover:text-stone-900">
                    +{dayEvents.length - 2} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function AgendaView({ date, events, onSelectEvent, onCreate }) {
  const allDay = events.filter((event) => (
    !event.time || eventDateTime(event) < HOURS[0] || eventDateTime(event) > HOURS[HOURS.length - 1]
  ));
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="border-b border-stone-200 p-4">
        <h2 className="font-semibold text-stone-900">Daily timeline</h2>
        <p className="mt-1 text-sm text-stone-500">Time blocks for {date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>
      {allDay.length > 0 && (
        <div className="flex gap-4 border-b border-stone-100 bg-stone-50 px-4 py-3">
          <span className="w-16 shrink-0 text-xs font-medium text-stone-500">All day</span>
          <div className="flex flex-wrap gap-2">
            {allDay.map((event) => <EventChip key={event.id} event={event} onSelect={onSelectEvent} />)}
          </div>
        </div>
      )}
      <div className="divide-y divide-stone-100">
        {HOURS.map((hour) => {
          const hourEvents = events.filter((event) => eventDateTime(event) === hour);
          const displayHour = new Date(2000, 0, 1, hour).toLocaleTimeString([], { hour: 'numeric' });
          return (
            <div key={hour} className="flex min-h-[68px] gap-4 px-4 py-2">
              <span className="w-16 shrink-0 pt-1 text-xs text-stone-500">{displayHour}</span>
              <div className="min-w-0 flex-1 space-y-1.5">
                {hourEvents.map((event) => <EventChip key={event.id} event={event} onSelect={onSelectEvent} />)}
              </div>
            </div>
          );
        })}
      </div>
      {events.length === 0 && (
        <div className="border-t border-stone-100 px-4 py-5 text-center">
          <p className="mb-3 text-sm text-stone-500">Your day is clear.</p>
          <button type="button" onClick={onCreate} className="text-sm font-semibold text-amber-700 hover:text-amber-800">Add an item</button>
        </div>
      )}
    </section>
  );
}

export function TaskList({ events, onSelectEvent, onToggleTask, onCreate }) {
  const sortedEvents = [...events].sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-stone-200 p-4">
        <div>
          <h2 className="font-semibold text-stone-900">Schedule items</h2>
          <p className="mt-1 text-sm text-stone-500">{sortedEvents.length} items</p>
        </div>
        <button type="button" onClick={onCreate} className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">
          <Plus size={16} /> Add
        </button>
      </div>
      {sortedEvents.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-stone-500">No items match these filters.</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {sortedEvents.map((event) => (
            <li key={event.id} className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50/70">
              {event.type === 'task' ? (
                <button
                  type="button"
                  aria-label={event.status === 'completed' ? 'Mark as pending' : 'Mark as complete'}
                  onClick={() => onToggleTask(event)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    event.status === 'completed' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-stone-300 text-transparent hover:border-amber-500'
                  }`}
                >
                  <Check size={12} />
                </button>
              ) : (
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  event.type === 'client' ? 'bg-emerald-500' : 'bg-violet-500'
                }`} />
              )}
              <button type="button" onClick={() => onSelectEvent(event)} className="min-w-0 flex-1 text-left">
                <span className={`block truncate text-sm font-medium ${event.status === 'completed' ? 'text-stone-400 line-through' : 'text-stone-800'}`}>
                  {event.title}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                  <span>{parseDate(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  <span>·</span><span>{formatTime(event.time)}</span>
                  <span>·</span><span>{eventLabel(event.type)}</span>
                  {event.participant && <><span>·</span><span className="truncate">{event.participant}</span></>}
                </span>
              </button>
              {!event.readOnly && (
                <span className={`hidden rounded-full px-2 py-1 text-[11px] font-medium capitalize sm:inline ${
                  event.priority === 'high' ? 'bg-rose-50 text-rose-700' : event.priority === 'low' ? 'bg-stone-100 text-stone-600' : 'bg-amber-50 text-amber-800'
                }`}>
                  {event.priority}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function EventPanel({ event, onClose, onEdit, onDelete, onToggle }) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-stone-950/30" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="event-title" className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${eventColor(event.type)}`}>{eventLabel(event.type)}</span>
          <button type="button" aria-label="Close event details" onClick={onClose} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <h2 id="event-title" className="text-2xl font-semibold text-stone-900">{event.title}</h2>
          <div className="mt-5 space-y-4 text-sm">
            <DetailRow icon={CalendarDays} label="Date">
              {parseDate(event.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </DetailRow>
            <DetailRow icon={Clock3} label="Time">{formatTime(event.time)}</DetailRow>
            {event.participant && <DetailRow icon={Users} label={event.type === 'client' ? 'Client' : 'Participant'}>{event.participant}</DetailRow>}
            {event.description && <DetailRow icon={BriefcaseBusiness} label="Notes">{event.description}</DetailRow>}
            <DetailRow icon={CheckCircle2} label="Status">
              {event.status === 'completed' ? 'Completed' : event.readOnly ? 'Accepted booking' : event.type === 'task' ? 'Pending' : 'Scheduled'}
            </DetailRow>
            {!event.readOnly && <DetailRow icon={AlertCircle} label="Priority">{event.priority}</DetailRow>}
            <p className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500">
              {event.readOnly ? 'Source: accepted client booking · View only' : 'Source: personal schedule'}
            </p>
          </div>
        </div>
        {!event.readOnly && (
          <div className="flex flex-wrap gap-2 border-t border-stone-200 p-4">
            {event.type === 'task' && (
              <button type="button" onClick={onToggle} className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">
                <CheckCircle2 size={16} />{event.status === 'completed' ? 'Mark pending' : 'Mark complete'}
              </button>
            )}
            <button type="button" onClick={onEdit} className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-700">
              <Pencil size={15} /> Edit
            </button>
            <button type="button" onClick={onDelete} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50">
              <Trash2 size={15} /> Delete
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export function EntryForm({ form, onChange, onClose, onSubmit, isSaving }) {
  function update(field, value) {
    onChange((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="entry-form-title" className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div>
            <h2 id="entry-form-title" className="font-semibold text-stone-900">{form.id ? 'Edit schedule item' : 'Add to your schedule'}</h2>
            <p className="mt-0.5 text-sm text-stone-500">Create a personal task or meeting.</p>
          </div>
          <button type="button" aria-label="Close form" onClick={onClose} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><X size={18} /></button>
        </div>
        <form id="schedule-entry-form" onSubmit={onSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          <label className="block text-sm font-medium text-stone-700">
            Title <span className="text-rose-600">*</span>
            <input autoFocus required maxLength={120} value={form.title} onChange={(e) => update('title', e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" placeholder="e.g. Prepare case notes" />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Type
            <select value={form.type} onChange={(e) => update('type', e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-amber-500">
              <option value="task">Personal task</option>
              <option value="meeting">Self-scheduled meeting</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium text-stone-700">
              Date <span className="text-rose-600">*</span>
              <input required type="date" value={form.date} onChange={(e) => update('date', e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-500" />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Time
              <input type="time" value={form.time} onChange={(e) => update('time', e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-500" />
            </label>
          </div>
          <label className="block text-sm font-medium text-stone-700">
            Priority
            <select value={form.priority} onChange={(e) => update('priority', e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-amber-500">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-stone-700">
            {form.type === 'meeting' ? 'Participants' : 'Related person (optional)'}
            <input maxLength={160} value={form.participant} onChange={(e) => update('participant', e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-500" placeholder="Name or email" />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Description / notes
            <textarea rows={4} maxLength={2000} value={form.description} onChange={(e) => update('description', e.target.value)} className="mt-1.5 w-full resize-y rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-500" placeholder="Add useful details..." />
          </label>
        </form>
        <div className="flex justify-end gap-2 border-t border-stone-200 p-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Cancel</button>
          <button disabled={isSaving} type="submit" form="schedule-entry-form" className="rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-wait disabled:opacity-60">
            {isSaving ? 'Saving…' : form.id ? 'Save changes' : 'Add to schedule'}
          </button>
        </div>
      </section>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </li>
  );
}

function EventChip({ event, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className={`inline-flex max-w-full items-center gap-2 rounded-md border-l-4 px-3 py-2 text-left text-sm ${eventColor(event.type)}`}
    >
      <span className="truncate font-medium">{event.title}</span>
      <span className="shrink-0 text-xs opacity-75">{formatTime(event.time)}</span>
    </button>
  );
}

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={17} className="mt-0.5 shrink-0 text-stone-400" />
      <div><p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p><p className="mt-1 text-stone-800">{children}</p></div>
    </div>
  );
}
