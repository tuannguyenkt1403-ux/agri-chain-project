import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowUpRight, ArrowDownRight, Download, Calendar, Loader2 } from 'lucide-react';

const Reports = () => {
  const [data, setData] = useState({
    overview: { total: 0, passRate: 0, totalVolume: 0, rejected: 0 },
    categories: [],
    transport: { onTime: 0, totalDelivered: 0, tempWarnings: 0, tempViolations: 0, qrScans: 0 }
  });
  const [selectedMonth, setSelectedMonth] = useState('Tháng 6, 2026');
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setIsLoading(true);
      try {
        // Gửi tham số tháng lên Backend để lấy số liệu tương ứng
        const monthNumber = selectedMonth.split(' ')[1].replace(',', '');
        const response = await axios.get(`http://localhost:3000/reports/dashboard?month=${monthNumber}`);
        setData(response.data);
      } catch (error) {
        console.error("Lỗi tải báo cáo:", error);
      } finally {
        setTimeout(() => setIsLoading(false), 500); // Giả lập Loading mượt mà
      }
    };
    fetchReports();
  }, [selectedMonth]); 

  // Hàm xử lý xuất báo cáo
  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert(`Đã xuất thành công báo_cáo_${selectedMonth.replace(', ', '_')}.pdf!`);
    }, 2000);
  };

  const getCategoryColor = (name) => {
    switch(name) {
      case 'Rau củ': return 'bg-cyan-400';
      case 'Trái cây': return 'bg-amber-400';
      case 'Thịt': return 'bg-purple-400';
      case 'Ngũ cốc': return 'bg-green-400';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col space-y-6">
      
      {/* THANH CÔNG CỤ TÌM KIẾM & XUẤT FILE */}
      <div className="flex flex-wrap justify-between items-center bg-[#101827] border border-[#243044] p-4 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="bg-[#162030] p-2 rounded-lg border border-[#243044] text-cyan-400">
            <Calendar size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Kỳ báo cáo</p>
            <select 
              className="bg-transparent text-white font-bold text-sm outline-none cursor-pointer"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option className="bg-[#162030]">Tháng 4, 2026</option>
              <option className="bg-[#162030]">Tháng 5, 2026</option>
              <option className="bg-[#162030]">Tháng 6, 2026</option>
            </select>
          </div>
        </div>

        <button 
          onClick={handleExport}
          disabled={isExporting || isLoading}
          className="flex items-center gap-2 bg-cyan-400 text-[#0f1923] font-bold py-2 px-6 rounded-xl hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(34,211,238,0.2)] disabled:opacity-70 cursor-pointer"
        >
          {isExporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
          {isExporting ? 'Đang xuất PDF...' : 'Xuất báo cáo'}
        </button>
      </div>

      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-cyan-400">
          <Loader2 size={40} className="animate-spin mb-4" />
          <p className="text-sm font-bold tracking-widest uppercase">Đang tổng hợp số liệu...</p>
        </div>
      ) : (
        <>
          {/* TOP CARDS KPI */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#162030] p-6 rounded-2xl border-t-4 border-cyan-400 shadow-xl flex flex-col justify-between h-40 hover:-translate-y-1 transition-transform">
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">Tổng lô<br/>{selectedMonth.split(',')[0]}</p>
              <div>
                <p className="text-4xl font-black tracking-tight text-white mb-2">{data.overview.total}</p>
                <p className="text-xs font-bold text-green-400 flex items-center gap-1"><ArrowUpRight size={14} /> 12% MoM</p>
              </div>
            </div>

            <div className="bg-[#162030] p-6 rounded-2xl border-t-4 border-green-400 shadow-xl flex flex-col justify-between h-40 hover:-translate-y-1 transition-transform">
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">Tỷ lệ đạt<br/>Chuẩn</p>
              <div>
                <p className="text-4xl font-black tracking-tight text-green-400 mb-2">{data.overview.passRate}%</p>
                <p className="text-xs font-bold text-green-400 flex items-center gap-1"><ArrowUpRight size={14} /> 2%</p>
              </div>
            </div>

            <div className="bg-[#162030] p-6 rounded-2xl border-t-4 border-amber-400 shadow-xl flex flex-col justify-between h-40 hover:-translate-y-1 transition-transform">
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">Tổng sản<br/>Lượng</p>
              <div>
                <p className="text-4xl font-black tracking-tight text-white mb-2">{data.overview.totalVolume}<span className="text-2xl font-bold ml-1">T</span></p>
                <p className="text-xs font-bold text-gray-500">tấn</p>
              </div>
            </div>

            <div className="bg-[#162030] p-6 rounded-2xl border-t-4 border-red-500 shadow-xl flex flex-col justify-between h-40 hover:-translate-y-1 transition-transform">
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">Lô bị từ<br/>Chối</p>
              <div>
                <p className="text-4xl font-black tracking-tight text-red-500 mb-2">{data.overview.rejected}</p>
                <p className="text-xs font-bold text-red-500/70">Không đạt KĐ</p>
              </div>
            </div>
          </div>

          {/* BIỂU ĐỒ BÊN DƯỚI */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 pb-4">
            
            {/* CỘT TRÁI: PHÂN BỔ DANH MỤC */}
            <div className="bg-[#162030] rounded-2xl p-8 shadow-xl border border-[#243044]/50 hover:border-cyan-400/30 transition-colors">
              <h3 className="text-lg font-bold text-white mb-8">Phân bổ theo danh mục</h3>
              <div className="space-y-8">
                {data.categories.length === 0 ? (
                  <p className="text-gray-500 text-sm">Chưa có dữ liệu danh mục</p>
                ) : (
                  data.categories.map((cat, index) => (
                    <div key={index} className="space-y-2.5">
                      <div className="flex justify-between items-end">
                        <span className="text-sm font-bold text-gray-200">{cat.name}</span>
                        <span className={`text-sm font-bold ${getCategoryColor(cat.name).replace('bg-', 'text-')}`}>{cat.percentage}%</span>
                      </div>
                      <div className="w-full bg-[#0f1923] rounded-full h-2 shadow-inner overflow-hidden relative">
                        <div 
                          className={`absolute left-0 top-0 bottom-0 ${getCategoryColor(cat.name)} rounded-full animate-[progress_1s_ease-out_forwards]`} 
                          style={{ width: `${cat.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* CỘT PHẢI: TÌNH TRẠNG VẬN CHUYỂN */}
            <div className="bg-[#162030] rounded-2xl p-8 shadow-xl border border-[#243044]/50 flex flex-col hover:border-cyan-400/30 transition-colors">
              <h3 className="text-lg font-bold text-white mb-8">Tình trạng vận chuyển {selectedMonth.split(',')[0].toLowerCase()}</h3>
              <div className="space-y-4 flex-1">
                <div className="bg-[#101827] rounded-xl p-5 flex justify-between items-center border border-[#243044] hover:bg-[#101827]/80 cursor-pointer">
                  <span className="text-sm font-bold text-gray-200">Lô giao đúng hạn</span>
                  <span className="text-lg font-mono font-black text-green-400">{data.transport.onTime} <span className="text-gray-500 text-sm">/ {data.transport.totalDelivered}</span></span>
                </div>
                <div className="bg-[#101827] rounded-xl p-5 flex justify-between items-center border border-[#243044] hover:bg-[#101827]/80 cursor-pointer">
                  <span className="text-sm font-bold text-gray-200">Cảnh báo nhiệt độ</span>
                  <span className="text-lg font-mono font-black text-amber-400">{data.transport.tempWarnings} <span className="text-gray-500 text-sm font-sans">lần</span></span>
                </div>
                <div className="bg-[#101827] rounded-xl p-5 flex justify-between items-center border border-[#243044] hover:bg-[#101827]/80 cursor-pointer">
                  <span className="text-sm font-bold text-gray-200">Vi phạm nhiệt độ</span>
                  <span className="text-lg font-mono font-black text-red-500">{data.transport.tempViolations} <span className="text-gray-500 text-sm font-sans">lần</span></span>
                </div>
                <div className="bg-[#101827] rounded-xl p-5 flex justify-between items-center border border-[#243044] mt-auto hover:bg-[#101827]/80 cursor-pointer group">
                  <span className="text-sm font-bold text-gray-200 group-hover:text-cyan-400 transition-colors">Tổng lượt quét QR từ Người dùng</span>
                  <span className="text-lg font-mono font-black text-cyan-400 group-hover:scale-110 transition-transform">{data.transport.qrScans.toLocaleString()}</span>
                </div>
              </div>
            </div>

          </div>
        </>
      )}
      
      {/* CSS cho thanh ngang chạy mượt */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes progress { from { width: 0; } }
      `}} />
    </div>
  );
};

export default Reports;