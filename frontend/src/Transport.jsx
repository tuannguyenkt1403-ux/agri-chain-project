import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Transport = () => {
  // --- STATE DỮ LIỆU ---
  const [activeShipments, setActiveShipments] = useState([]); // Lấy từ bảng shipments
  const [liveLogs, setLiveLogs] = useState([]); // Lấy từ bảng transport_logs

  // --- STATE FORM CẬP NHẬT (Dùng khi ko có Arduino) ---
  const [selectedShipment, setSelectedShipment] = useState('');
  const [licensePlate, setLicensePlate] = useState('51G-38492');
  const [lat, setLat] = useState('10.762622');
  const [lng, setLng] = useState('106.660172');
  const [temp, setTemp] = useState('4.5');
  const [humidity, setHumidity] = useState('85');
  const [note, setNote] = useState('');

  // Tự động tính cảnh báo trên UI
  const tempVal = parseFloat(temp || 0);
  let currentStatus = 'NORMAL';
  if (tempVal >= 8.0 && tempVal <= 10.0) currentStatus = 'WARNING';
  if (tempVal > 10.0) currentStatus = 'CRITICAL';

  // Kéo dữ liệu từ Backend
  const fetchData = async () => {
    try {
      // 1. Lấy danh sách lô đang Vận chuyển
      const shipRes = await axios.get('http://localhost:3000/shipments');
      const inTransit = shipRes.data.filter(s => s.status === 'in_transit');
      setActiveShipments(inTransit);

      // 2. Lấy log nhiệt độ mới nhất
      const logRes = await axios.get('http://localhost:3000/transports/active');
      setLiveLogs(logRes.data);
    } catch (error) {
      console.error("Lỗi lấy dữ liệu vận chuyển:", error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Tự động Refresh mỗi 5s
    return () => clearInterval(interval);
  }, []);

  // Gửi Log Lên Server
  const submitLog = async () => {
    if (!selectedShipment) return alert("Vui lòng chọn lô hàng!");
    
    const payload = {
      shipmentCode: selectedShipment,
      licensePlate,
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      temperature: tempVal,
      humidity: parseFloat(humidity),
      note
    };

    try {
      await axios.post('http://localhost:3000/transports/log', payload);
      setNote(''); // Xóa note
      fetchData(); // Kéo data mới liền
    } catch (error) {
      console.error("Lỗi gửi log:", error);
      alert("Không thể lưu cập nhật!");
    }
  };

  // Kiểm tra xem có lô nào đang bị CRITICAL không để bật Banner
  const criticalLogs = liveLogs.filter(log => log.statusAlert === 'CRITICAL');
  const hasCritical = criticalLogs.length > 0;

  return (
    <div className="flex flex-col gap-6 h-full animate-in fade-in duration-500">
      
      {/* BANNER CẢNH BÁO KHẨN CẤP (Chỉ hiện khi có lỗi) */}
      {hasCritical && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center gap-4 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
          <div className="text-red-400 text-sm font-bold tracking-wide">
            CRITICAL: {criticalLogs.map(l => `${l.shipmentCode} · ${l.temperature}°C vượt ngưỡng`).join(' | ')} — Liên hệ tài xế ngay!
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6 flex-1">
        
        {/* CỘT TRÁI: FORM CẬP NHẬT HÀNH TRÌNH */}
        <div className="w-full md:w-80 bg-[#162030] border border-[#243044] rounded-2xl p-6 shadow-2xl flex flex-col">
          <h2 className="text-lg font-bold text-white mb-6">Cập nhật hành trình</h2>

          <div className="space-y-5 flex-1">
            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Lô hàng</label>
              <select 
                className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400"
                value={selectedShipment} onChange={(e) => setSelectedShipment(e.target.value)}
              >
                <option value="">— Chọn lô vận chuyển —</option>
                {activeShipments.map(s => (
                  <option key={s.id} value={s.code}>{s.code} · {s.productName}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Latitude</label>
                <input type="number" step="0.000001" className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={lat} onChange={e => setLat(e.target.value)} />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Longitude</label>
                <input type="number" step="0.000001" className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={lng} onChange={e => setLng(e.target.value)} />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Nhiệt độ (°C)</label>
                <input type="number" step="0.1" className={`w-full bg-[#101827] border rounded-xl py-3 px-4 text-sm outline-none font-mono ${currentStatus === 'CRITICAL' ? 'border-red-500 text-red-400' : currentStatus === 'WARNING' ? 'border-amber-500 text-amber-400' : 'border-[#243044] text-white focus:border-cyan-400'}`} value={temp} onChange={e => setTemp(e.target.value)} />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Độ ẩm (%)</label>
                <input type="number" className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={humidity} onChange={e => setHumidity(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Tình trạng nhiệt độ</label>
              <div className="py-2">
                {currentStatus === 'NORMAL' && <span className="bg-green-500/20 text-green-400 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">● NORMAL</span>}
                {currentStatus === 'WARNING' && <span className="bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">● WARNING</span>}
                {currentStatus === 'CRITICAL' && <span className="bg-red-500/20 text-red-400 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">● CRITICAL</span>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Ghi chú</label>
              <textarea rows="3" placeholder="Tình trạng xe, điều kiện bảo quản..." className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 resize-none" value={note} onChange={e => setNote(e.target.value)}></textarea>
            </div>
          </div>

          <button onClick={submitLog} className="w-full mt-6 bg-cyan-400 text-[#0f1923] font-bold py-3.5 rounded-xl hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(34,211,238,0.2)]">
            Lưu cập nhật
          </button>
        </div>

        {/* CỘT PHẢI: BẢNG LIVE TRACKING */}
        <div className="flex-1 bg-[#101827] border border-[#243044] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="p-6 border-b border-[#243044] bg-[#162030]/50">
            <h2 className="text-lg font-bold text-white">Xe đang vận chuyển</h2>
          </div>
          
          <div className="overflow-x-auto flex-1 custom-scrollbar p-6 pt-0">
            <table className="w-full text-sm text-left mt-4 whitespace-nowrap">
              <thead className="text-[11px] font-black text-gray-500 uppercase tracking-widest border-b border-[#243044]">
                <tr>
                  <th className="pb-4 pr-6">Lô</th>
                  <th className="pb-4 px-6">BKS Xe</th>
                  <th className="pb-4 px-6">Nhiệt độ</th>
                  <th className="pb-4 pl-6 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#243044]/50">
                {liveLogs.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-10 text-gray-500">Chưa có dữ liệu hành trình mới</td></tr>
                ) : (
                  liveLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#162030] transition-colors">
                      <td className="py-4 pr-6 font-mono font-bold text-cyan-400">{log.shipmentCode}</td>
                      <td className="py-4 px-6 font-mono text-gray-300">{log.licensePlate}</td>
                      <td className={`py-4 px-6 font-mono font-bold text-lg ${log.statusAlert === 'CRITICAL' ? 'text-red-400' : log.statusAlert === 'WARNING' ? 'text-amber-400' : 'text-green-400'}`}>
                        {Number(log.temperature).toFixed(1)}°C
                      </td>
                      <td className="py-4 pl-6 text-right">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${log.statusAlert === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : log.statusAlert === 'WARNING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                          <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                          {log.statusAlert}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Transport;