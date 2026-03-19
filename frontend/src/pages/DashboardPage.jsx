import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChevronLeft, ChevronRight, Clock, Zap, Download, LayoutDashboard } from 'lucide-react';
import moment from 'moment';
import * as XLSX from 'xlsx';

const KpiCard = ({ title, value, unit, icon: Icon, colorClass, bgColorClass }) => (
  <div className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm flex items-center gap-4">
    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${bgColorClass}`}>
      <Icon size={20} className={colorClass} />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">{title}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
      </div>
    </div>
  </div>
);

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [membersList, setMembersList] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('all');

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const m = moment(currentDate);
      const [res, membersRes] = await Promise.all([
        api.get(`/dashboard/summary?month=${m.month() + 1}&year=${m.year()}`),
        api.get('/members')
      ]);
      setData(res.data);
      setMembersList(membersRes.data);
    } catch {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSummary(); }, [currentDate]);

  const prevMonth = () => setCurrentDate(moment(currentDate).subtract(1, 'month').toDate());
  const nextMonth = () => setCurrentDate(moment(currentDate).add(1, 'month').toDate());

  const exportToExcel = () => {
    const dataToExport = getDisplayData();
    if (!dataToExport || !dataToExport.byMember || dataToExport.byMember.length === 0) {
      return toast.error('No data available to export.');
    }

    // Prepare data for Excel
    const rows = [];
    dataToExport.byMember.forEach(member => {
      member.records.forEach(rec => {
        rows.push({
          'Employee Name': member.name,
          'Position': member.position || '-',
          'Date': moment(rec.date).format('DD MMM YYYY'),
          'Multiplier': `x${rec.multiplier}`,
          'Hours': rec.hours,
          'Effective Hours': (rec.hours * rec.multiplier).toFixed(1)
        });
      });
    });

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(rows);
    
    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'OT Records');
    
    // Generate file
    const monthYear = moment(currentDate).format('YYYY-MM');
    XLSX.writeFile(workbook, `OT_Summary_${monthYear}.xlsx`);
    toast.success('Excel file exported successfully!');
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const getDisplayData = () => {
    if (!data) return null;
    if (selectedMemberId === 'all') return data;
    
    const memberData = data.byMember.find(m => m.memberId === selectedMemberId);
    if (!memberData) return { totalHours: 0, byMultiplier: {}, byMember: [] };
    
    let m_1 = 0, m_1_5 = 0, m_3 = 0;
    memberData.records.forEach(r => {
      if (r.multiplier === 1) m_1 += r.hours;
      if (r.multiplier === 1.5) m_1_5 += r.hours;
      if (r.multiplier === 3) m_3 += r.hours;
    });

    return {
      totalHours: memberData.totalHours,
      byMultiplier: { '1': m_1, '1.5': m_1_5, '3': m_3 },
      byMember: [memberData]
    };
  };

  const displayData = getDisplayData();

  const chartData = displayData?.byMember?.map(m => ({
    name: m.name,
    hours1:   m.records.filter(r => r.multiplier === 1).reduce((s, r) => s + r.hours, 0),
    hours1_5: m.records.filter(r => r.multiplier === 1.5).reduce((s, r) => s + r.hours, 0),
    hours3:   m.records.filter(r => r.multiplier === 3).reduce((s, r) => s + r.hours, 0),
    total: m.totalHours
  })) || [];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header & Controls */}
        <div className="sm:flex items-center justify-between bg-white p-5 rounded-lg border border-slate-200 shadow-sm gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <LayoutDashboard size={24} className="text-blue-600" />
              Overtime Reporting
            </h1>
            <p className="text-slate-500 text-sm mt-1">Monthly metrics and historical data</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 sm:mt-0">
            <select 
              value={selectedMemberId} 
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="minimal-input py-1.5 px-3 w-full sm:w-48 appearance-none cursor-pointer border-slate-300"
            >
              <option value="all">All Employees</option>
              {membersList.map(m => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>

            <button onClick={exportToExcel}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 transition-colors w-full sm:w-auto">
              <Download size={16} /> Export to Excel
            </button>
            
            <div className="flex items-center bg-slate-100 rounded-md p-1 border border-slate-200 w-full sm:w-auto">
              <button onClick={prevMonth} className="p-1.5 rounded text-slate-600 hover:bg-white hover:shadow-sm transition-all">
                <ChevronLeft size={18} />
              </button>
              <div className="px-4 py-1 text-sm font-bold text-slate-800 min-w-[130px] text-center">
                {moment(currentDate).format('MMMM YYYY')}
              </div>
              <button onClick={nextMonth} className="p-1.5 rounded text-slate-600 hover:bg-white hover:shadow-sm transition-all">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Total OT Hours" value={displayData?.totalHours || 0} unit="hrs" icon={Clock} colorClass="text-blue-600" bgColorClass="bg-blue-100" />
          <KpiCard title="×1 Rate Hours" value={displayData?.byMultiplier?.['1'] || 0} unit="hrs" icon={Zap} colorClass="text-sky-600" bgColorClass="bg-sky-100" />
          <KpiCard title="×1.5 Rate Hours" value={displayData?.byMultiplier?.['1.5'] || 0} unit="hrs" icon={Zap} colorClass="text-amber-600" bgColorClass="bg-amber-100" />
          <KpiCard title="×3 Rate Hours" value={displayData?.byMultiplier?.['3'] || 0} unit="hrs" icon={Zap} colorClass="text-red-600" bgColorClass="bg-red-100" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-6">Total OT Hours per Employee</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-6">Hours Breakdown by Multiplier Rate</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                  <Bar dataKey="hours1" name="×1 Rate" stackId="a" fill="#0284c7" maxBarSize={50} />
                  <Bar dataKey="hours1_5" name="×1.5 Rate" stackId="a" fill="#d97706" maxBarSize={50} />
                  <Bar dataKey="hours3" name="×3 Rate" stackId="a" fill="#dc2626" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Detailed Overtime Records</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Multiplier</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Hours</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Effective Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {displayData?.byMember?.map(member => (
                  member.records.map((rec, i) => (
                    <tr key={rec._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {i === 0 && (
                          <div className="flex items-center">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs mr-3">
                              {member.name.charAt(0)}
                            </div>
                            <span className="font-semibold text-slate-900 text-sm">{member.name}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {moment(rec.date).format('DD MMM YYYY')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
                          rec.multiplier === 1 ? 'bg-sky-50 text-sky-700 border-sky-200' :
                          rec.multiplier === 1.5 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          ×{rec.multiplier}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-slate-600 font-medium">
                        {rec.hours}h
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-blue-600 font-bold">
                        {(rec.hours * rec.multiplier).toFixed(1)}h
                      </td>
                    </tr>
                  ))
                ))}
                {(!displayData?.byMember || displayData.byMember.length === 0) && (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500 text-sm">
                      No matching records found for this month.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
