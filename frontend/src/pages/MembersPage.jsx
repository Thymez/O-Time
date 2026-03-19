import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Check, Users } from 'lucide-react';

const MembersPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', position: '' });
  const [newForm, setNewForm] = useState({ name: '', position: '' });
  const [addLoading, setAddLoading] = useState(false);

  const fetchMembers = async () => {
    try {
      const res = await api.get('/members');
      setMembers(res.data);
    } catch {
      toast.error('Failed to load members.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newForm.name.trim()) return toast.error('Name is required.');
    setAddLoading(true);
    try {
      await api.post('/members', newForm);
      toast.success('Member added successfully!');
      setNewForm({ name: '', position: '' });
      setShowAddModal(false);
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member.');
    } finally {
      setAddLoading(false);
    }
  };

  const startEdit = (member) => {
    setEditingId(member._id);
    setEditForm({ name: member.name, position: member.position || '' });
  };

  const handleUpdate = async (id) => {
    if (!editForm.name.trim()) return toast.error('Name is required.');
    try {
      await api.put(`/members/${id}`, editForm);
      toast.success('Member details updated!');
      setEditingId(null);
      fetchMembers();
    } catch {
      toast.error('Failed to update member.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?
Their historical OT records will remain but may appear without a name.`)) return;
    try {
      await api.delete(`/members/${id}`);
      toast.success('Member deleted.');
      fetchMembers();
    } catch {
      toast.error('Failed to delete member.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="sm:flex sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users size={24} className="text-blue-600" />
              Staff Directory
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage employee profiles and roles. Currently {members.length} registered member{members.length !== 1 ? 's' : ''}.
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 w-full sm:w-auto minimal-btn-primary shadow-sm"
            >
              <Plus size={16} /> Add Employee
            </button>
          </div>
        </div>

        {/* Members Table */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-24 px-6 border-2 border-dashed border-slate-200 rounded-lg m-6">
              <Users size={48} className="mx-auto mb-4 text-slate-300" />
              <h3 className="text-sm font-medium text-slate-900">No employees</h3>
              <p className="mt-1 text-sm text-slate-500 block">Get started by adding a new staff member.</p>
              <div className="mt-6">
                <button onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  <Plus size={16} className="-ml-1 mr-1 h-5 w-5 text-slate-400" /> Add Employee
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th scope="col" className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider w-16">#</th>
                    <th scope="col" className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Employee Name</th>
                    <th scope="col" className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Position/Role</th>
                    <th scope="col" className="px-6 py-4 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {members.map((m, idx) => (
                    <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-medium">
                        {idx + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingId === m._id ? (
                          <input value={editForm.name}
                            onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                            className="minimal-input py-1.5 w-full sm:w-64"
                          />
                        ) : (
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-xs border border-blue-200">
                              {m.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-slate-900">{m.name}</div>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingId === m._id ? (
                          <input value={editForm.position}
                            onChange={e => setEditForm(p => ({ ...p, position: e.target.value }))}
                            placeholder="Optional"
                            className="minimal-input py-1.5 w-full sm:w-48"
                          />
                        ) : (
                          <span className="text-sm text-slate-500">{m.position || '—'}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-3">
                          {editingId === m._id ? (
                            <>
                              <button onClick={() => handleUpdate(m._id)}
                                title="Save changes"
                                className="text-green-600 hover:text-green-900 bg-green-50 p-1.5 rounded-md">
                                <Check size={16} />
                              </button>
                              <button onClick={() => setEditingId(null)}
                                title="Cancel"
                                className="text-slate-500 hover:text-slate-700 bg-slate-100 p-1.5 rounded-md">
                                <X size={16} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => startEdit(m)}
                                title="Edit employee"
                                className="text-blue-600 hover:text-blue-900 hover:bg-blue-50 p-1.5 rounded-md transition-colors">
                                <Pencil size={16} />
                              </button>
                              <div className="w-px h-4 bg-slate-300"></div>
                              <button onClick={() => handleDelete(m._id, m.name)}
                                title="Remove employee"
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-md transition-colors">
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex justify-center items-center p-4 bg-slate-900/40 backdrop-blur-sm"
          onClick={e => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-slate-900">Add New Employee</h3>
              <button onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-500">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdd} className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                <input value={newForm.name} onChange={e => setNewForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Jane Smith"
                  className="minimal-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Position / Role (Optional)</label>
                <input value={newForm.position} onChange={e => setNewForm(p => ({ ...p, position: e.target.value }))}
                  placeholder="e.g. Marketing Manager"
                  className="minimal-input"
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={addLoading}
                  className="flex-1 minimal-btn-primary items-center justify-center shadow-sm">
                  {addLoading ? 'Saving...' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembersPage;
