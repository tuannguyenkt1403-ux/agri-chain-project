import React, { useState, useEffect } from 'react';
import { Bell, LogOut, AlertCircle } from 'lucide-react';
import { Fa6, FaMicroscope, FaBoxOpen, FaTruckRampBox, FaUsersGear, FaChartPie, FaFileShield } from "react-icons/fa6";
import axios from 'axios';

import Shipments from './Shipments';
import Inspection from './Inspection';
import Transport from './Transport';
import Users from './Users'; 
import Reports from './Reports';
import Standards from './Standards';

const Dashboard = () => {
  const [activePage, setActivePage] = useState('Dashboard');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || { fullName: 'Điều phối viên' });
  const [wsStatus, setWsStatus] = useState(true);

  const [counts, setCounts] = useState({
    shipments: 0,
    inspections: 0,
    transports: 0,
    users: 0,
    reports: 0,
    standards: 0
  });

  const fetchCounts = async () => {
    try {
      const resShipments = await axios.get('http://localhost:3000/shipments');
      const allShipments = resShipments.data;

      const pendingCount = allShipments.filter(s => s.status === 'pending').length;
      const inspectingCount = allShipments.filter(s => s.status === 'inspecting').length;

      // Kéo thêm API users để đếm số tài khoản "Chờ duyệt" gắn lên bong bóng menu
      const resUsers = await axios.get('http://localhost:3000/users');
      const pendingUsersCount = resUsers.data.filter(u => u.status === 'pending').length;

      setCounts({
        shipments: pendingCount,       
        inspections: inspectingCount,  
        transports: 0, 
        users: pendingUsersCount, // <-- Đã cập nhật số thật
        reports: 0,    
        standards: 0   
      });
    } catch (error) {
      console.error("Lỗi đồng bộ thông báo:", error);
      setCounts({ shipments: 0, inspections: 0, transports: 0, users: 0, reports: 0, standards: 0 });
    }
  };

  useEffect(() => {
    fetchCounts();
    const interval = setInterval(() => {
      fetchCounts();
      setWsStatus(prev => !prev); 
    }, 10000); 
    return () => clearInterval(interval);
  }, []);

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const menuItems = [
    { name: 'Dashboard', category: 'VẬN HÀNH', icon: Fa6, iconColor: 'text-cyan-400', notify: 0 },
    { name: 'Lô hàng', category: 'VẬN HÀNH', icon: FaBoxOpen, iconColor: 'text-gray-400', notify: counts.shipments, notifyColor: 'bg-red-500 text-white' },
    { name: 'Kiểm định', category: 'VẬN HÀNH', icon: FaMicroscope, iconColor: 'text-amber-400', notify: counts.inspections, notifyColor: 'bg-amber-400 text-[#0f1923]' },
    { name: 'Vận chuyển', category: 'VẬN HÀNH', icon: FaTruckRampBox, iconColor: 'text-purple-400', notify: counts.transports, notifyColor: 'bg-purple-500 text-white' },
    { name: 'Người dùng', category: 'QUẢN TRỊ', icon: FaUsersGear, iconColor: 'text-purple-400', notify: counts.users, notifyColor: 'bg-amber-500 text-[#0f1923]' }, // <-- Bong bóng Người dùng
    { name: 'Báo cáo', category: 'QUẢN TRỊ', icon: FaChartPie, iconColor: 'text-cyan-400', notify: counts.reports, notifyColor: 'bg-cyan-500 text-[#0f1923]' },
    { name: 'Tiêu chuẩn', category: 'QUẢN TRỊ', icon: FaFileShield, iconColor: 'text-amber-400', notify: counts.standards, notifyColor: 'bg-green-500 text-white' },
  ];

  const groupedMenu = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const totalNotifications = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex h-screen bg-[#0f1923] text-[#e8edf2] font-sans selection:bg-cyan-500/30 overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-[#101827] border-r border-[#243044] flex flex-col z-20 shadow-[5px_0_20px_rgba(0,0,0,0.5)]">
        <div className="p-6 flex items-center gap-4 mb-4 border-b border-[#243044]">
          <div className="w-10 h-10 bg-cyan-400 rounded-xl flex items-center justify-center text-[#0f1923] font-black text-xl shadow-[0_0_20px_rgba(34,211,238,0.4)]">AC</div>
          <div>
            <div className="text-xl font-bold tracking-tight text-white leading-none uppercase">AgriChain</div>
            <div className="text-[10px] text-cyan-400 font-mono tracking-widest mt-1">OPERATOR SYSTEM</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar px-4 space-y-6">
          {Object.entries(groupedMenu).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-2 mb-3">{category}</h3>
              <div className="space-y-1.5">
                {items.map((item) => {
                  const isActive = activePage === item.name;
                  const IconComponent = item.icon;
                  return (
                    <div 
                      key={item.name} 
                      onClick={() => setActivePage(item.name)}
                      className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all duration-300 relative group
                        ${isActive ? 'bg-[#162030] text-cyan-400 font-bold border border-[#243044] shadow-lg' : 'text-gray-400 hover:text-white hover:bg-[#162030]/50'}
                      `}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`${item.iconColor} group-hover:scale-110 transition-transform`}><IconComponent size={18} /></div>
                        <span className="text-sm tracking-tight">{item.name}</span>
                      </div>
                      {item.notify > 0 && (
                        <div className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black shadow-sm ${isActive ? 'bg-cyan-400 text-[#0f1923]' : item.notifyColor}`}>
                          {item.notify > 99 ? '99+' : item.notify}
                        </div>
                      )}
                      {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-cyan-400 rounded-r-full shadow-[2px_0_10px_rgba(34,211,238,0.5)]" />}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-6 border-t border-[#243044]">
          <button onClick={logout} className="flex items-center gap-3 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors px-4 py-3 rounded-xl w-full font-bold justify-center">
            <LogOut size={18} /> <span className="text-sm tracking-wide">ĐĂNG XUẤT</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen relative">
        <header className="h-19 bg-[#101827]/80 backdrop-blur-md border-b border-[#243044] flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-3 bg-[#162030] px-4 py-2 rounded-full border border-[#243044]">
            <div className={`w-2.5 h-2.5 rounded-full transition-opacity duration-1000 ${wsStatus ? 'bg-green-400 shadow-[0_0_10px_#4ade80]' : 'opacity-40 bg-green-400'}`}></div>
            <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">Hệ thống ổn định · Đồng bộ Real-time</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative cursor-pointer text-gray-400 hover:text-cyan-400 transition-colors">
              <Bell size={22} />
              {totalNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-[9px] w-4 h-4 rounded-full flex items-center justify-center text-white font-black border-2 border-[#101827]">
                  {totalNotifications > 9 ? '9+' : totalNotifications}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 bg-[#162030] pl-2 pr-4 py-1.5 rounded-full border border-[#243044] cursor-pointer hover:border-cyan-400/50 transition-colors">
              <div className="w-8 h-8 bg-linear-to-tr from-cyan-400 to-blue-500 rounded-full flex items-center justify-center text-[#0f1923] font-black text-xs shadow-inner">
                {user.fullName.charAt(0)}
              </div>
              <span className="text-sm font-bold text-gray-200">{user.fullName}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          {activePage === 'Dashboard' && (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Lô đang xử lý" value={counts.shipments} delta="Đang đồng bộ thật" color="border-cyan-400" />
                <StatCard label="Chờ kiểm định" value={counts.inspections} delta="Đang đồng bộ thật" color="border-amber-400" textColor="text-amber-400" />
                <StatCard label="Cảnh báo vận chuyển" value={counts.transports} delta="Chờ API" color="border-red-400" textColor="text-red-400" />
                <StatCard label="Người dùng mới" value={counts.users} delta="Chờ duyệt" color="border-blue-400" textColor="text-blue-400" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div className="bg-[#101827] border border-[#243044] rounded-2xl overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-[#243044] flex justify-between items-center bg-[#162030]/50">
                    <h3 className="font-bold text-lg">Trạng thái vận chuyển</h3>
                    <button className="text-xs font-bold text-cyan-400 hover:text-cyan-300 tracking-wider uppercase">Xem tất cả →</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#0f1923] text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
                        <tr>
                          <th className="px-6 py-4">Mã lô</th>
                          <th className="px-6 py-4">Sản phẩm</th>
                          <th className="px-6 py-4">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#243044]">
                        <TableRow code="AGC-042" product="Cải thảo VietGAP" status="Vận chuyển" statusColor="text-purple-400 bg-purple-400/10 border-purple-400/20" />
                        <TableRow code="AGC-040" product="Cà chua bi" status="Nhập kho" statusColor="text-green-400 bg-green-400/10 border-green-400/20" />
                        <TableRow code="AGC-039" product="Súp lơ xanh" status="Thu hoạch" statusColor="text-gray-400 bg-gray-400/10 border-gray-400/20" />
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-[#101827] border border-[#243044] rounded-2xl p-6 shadow-2xl">
                   <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">Giám sát nhiệt độ chuỗi lạnh</h3>
                    <div className="flex gap-2 items-center bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></div>
                      <span className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase">Live Tracking</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <TempRow icon="❄️" value="12.3°C" label="AGC-042 · Xe 51G-38492" status="VƯỢT MỨC" color="text-red-500" barWidth="85%" barColor="bg-red-500" />
                    <TempRow icon="🌡️" value="8.7°C" label="AGC-039 · Xe 72A-11280" status="CẢNH BÁO" color="text-amber-500" barWidth="60%" barColor="bg-amber-500" />
                    <TempRow icon="✅" value="3.2°C" label="AGC-038 · Xe 51B-44101" status="AN TOÀN" color="text-green-500" barWidth="30%" barColor="bg-green-500" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePage === 'Lô hàng' && <Shipments />}
          {activePage === 'Kiểm định' && <Inspection />}
          {activePage === 'Vận chuyển' && <Transport />}
          
          {/* ---> NÚT CHUYỂN TRANG NGƯỜI DÙNG Ở ĐÂY <--- */}
          {activePage === 'Người dùng' && <Users />}
          {activePage === 'Báo cáo' && <Reports />}
          {activePage === 'Tiêu chuẩn' && <Standards />}

          {/* ĐIỀU KIỆN HIỂN THỊ DỮ LIỆU ĐANG CẬP NHẬT */}
          {activePage !== 'Dashboard' && activePage !== 'Lô hàng' && activePage !== 'Kiểm định' && activePage !== 'Vận chuyển' && activePage !== 'Người dùng' && activePage !== 'Báo cáo' && activePage !== 'Tiêu chuẩn' && (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 animate-in fade-in duration-300">
              <FaBoxOpen size={64} className="mb-6 opacity-20" />
              <h2 className="text-2xl font-bold text-gray-400">Trang {activePage}</h2>
              <p className="mt-2 text-sm">Chức năng này đang chờ kết nối Backend. Vui lòng quay lại sau.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, delta, color, textColor = "text-white" }) => (
  <div className={`bg-[#101827] p-6 rounded-2xl border-t-4 ${color} shadow-lg hover:-translate-y-1 transition-transform cursor-pointer`}>
    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">{label}</p>
    <p className={`text-4xl font-black tracking-tight ${textColor}`}>
      {value < 10 && value > 0 ? `0${value}` : value}
    </p>
    <p className="text-xs mt-3 font-medium text-gray-400">{delta}</p>
  </div>
);

const TableRow = ({ code, product, status, statusColor }) => (
  <tr className="hover:bg-[#162030] transition-colors cursor-pointer group">
    <td className="px-6 py-4 font-mono text-sm font-bold text-cyan-400">{code}</td>
    <td className="px-6 py-4 text-sm font-bold text-gray-200">{product}</td>
    <td className="px-6 py-4">
      <span className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest border ${statusColor}`}>
        {status}
      </span>
    </td>
  </tr>
);

const TempRow = ({ icon, value, label, status, color, barWidth, barColor }) => (
  <div className="bg-[#162030] p-4 rounded-xl border border-[#243044] flex items-center gap-5 hover:border-gray-600 transition-colors cursor-pointer">
    <div className="text-2xl bg-[#0f1923] w-12 h-12 flex items-center justify-center rounded-lg shadow-inner">{icon}</div>
    <div className="flex-1">
      <div className={`text-xl font-mono font-black tracking-tighter ${color}`}>{value} <span className="text-[10px] font-sans font-bold bg-gray-800 px-2 py-0.5 rounded ml-2 text-gray-300 tracking-wider">{status}</span></div>
      <div className="text-[11px] font-medium text-gray-400 mt-1">{label}</div>
    </div>
    <div className="w-32 hidden md:block">
      <div className="h-2 w-full bg-[#0f1923] rounded-full overflow-hidden shadow-inner">
        <div className={`h-full ${barColor} rounded-full`} style={{ width: barWidth }}></div>
      </div>
    </div>
  </div>
);

export default Dashboard;