import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  AgendaView,
  CalendarGrid,
  EntryForm,
  EventPanel,
  ScheduleAlerts,
  ScheduleHeader,
  ScheduleSidebar,
  ScheduleToolbar,
  TaskList,
} from '../components/schedule/ScheduleComponents.jsx';
import {
  MEETINGS_API_URL,
  SCHEDULE_API_URL,
  dateKey,
  emptyEntry,
  formatRange,
  getCalendarDays,
  makeClientEvent,
  makeScheduleEvent,
} from '../utils/schedule.js';

function getApiErrorMessage(error) {
  return error.response?.data?.error || error.message || 'An unexpected request error occurred.';
}

export default function Schedule() {
  const [entries, setEntries] = useState([]);
  const [scheduleError, setScheduleError] = useState('');
  const [clientMeetings, setClientMeetings] = useState([]);
  const [meetingError, setMeetingError] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [calendarView, setCalendarView] = useState('month');
  const [mainView, setMainView] = useState('calendar');
  const [category, setCategory] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [activeEvent, setActiveEvent] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(emptyEntry);

  useEffect(() => {
    const controller = new AbortController();
    async function loadSchedule() {
      try {
        const { data } = await axios.get(SCHEDULE_API_URL, { signal: controller.signal });
        if (!Array.isArray(data)) throw new Error('Schedule API returned an unexpected response.');
        setEntries(data.map(makeScheduleEvent));
        setScheduleError('');
      } catch (error) {
        if (!axios.isCancel(error)) {
          setScheduleError(`Schedule items could not be loaded: ${getApiErrorMessage(error)}`);
        }
      }
    }

    async function loadClientMeetings() {
      try {
        const { data } = await axios.get(MEETINGS_API_URL, { signal: controller.signal });
        if (!Array.isArray(data)) throw new Error('Meetings API returned an unexpected response.');
        setClientMeetings(data
          .filter((meeting) => meeting.status === 'accepted')
          .map(makeClientEvent));
        setMeetingError('');
      } catch (error) {
        if (!axios.isCancel(error)) {
          setMeetingError(`Client sessions could not be loaded: ${getApiErrorMessage(error)}`);
        }
      }
    }

    loadSchedule();
    loadClientMeetings();
    return () => controller.abort();
  }, []);

  const events = useMemo(() => [
    ...entries.map((entry) => ({ ...entry, sourceId: entry.id, readOnly: false })),
    ...clientMeetings,
  ], [entries, clientMeetings]);

  const visibleEvents = useMemo(() => events.filter((event) => (
    (category === 'all' || event.type === category)
    && (priorityFilter === 'all' || event.priority === priorityFilter)
  )), [events, category, priorityFilter]);

  const calendarDays = useMemo(
    () => getCalendarDays(selectedDate, calendarView),
    [selectedDate, calendarView],
  );
  const selectedDayEvents = visibleEvents
    .filter((event) => event.date === dateKey(selectedDate))
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const upcomingEvents = visibleEvents
    .filter((event) => event.date >= dateKey(new Date()))
    .sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`))
    .slice(0, 4);

  function moveRange(direction) {
    const next = new Date(selectedDate);
    if (mainView === 'calendar' && calendarView === 'week') {
      next.setDate(next.getDate() + direction * 7);
    } else if (mainView === 'calendar') {
      next.setDate(1);
      next.setMonth(next.getMonth() + direction);
    } else {
      next.setDate(next.getDate() + direction);
    }
    setSelectedDate(next);
  }

  function openCreateForm() {
    setActiveEvent(null);
    setForm({ ...emptyEntry, date: dateKey(selectedDate) });
    setIsFormOpen(true);
  }

  function openEditForm(event) {
    if (event.readOnly) return;
    setForm({
      title: event.title,
      type: event.type,
      description: event.description || '',
      date: event.date,
      time: event.time || '',
      priority: event.priority || 'medium',
      participant: event.participant || '',
      id: event.sourceId,
    });
    setActiveEvent(null);
    setIsFormOpen(true);
  }

  async function saveEntry(event) {
    event.preventDefault();
    const existingEntry = form.id
      ? entries.find((entry) => entry.sourceId === form.id)
      : null;
    const payload = {
      title: form.title.trim(),
      type: form.type,
      description: form.description.trim(),
      date: form.date,
      time: form.time,
      priority: form.priority,
      participant: form.participant.trim(),
      status: existingEntry?.type === form.type
        ? existingEntry.status
        : form.type === 'task' ? 'pending' : 'scheduled',
    };
    setIsSaving(true);
    try {
      const { data } = form.id
        ? await axios.patch(`${SCHEDULE_API_URL}/${form.id}`, payload)
        : await axios.post(SCHEDULE_API_URL, payload);
      const savedEntry = makeScheduleEvent(data);
      setEntries((current) => form.id
        ? current.map((entry) => (entry.sourceId === form.id ? savedEntry : entry))
        : [...current, savedEntry]);
      setScheduleError('');
      setIsFormOpen(false);
    } catch (error) {
      setScheduleError(`Schedule item could not be saved: ${getApiErrorMessage(error)}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleTask(entry) {
    const status = entry.status === 'completed' ? 'pending' : 'completed';
    try {
      const { data } = await axios.patch(`${SCHEDULE_API_URL}/${entry.sourceId}`, { status });
      const updatedEntry = makeScheduleEvent(data);
      setEntries((current) => current.map((item) => (
        item.sourceId === entry.sourceId ? updatedEntry : item
      )));
      setActiveEvent((current) => current?.sourceId === entry.sourceId ? updatedEntry : current);
      setScheduleError('');
    } catch (error) {
      setScheduleError(`Task status could not be updated: ${getApiErrorMessage(error)}`);
    }
  }

  async function deleteEntry(event) {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${SCHEDULE_API_URL}/${event.sourceId}`);
      setEntries((current) => current.filter((entry) => entry.sourceId !== event.sourceId));
      setActiveEvent(null);
      setScheduleError('');
    } catch (error) {
      setScheduleError(`Schedule item could not be deleted: ${getApiErrorMessage(error)}`);
    }
  }

  function pickDay(date) {
    setSelectedDate(date);
    setActiveEvent(null);
  }

  const selectedRange = mainView === 'calendar'
    ? formatRange(selectedDate, calendarView)
    : selectedDate.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="mx-auto max-w-[1440px] text-stone-800">
      <ScheduleHeader onCreate={openCreateForm} />
      <ScheduleAlerts meetingError={meetingError} scheduleError={scheduleError} />
      <ScheduleToolbar
        mainView={mainView}
        calendarView={calendarView}
        selectedRange={selectedRange}
        category={category}
        priorityFilter={priorityFilter}
        onMainViewChange={setMainView}
        onCalendarViewChange={setCalendarView}
        onMoveRange={moveRange}
        onToday={() => setSelectedDate(new Date())}
        onCategoryChange={setCategory}
        onPriorityChange={setPriorityFilter}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_290px]">
        <main className="min-w-0">
          {mainView === 'calendar' && (
            <CalendarGrid
              days={calendarDays}
              events={visibleEvents}
              view={calendarView}
              selectedDate={selectedDate}
              onSelectDay={pickDay}
              onSelectEvent={setActiveEvent}
            />
          )}
          {mainView === 'agenda' && (
            <AgendaView
              date={selectedDate}
              events={selectedDayEvents}
              onSelectEvent={setActiveEvent}
              onCreate={openCreateForm}
            />
          )}
          {mainView === 'tasks' && (
            <TaskList
              events={visibleEvents}
              onSelectEvent={setActiveEvent}
              onToggleTask={toggleTask}
              onCreate={openCreateForm}
            />
          )}
        </main>
        <ScheduleSidebar
          date={selectedDate}
          dayEvents={selectedDayEvents}
          upcomingEvents={upcomingEvents}
          onSelectEvent={setActiveEvent}
        />
      </div>

      {activeEvent && (
        <EventPanel
          event={activeEvent}
          onClose={() => setActiveEvent(null)}
          onEdit={() => openEditForm(activeEvent)}
          onDelete={() => deleteEntry(activeEvent)}
          onToggle={() => toggleTask(activeEvent)}
        />
      )}
      {isFormOpen && (
        <EntryForm
          form={form}
          onChange={setForm}
          onClose={() => setIsFormOpen(false)}
          onSubmit={saveEntry}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}
