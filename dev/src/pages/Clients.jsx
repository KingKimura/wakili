import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  ClientAlerts,
  ClientDirectory,
  ClientForm,
  ClientHeader,
  ClientProfile,
  IncomingBookings,
  MeetingForm,
} from '../components/clients/ClientComponents.jsx';
import { API_URL } from '../utils/schedule.js';

const CLIENTS_URL = `${API_URL}/api/clients`;
const MEETINGS_URL = `${API_URL}/api/meetings`;

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'An unexpected request error occurred.';
}

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyBookingId, setBusyBookingId] = useState('');
  const [isClientFormOpen, setIsClientFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [clientFormSeed, setClientFormSeed] = useState(null);
  const [isMeetingFormOpen, setIsMeetingFormOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [clientResponse, meetingResponse] = await Promise.all([
          axios.get(CLIENTS_URL),
          axios.get(MEETINGS_URL),
        ]);
        if (!Array.isArray(clientResponse.data) || !Array.isArray(meetingResponse.data)) {
          throw new Error('The server returned an unexpected response.');
        }
        if (active) {
          setClients(clientResponse.data);
          setMeetings(meetingResponse.data);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(`Client records could not be loaded: ${getErrorMessage(requestError)}`);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const selectedClient = clients.find((client) => client._id === selectedClientId);
  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return clients;
    return clients.filter((client) => (
      [client.name, client.email, client.phone, client.company]
        .some((value) => value?.toLowerCase().includes(query))
    ));
  }, [clients, search]);
  const incomingBookings = meetings.filter((meeting) => meeting.status === 'requested');

  function showError(prefix, requestError) {
    setError(`${prefix}: ${getErrorMessage(requestError)}`);
    setNotice('');
  }

  async function saveClient(form) {
    const isUpdate = Boolean(editingClient?._id);
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        company: form.company.trim(),
      };
      const response = isUpdate
        ? await axios.patch(`${CLIENTS_URL}/${editingClient._id}`, payload)
        : await axios.post(CLIENTS_URL, payload);
      const savedClient = response.data;
      setClients((current) => isUpdate
        ? current.map((client) => client._id === savedClient._id ? savedClient : client)
        : [savedClient, ...current]);
      setSelectedClientId(savedClient._id);
      setIsClientFormOpen(false);
      setEditingClient(null);
      setError('');
      setNotice(isUpdate ? 'Client details updated.' : 'Client created.');
    } catch (requestError) {
      showError(isUpdate ? 'Client could not be updated' : 'Client could not be created', requestError);
    } finally {
      setSaving(false);
    }
  }

  async function saveNotes(notes) {
    try {
      const { data } = await axios.patch(`${CLIENTS_URL}/${selectedClient._id}`, { workspaceNotes: notes });
      setClients((current) => current.map((client) => client._id === data._id ? data : client));
      setError('');
      setNotice('Workspace notes saved.');
    } catch (requestError) {
      showError('Workspace notes could not be saved', requestError);
      return false;
    }
    return true;
  }

  async function toggleArchive() {
    const status = selectedClient.status === 'archived' ? 'active' : 'archived';
    try {
      const { data } = await axios.patch(`${CLIENTS_URL}/${selectedClient._id}`, { status });
      setClients((current) => current.map((client) => client._id === data._id ? data : client));
      setError('');
      setNotice(status === 'archived' ? 'Client archived.' : 'Client restored.');
    } catch (requestError) {
      showError('Client status could not be changed', requestError);
    }
  }

  async function deleteClient() {
    if (!window.confirm(`Delete ${selectedClient.name}? This cannot be undone.`)) return;
    try {
      await axios.delete(`${CLIENTS_URL}/${selectedClient._id}`);
      setClients((current) => current.filter((client) => client._id !== selectedClient._id));
      setSelectedClientId('');
      setError('');
      setNotice('Client deleted.');
    } catch (requestError) {
      showError('Client could not be deleted', requestError);
    }
  }

  async function acceptBooking(booking) {
    setBusyBookingId(booking._id);
    try {
      const { data } = await axios.patch(`${MEETINGS_URL}/${booking._id}`, { status: 'accepted' });
      setMeetings((current) => current.map((meeting) => meeting._id === data._id ? data : meeting));
      setError('');
      setNotice(`${booking.clientName}'s booking is accepted and now appears on Schedule.`);
    } catch (requestError) {
      showError('Booking could not be accepted', requestError);
    } finally {
      setBusyBookingId('');
    }
  }

  async function createMeeting(form) {
    const scheduledDate = new Date(`${form.date}T${form.time}:00`);
    if (Number.isNaN(scheduledDate.getTime())) {
      setError('Meeting date or time is invalid.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await axios.post(MEETINGS_URL, {
        clientName: selectedClient.name,
        clientEmail: selectedClient.email,
        clientPhone: selectedClient.phone || '',
        scheduledDate: scheduledDate.toISOString(),
        notes: form.notes.trim(),
        status: 'accepted',
      });
      setMeetings((current) => [data, ...current]);
      setIsMeetingFormOpen(false);
      setError('');
      setNotice('Meeting created and added to Schedule.');
    } catch (requestError) {
      showError('Meeting could not be created', requestError);
    } finally {
      setSaving(false);
    }
  }

  function openCreateClient(booking = null) {
    setEditingClient(null);
    setClientFormSeed(booking ? {
      name: booking.clientName,
      email: booking.clientEmail,
      phone: booking.clientPhone || '',
    } : null);
    setIsClientFormOpen(true);
  }

  function openEditClient() {
    setClientFormSeed(null);
    setEditingClient(selectedClient);
    setIsClientFormOpen(true);
  }

  const clientFormInitial = editingClient || clientFormSeed || {};
  const isEditingClient = Boolean(editingClient?._id);

  return (
    <div className="mx-auto max-w-[1440px] text-stone-800">
      {!selectedClient && <ClientHeader onCreate={() => openCreateClient()} />}
      <ClientAlerts error={error} notice={notice} onDismiss={() => { setError(''); setNotice(''); }} />

      {isLoading ? (
        <div className="rounded-xl border border-stone-200 bg-white px-5 py-12 text-center text-sm text-stone-500">Loading clients…</div>
      ) : selectedClient ? (
        <ClientProfile
          key={selectedClient._id}
          client={selectedClient}
          meetings={meetings}
          onBack={() => setSelectedClientId('')}
          onEdit={openEditClient}
          onDelete={deleteClient}
          onToggleArchive={toggleArchive}
          onMeeting={() => setIsMeetingFormOpen(true)}
          onNotesSave={saveNotes}
        />
      ) : (
        <div className="space-y-5">
          <ClientDirectory
            clients={filteredClients}
            selectedClientId={selectedClientId}
            search={search}
            onSearch={setSearch}
            onSelect={(client) => {
              setSelectedClientId(client._id);
              setNotice('');
            }}
            onCreate={() => openCreateClient()}
          />
          <IncomingBookings
            bookings={incomingBookings}
            onAccept={acceptBooking}
            onCreateClient={openCreateClient}
            busyId={busyBookingId}
          />
        </div>
      )}

      {isClientFormOpen && (
        <ClientForm
          key={isEditingClient ? editingClient._id : 'new-client'}
          initial={clientFormInitial}
          onClose={() => {
            setIsClientFormOpen(false);
            setEditingClient(null);
            setClientFormSeed(null);
          }}
          onSubmit={saveClient}
          saving={saving}
        />
      )}
      {isMeetingFormOpen && selectedClient && (
        <MeetingForm
          client={selectedClient}
          onClose={() => setIsMeetingFormOpen(false)}
          onSubmit={createMeeting}
          saving={saving}
        />
      )}
    </div>
  );
}
