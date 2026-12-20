import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Inbox,
  MessageSquare,
  Plus,
  UserRoundPlus,
  Users,
} from 'lucide-react';
import { API_URL } from '../utils/schedule.js';
import { getAuthToken } from '../utils/api.js';

const endpoints = {
  clients: `${API_URL}/api/clients`,
  meetings: `${API_URL}/api/meetings`,
  schedule: `${API_URL}/api/schedule`,
  blogs: `${API_URL}/api/blogs`,
  feedback: `${API_URL}/api/feedback`,
};

function getErrorMessage(error) {
  return error?.response?.data?.message
    || error?.response?.data?.error
    || error?.message
    || 'This section could not be loaded.';
}

function formatDate(value) {
  if (!value) return 'No date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No date';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function MetricCard({ icon: Icon, label, value, detail, tone = 'amber', to }) {
  const tones = {
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    blue: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
  };

  return (
    <Link
      to={to}
      className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md dark:border-stone-800 dark:bg-stone-950"
    >
      <div className="flex items-start justify-between gap-4">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={21} strokeWidth={1.8} />
        </div>
        <ArrowRight
          size={17}
          className="mt-1 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-stone-500 dark:text-stone-700"
        />
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">{value}</p>
      <p className="mt-1 text-sm font-medium text-stone-700 dark:text-stone-300">{label}</p>
      <p className="mt-2 text-xs text-stone-500 dark:text-stone-500">{detail}</p>
    </Link>
  );
}

export default function AdminDashboard() {
  const [todayTimestamp] = useState(() => Date.now());
  const [data, setData] = useState({
    clients: [],
    meetings: [],
    schedule: [],
    blogs: [],
    feedback: [],
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const entries = await Promise.allSettled(
        Object.entries(endpoints).map(async ([key, url]) => {
          const response = await axios.get(url, {
            headers: getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {},
          });
          return [key, Array.isArray(response.data) ? response.data : []];
        }),
      );

      if (!active) return;

      const nextData = { clients: [], meetings: [], schedule: [], blogs: [], feedback: [] };
      const nextErrors = [];
      entries.forEach((entry, index) => {
        const key = Object.keys(endpoints)[index];
        if (entry.status === 'fulfilled') {
          nextData[key] = entry.value[1];
        } else {
          nextErrors.push(`${key}: ${getErrorMessage(entry.reason)}`);
        }
      });
      setData(nextData);
      setErrors(nextErrors);
      setLoading(false);
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const pendingBookings = useMemo(
    () => data.meetings.filter((meeting) => meeting.status === 'requested'),
    [data.meetings],
  );

  const upcomingMeetings = useMemo(() => data.meetings
    .filter((meeting) => meeting.status === 'accepted'
      && new Date(meeting.scheduledDate).getTime() >= todayTimestamp)
    .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate))
    .slice(0, 4),
  [data.meetings, todayTimestamp]);

  const upcomingTasks = useMemo(() => data.schedule
    .filter((item) => item.status !== 'completed')
    .sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`))
    .slice(0, 4),
  [data.schedule]);

  const activeClients = data.clients.filter((client) => client.status !== 'archived').length;
  const publishedPosts = data.blogs.filter((post) => post.status === 'published').length;
  const recentFeedback = data.feedback.slice(0, 3);
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto max-w-[1440px] pb-8 text-stone-800 dark:text-stone-200">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">{today}</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-stone-900 dark:text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Here is what needs your attention across the practice.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/clients"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
          >
            <UserRoundPlus size={17} />
            Add client
          </Link>
          <Link
            to="/admin/schedule"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-amber-700"
          >
            <Plus size={17} />
            New schedule item
          </Link>
        </div>
      </header>

      {errors.length > 0 && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          {errors.map((error) => <p key={error}>{error}</p>)}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Users}
          label="Active clients"
          value={loading ? '—' : activeClients}
          detail={`${data.clients.length} clients in total`}
          tone="emerald"
          to="/admin/clients"
        />
        <MetricCard
          icon={Inbox}
          label="Booking requests"
          value={loading ? '—' : pendingBookings.length}
          detail="Awaiting your response"
          tone="amber"
          to="/admin/clients"
        />
        <MetricCard
          icon={CalendarDays}
          label="Upcoming sessions"
          value={loading ? '—' : upcomingMeetings.length}
          detail="Confirmed client meetings"
          tone="blue"
          to="/admin/schedule"
        />
        <MetricCard
          icon={FileText}
          label="Published articles"
          value={loading ? '—' : publishedPosts}
          detail={`${data.blogs.length} articles overall`}
          tone="violet"
          to="/admin/blog"
        />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,.55fr)]">
        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-stone-800">
            <div>
              <h2 className="font-semibold text-stone-900 dark:text-white">Upcoming schedule</h2>
              <p className="mt-0.5 text-xs text-stone-500">Meetings and tasks on the horizon</p>
            </div>
            <Link to="/admin/schedule" className="text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400">
              View schedule
            </Link>
          </div>

          {loading ? (
            <div className="px-5 py-10 text-center text-sm text-stone-500">Loading schedule…</div>
          ) : (upcomingMeetings.length || upcomingTasks.length) ? (
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {upcomingMeetings.map((meeting) => (
                <div key={meeting._id} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                    <span className="text-[10px] font-bold uppercase">
                      {new Date(meeting.scheduledDate).toLocaleDateString(undefined, { month: 'short' })}
                    </span>
                    <span className="text-sm font-bold leading-4">
                      {new Date(meeting.scheduledDate).getDate()}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                      Session with {meeting.clientName}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                      <Clock3 size={13} />
                      {formatTime(meeting.scheduledDate)}
                    </p>
                  </div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                    Meeting
                  </span>
                </div>
              ))}
              {upcomingTasks.map((task) => (
                <div key={task._id} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                    {task.status === 'completed'
                      ? <CheckCircle2 size={20} />
                      : <Clock3 size={20} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{task.title}</p>
                    <p className="mt-1 text-xs text-stone-500">
                      {formatDate(task.date)}{task.time ? ` · ${task.time}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold capitalize text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                    {task.priority} priority
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-12 text-center">
              <CalendarDays className="mx-auto text-stone-300" size={28} />
              <p className="mt-3 text-sm text-stone-500">No upcoming work scheduled.</p>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-stone-800">
              <div>
                <h2 className="font-semibold text-stone-900 dark:text-white">New booking requests</h2>
                <p className="mt-0.5 text-xs text-stone-500">Needs review</p>
              </div>
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-amber-100 px-2 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {pendingBookings.length}
              </span>
            </div>
            {loading ? (
              <div className="px-5 py-8 text-center text-sm text-stone-500">Loading requests…</div>
            ) : pendingBookings.length ? (
              <div className="divide-y divide-stone-100 dark:divide-stone-800">
                {pendingBookings.slice(0, 4).map((booking) => (
                  <div key={booking._id} className="px-5 py-4">
                    <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">{booking.clientName}</p>
                    <p className="mt-1 text-xs text-stone-500">
                      {formatDate(booking.scheduledDate)} · {formatTime(booking.scheduledDate)}
                    </p>
                  </div>
                ))}
                <Link to="/admin/clients" className="block px-5 py-3 text-center text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400">
                  Review all requests
                </Link>
              </div>
            ) : (
              <div className="px-5 py-8 text-center text-sm text-stone-500">No pending requests.</div>
            )}
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-stone-800">
              <div>
                <h2 className="font-semibold text-stone-900 dark:text-white">Recent feedback</h2>
                <p className="mt-0.5 text-xs text-stone-500">Latest client responses</p>
              </div>
              <MessageSquare size={18} className="text-stone-400" />
            </div>
            {recentFeedback.length ? (
              <div className="divide-y divide-stone-100 dark:divide-stone-800">
                {recentFeedback.map((item) => (
                  <div key={item._id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">{item.senderName}</p>
                      <span className="text-xs font-medium text-amber-600">
                        {'★'.repeat(item.rating || 0)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-stone-500">{item.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-8 text-center text-sm text-stone-500">No feedback received yet.</div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
