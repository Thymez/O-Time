import { useState, useEffect, useCallback } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { X, Clock, User, Zap } from 'lucide-react';

const localizer = momentLocalizer(moment);

const MULTIPLIER_COLORS = {
  1:   { bg: '#3b82f6', label: 'Rate ×1' },
  1.5: { bg: '#d97706', label: 'Rate ×1.5' },
  3:   { bg: '#dc2626', label: 'Rate ×3' },
};

// OT Modal
const OTModal = ({ date, onClose, onSaved, members, editRecord, onDelete }) => {
  const [form, setForm] = useState({
    memberId:   editRecord?.memberId?._id || editRecord?.memberId || '',
    multiplier: editRecord?.multiplier?.toString() || '1',
    hours:      editRecord?.hours?.toString() || '',
  });
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.memberId) return toast.error('Please select an employee.');
    if (!form.hours || Number(form.hours) <= 0) return toast.error('Hours must be a positive number.');

    setLoading(true);
    try {
      const payload = {
        memberId:   form.memberId,
        date:       date.toISOString(),
        multiplier: Number(form.multiplier),
        hours:      Number(form.hours),
      };

      if (editRecord) {
        await api.put(`/ot/${editRecord._id}`, payload);
        toast.success('Record updated.');
      } else {
        await api.post('/ot', payload);
        toast.success('Record saved.');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {editRecord ? 'Edit Overtime Record' : 'Record Overtime'}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {moment(date).format('dddd, MMMM D, YYYY')}
            </p>
          </div>
          <button onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-md transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Member Select */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
              <User size={14} className="text-slate-400" /> Employee Name
            </label>
            <select value={form.memberId} onChange={e => setForm(p => ({ ...p, memberId: e.target.value }))}
              className="minimal-input appearance-none cursor-pointer">
              <option value="">Select an employee...</option>
              {members.map(m => (
                <option key={m._id} value={m._id}>{m.name} {m.position ? `(${m.position})` : ''}</option>
              ))}
            </select>
          </div>

          {/* Multiplier */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Zap size={14} className="text-slate-400" /> Overtime Multiplier
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[1, 1.5, 3].map(m => (
                <label key={m} className="cursor-pointer">
                  <input type="radio" name="multiplier" value={m.toString()}
                    checked={form.multiplier === m.toString()}
                    onChange={e => setForm(p => ({ ...p, multiplier: e.target.value }))}
                    className="sr-only" />
                  <div className={`py-2 rounded-md border text-sm font-semibold text-center transition-all ${
                    form.multiplier === m.toString() 
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm' 
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}>
                    ×{m}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Hours */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Clock size={14} className="text-slate-400" /> Hours Worked
            </label>
            <input type="number" min="0.5" step="0.5" placeholder="e.g. 2, 4, 8"
              value={form.hours}
              onChange={e => setForm(p => ({ ...p, hours: e.target.value }))}
              className="minimal-input"
            />
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            {editRecord && (
              !confirmDelete ? (
                <button type="button" onClick={() => setConfirmDelete(true)}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 transition-colors">
                  Delete
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => onDelete(editRecord._id)}
                    className="px-3 py-2 text-sm font-bold text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors">
                    Confirm!
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors">
                    Cancel
                  </button>
                </div>
              )
            )}
            {!confirmDelete && (
              <button type="submit" disabled={loading}
                className="flex-1 minimal-btn-primary">
                {loading ? 'Saving...' : editRecord ? 'Save Changes' : 'Confirm & Save'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Calendar Page
const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentView, setCurrentView] = useState('month');

  const fetchData = useCallback(async () => {
    const m = moment(currentMonth);
    const [otRes, membersRes] = await Promise.all([
      api.get(`/ot?month=${m.month() + 1}&year=${m.year()}`),
      api.get('/members'),
    ]);
    setMembers(membersRes.data);

    const mapped = otRes.data.map(r => ({
      id:    r._id,
      title: `${r.memberId?.name || 'Unknown'} (${r.hours}h ×${r.multiplier})`,
      start: new Date(r.date),
      end:   new Date(r.date),
      allDay: true,
      resource: r,
    }));
    setEvents(mapped);
  }, [currentMonth]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDeleteRecord = async (recordId) => {
    try {
      await api.delete(`/ot/${recordId}`);
      toast.success('Record deleted successfully.');
      fetchData();
      setSelectedDate(null);
      setEditRecord(null);
    } catch (err) {
      toast.error('Failed to delete record.');
    }
  };

  const eventStyleGetter = (event) => {
    const mult = event.resource?.multiplier;
    const colorbg = MULTIPLIER_COLORS[mult]?.bg || '#2563eb';
    return {
      style: {
        backgroundColor: colorbg,
        border: `1px solid ${colorbg}`,
        borderRadius: '3px',
        color: 'white',
        fontSize: '0.75rem',
        padding: '2px 6px',
        fontWeight: '500',
        display: 'block',
      },
    };
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overtime Schedule</h1>
            <p className="mt-1 text-sm text-slate-500">
              Click on any date to record employee overtime hours.
            </p>
          </div>
          {/* Legend */}
          <div className="mt-4 sm:mt-0 flex items-center gap-4 bg-white px-4 py-2 rounded-md border border-slate-200 shadow-sm">
            {Object.entries(MULTIPLIER_COLORS).map(([m, { bg, label }]) => (
              <div key={m} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: bg }} />
                <span className="text-xs font-medium text-slate-600">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Calendar Wrapper */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200">
          <Calendar
            localizer={localizer}
            events={events}
            date={currentMonth}
            view={currentView}
            onView={view => setCurrentView(view)}
            defaultView="month"
            views={['month', 'week', 'agenda']}
            style={{ height: 740 }}
            eventPropGetter={eventStyleGetter}
            onSelectSlot={slot => { setEditRecord(null); setSelectedDate(slot.start); }}
            onSelectEvent={event => { setEditRecord(event.resource); setSelectedDate(new Date(event.resource.date)); }}
            selectable
            onNavigate={date => setCurrentMonth(date)}
            popup
            tooltipAccessor={event =>
              `${event.resource?.memberId?.name}: ${event.resource?.hours}h ×${event.resource?.multiplier}`
            }
            components={{
              event: ({ event }) => (
                <div className="flex items-center truncate">
                  <span className="truncate">{event.title}</span>
                </div>
              ),
            }}
          />
        </div>
      </div>

      {/* OT Modal */}
      {selectedDate && (
        <OTModal
          date={selectedDate}
          onClose={() => { setSelectedDate(null); setEditRecord(null); }}
          onSaved={fetchData}
          onDelete={handleDeleteRecord}
          members={members}
          editRecord={editRecord}
        />
      )}
    </div>
  );
};

export default CalendarPage;
