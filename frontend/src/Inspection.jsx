import React, { useState, useEffect } from 'react';
import { Check, X, ChevronDown, TestTube2 } from 'lucide-react';
import axios from 'axios';

const Inspection = () => {
  // --- STATE DỮ LIỆU ---
  const [pendingShipments, setPendingShipments] = useState([]);
  const [history, setHistory] = useState([]);

  const standards = [
    { id: 'vgap_rau', label: 'VietGAP Rau củ', maxPesticide: 0.05 },
    { id: 'vgap_trai', label: 'VietGAP Trái cây', maxPesticide: 0.10 },
    { id: 'tcvn_thit', label: 'TCVN Thịt tươi', maxPesticide: 0.01 },
    { id: 'tcvn_ngu', label: 'Tiêu chuẩn Ngũ cốc', maxPesticide: 0.20 },
  ];

  // --- STATE FORM ---
  const [selectedShipment, setSelectedShipment] = useState('');
  const [selectedStandard, setSelectedStandard] = useState(standards[0]);
  const [pesticideInput, setPesticideInput] = useState('0.00');
  const [microInput, setMicroInput] = useState('0');
  const [labId, setLabId] = useState('');
  const [note, setNote] = useState('');

  const isPesticideSafe = parseFloat(pesticideInput) <= selectedStandard.maxPesticide;

  // --- GỌI API LẤY DỮ LIỆU ---
  const fetchData = async () => {
    try {
      const shipRes = await axios.get('http://localhost:3000/shipments');
      const inspecting = shipRes.data.filter(s => s.status === 'inspecting');
      setPendingShipments(inspecting);

      const histRes = await axios.get('http://localhost:3000/inspections/history');
      setHistory(histRes.data);
    } catch (error) {
      console.error("Lỗi tải dữ liệu kiểm định", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- HÀM GỬI KẾT QUẢ KIỂM ĐỊNH LÊN SERVER ---
  const submitInspection = async (resultType) => {
    if (!selectedShipment) return alert("Vui lòng chọn lô hàng!");
    
    // Khóa bảo vệ: Không cho phép gửi số âm
    if (parseFloat(pesticideInput) < 0 || parseFloat(microInput) < 0) {
      return alert("Chỉ số kiểm định không được là số âm!");
    }
    
    const payload = {
      shipmentCode: selectedShipment,
      standardApplied: selectedStandard.label,
      pesticideResult: parseFloat(pesticideInput),
      microorganismResult: microInput,
      labCertificate: labId,
      finalResult: resultType,
      note: note
    };

    try {
      await axios.post('http://localhost:3000/inspections', payload);
      alert(`Đã lưu kết quả: ${resultType}`);
      
      setSelectedShipment('');
      setPesticideInput('0.00');
      setMicroInput('0');
      setLabId('');
      setNote('');
      
      fetchData();
    } catch (error) {
      console.error("Lỗi lưu kết quả", error);
      alert("Có lỗi xảy ra khi lưu kết quả!");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '--/--';
    const d = new Date(dateString);
    return `${d.getDate()}/${d.getMonth()+1} ${d.getHours()}:${d.getMinutes()}`;
  };

  // --- HÀM CHẶN NHẬP DẤU TRỪ VÀ CÁC KÝ TỰ LẠ ---
  const preventNegativeInput = (e) => {
    if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 h-full animate-in fade-in duration-500">
      
      {/* CỘT TRÁI: FORM NHẬP KẾT QUẢ */}
      <div className="w-full md:w-100 bg-[#162030] border border-[#243044] rounded-2xl p-6 shadow-2xl flex flex-col">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <TestTube2 className="text-cyan-400" size={20} />
          Nhập kết quả kiểm định
        </h2>

        <div className="space-y-5 flex-1">
          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Chọn lô hàng cần kiểm định</label>
            <div className="relative">
              <select 
                className="w-full appearance-none bg-[#101827] border border-cyan-400/50 rounded-xl py-3 pl-4 pr-10 text-sm text-white outline-none cursor-pointer"
                value={selectedShipment} onChange={(e) => setSelectedShipment(e.target.value)}
              >
                <option value="">— Chọn lô hàng —</option>
                {pendingShipments.map(s => (
                  <option key={s.id} value={s.code}>{s.code} · {s.productName} ({s.weight}kg)</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Tiêu chuẩn áp dụng</label>
            <div className="relative">
              <select 
                className="w-full appearance-none bg-[#101827] border border-[#243044] rounded-xl py-3 pl-4 pr-10 text-sm text-gray-200 outline-none cursor-pointer focus:border-cyan-400"
                onChange={(e) => setSelectedStandard(standards.find(s => s.id === e.target.value))}
              >
                {standards.map(std => (
                  <option key={std.id} value={std.id}>{std.label} — max {std.maxPesticide.toFixed(2)}ppm</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Thuốc trừ sâu (ppm)</label>
              <input 
                type="number" step="0.01" min="0"
                onKeyDown={preventNegativeInput}
                className={`w-full bg-[#101827] border rounded-xl py-3 px-4 text-sm outline-none font-mono ${!isPesticideSafe ? 'border-red-500 text-red-400' : 'border-[#243044] text-white focus:border-cyan-400'}`}
                value={pesticideInput} onChange={(e) => setPesticideInput(e.target.value)}
              />
              {!isPesticideSafe && <p className="text-[10px] text-red-400 mt-1">Vượt ngưỡng {selectedStandard.maxPesticide}</p>}
            </div>
            <div className="flex-1">
              <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Vi sinh vật (CFU/g)</label>
              <input 
                type="number" min="0"
                onKeyDown={preventNegativeInput}
                className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono"
                value={microInput} onChange={(e) => setMicroInput(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Số chứng nhận phòng Lab</label>
            <input 
              type="text" placeholder="VD: LAB-2025-06-..."
              className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 placeholder:text-gray-600 font-mono"
              value={labId} onChange={(e) => setLabId(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Ghi chú</label>
            <textarea 
              rows="3" placeholder="Mẫu kiểm tra tại điểm xuất phát..."
              className="w-full bg-[#101827] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 placeholder:text-gray-600 resize-none"
              value={note} onChange={(e) => setNote(e.target.value)}
            ></textarea>
          </div>
        </div>

        <div className="flex gap-4 mt-6">
          <button onClick={() => submitInspection('Đạt')} className="flex-1 bg-green-500/10 border border-green-500/50 hover:bg-green-500/20 text-green-400 rounded-xl py-3 font-bold flex flex-col items-center justify-center transition-colors">
            <Check size={18} className="mb-1" />
            <span className="text-xs uppercase tracking-wider">Đạt chuẩn<br/>Cho qua</span>
          </button>
          <button onClick={() => submitInspection('Không đạt')} className="flex-1 bg-red-500/10 border border-red-500/50 hover:bg-red-500/20 text-red-400 rounded-xl py-3 font-bold flex flex-col items-center justify-center transition-colors">
            <X size={18} className="mb-1" />
            <span className="text-xs uppercase tracking-wider">Không đạt<br/>Tiêu hủy</span>
          </button>
        </div>
      </div>

      {/* CỘT PHẢI: LỊCH SỬ TỪ BACKEND */}
      <div className="flex-1 bg-[#101827] border border-[#243044] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="p-6 border-b border-[#243044] bg-[#162030]/50">
          <h2 className="text-lg font-bold text-white">Lịch sử kiểm định gần đây</h2>
        </div>
        
        <div className="overflow-x-auto flex-1 custom-scrollbar p-6 pt-0">
          <table className="w-full text-sm text-left mt-4">
            <thead className="text-[11px] font-black text-gray-500 uppercase tracking-widest border-b border-[#243044]">
              <tr>
                <th className="pb-4 pr-6">Lô hàng</th>
                <th className="pb-4 px-6">Kết quả</th>
                <th className="pb-4 px-6">Pesticide</th>
                <th className="pb-4 pl-6 text-right">Ngày</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243044]/50">
              {history.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-8 text-gray-500">Chưa có dữ liệu kiểm định</td></tr>
              ) : history.map((item, index) => (
                <tr key={index} className="hover:bg-[#162030] transition-colors">
                  <td className="py-4 pr-6 font-mono font-bold text-cyan-400">{item.shipmentCode}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${item.finalResult === 'Đạt' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                      {item.finalResult}
                    </span>
                  </td>
                  <td className={`py-4 px-6 font-mono font-bold ${item.finalResult === 'Đạt' ? 'text-green-400' : 'text-red-400'}`}>
                    {Number(item.pesticideResult).toFixed(3)} <span className="text-[10px] font-sans opacity-70">ppm</span>
                  </td>
                  <td className="py-4 pl-6 text-right font-mono text-xs text-gray-400">
                    {formatDate(item.createdAt).split(' ')[0]}<br/>{formatDate(item.createdAt).split(' ')[1]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Inspection;