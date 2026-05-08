import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, AlertTriangle, X as CloseIcon } from 'lucide-react';
import axios from 'axios';

const Shipments = () => {
  const [shipments, setShipments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('Tất cả danh mục');
  const [status, setStatus] = useState('Tất cả trạng thái');

  // --- STATE QUẢN LÝ MODAL (POPUP) ---
  const [activeModal, setActiveModal] = useState(null); // 'update', 'inspect', 'timeline', null
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    try {
      const response = await axios.get('http://localhost:3000/shipments');
      setShipments(response.data);
    } catch (error) {
      console.error("Lỗi kết nối Server:", error);
    }
  };

  const translateStatus = (dbStatus) => {
    switch (dbStatus) {
      case 'pending': return 'Chờ duyệt';
      case 'inspecting': return 'Kiểm định';
      case 'in_transit': return 'Vận chuyển';
      case 'warehoused': return 'Nhập kho';
      case 'rejected': return 'Hủy bỏ';
      default: return dbStatus;
    }
  };

  const translateInspectStatus = (dbInspect) => {
    switch (dbInspect) {
      case 'waiting': return 'Chờ';
      case 'passed': return 'Đạt';
      case 'failed': return 'Rớt';
      default: return dbInspect;
    }
  };

  const getStatusColor = (statusText) => {
    switch (statusText) {
      case 'Vận chuyển': return 'bg-purple-500/20 text-purple-400';
      case 'Kiểm định': return 'bg-cyan-500/20 text-cyan-400';
      case 'Nhập kho': return 'bg-green-500/20 text-green-400';
      case 'Chờ duyệt': return 'bg-amber-500/20 text-amber-400';
      case 'Hủy bỏ': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return { date: '--/--', time: '--:--' };
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
      time: date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };
  };

  // --- HÀM RENDER NÚT BẤM (GẮN SỰ KIỆN MỞ MODAL) ---
  const renderActionButton = (item) => {
    if (item.status === 'inspecting') {
      return (
        <button onClick={() => { setSelectedItem(item); setActiveModal('inspect'); }} className="px-4 py-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-all text-xs font-bold w-full cursor-pointer">
          Nhập KĐ
        </button>
      );
    }
    
    if (item.status === 'in_transit' && item.code === 'AGC-036') {
      return (
        <button onClick={() => alert(`Đã gửi cảnh báo khẩn cấp cho xe chở lô ${item.code}`)} className="px-4 py-1.5 rounded-lg border border-red-500/50 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-xs font-bold w-full cursor-pointer">
          Cảnh báo
        </button>
      );
    }

    if (item.status === 'in_transit' || item.status === 'pending') {
      return (
        <button onClick={() => { setSelectedItem(item); setActiveModal('update'); }} className="px-4 py-1.5 rounded-lg border border-[#243044] bg-[#162030] text-gray-300 hover:text-white hover:border-purple-400 transition-all text-xs font-bold w-full cursor-pointer">
          Cập nhật
        </button>
      );
    }

    if (item.status === 'warehoused' || item.status === 'rejected') {
      return (
        <button onClick={() => { setSelectedItem(item); setActiveModal('timeline'); }} className="px-4 py-1.5 rounded-lg border border-[#243044] bg-[#162030] text-gray-300 hover:text-white hover:border-cyan-400 transition-all text-xs font-bold w-full cursor-pointer">
          Xem
        </button>
      );
    }

    return (
      <button onClick={() => { setSelectedItem(item); setActiveModal('timeline'); }} className="px-4 py-1.5 rounded-lg border border-[#243044] bg-[#162030] text-gray-300 hover:text-white hover:border-cyan-400 transition-all text-xs font-bold w-full cursor-pointer">
        Chi tiết
      </button>
    );
  };

  const filteredShipments = shipments.filter((item) => {
    const matchSearch = item.code.toLowerCase().includes(searchTerm.toLowerCase()) || item.productName.toLowerCase().includes(searchTerm.toLowerCase()) || item.farmerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = category === 'Tất cả danh mục' || item.category === category;
    const uiStatus = translateStatus(item.status);
    const matchStatus = status === 'Tất cả trạng thái' || uiStatus === status;
    return matchSearch && matchCategory && matchStatus;
  });

  const closeModal = () => {
    setActiveModal(null);
    setSelectedItem(null);
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 flex flex-col h-full relative">
      {/* THANH CÔNG CỤ TÌM KIẾM */}
      <div className="flex flex-wrap gap-4 mb-6 items-center">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input type="text" placeholder="Tìm mã lô, sản phẩm, nông dân..." className="w-full bg-[#101827] border border-[#243044] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-cyan-400 transition-colors" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="relative">
          <select className="appearance-none bg-[#101827] border border-[#243044] rounded-xl py-2.5 pl-4 pr-10 text-sm text-gray-300 outline-none focus:border-cyan-400 cursor-pointer min-w-40 hover:bg-[#162030]" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Tất cả danh mục">Tất cả danh mục</option>
            <option value="Rau củ">Rau củ</option>
            <option value="Trái cây">Trái cây</option>
            <option value="Thịt">Thịt</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
        </div>
        <div className="relative">
          <select className="appearance-none bg-[#101827] border border-[#243044] rounded-xl py-2.5 pl-4 pr-10 text-sm text-gray-300 outline-none focus:border-cyan-400 cursor-pointer min-w-40 hover:bg-[#162030]" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="Tất cả trạng thái">Tất cả trạng thái</option>
            <option value="Chờ duyệt">Chờ duyệt</option>
            <option value="Kiểm định">Kiểm định</option>
            <option value="Vận chuyển">Vận chuyển</option>
            <option value="Nhập kho">Nhập kho</option>
            <option value="Hủy bỏ">Hủy bỏ</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
        </div>
        <button onClick={fetchShipments} className="bg-cyan-400 text-[#0f1923] font-bold py-2.5 px-6 rounded-xl hover:bg-cyan-300 cursor-pointer">
          Làm mới
        </button>
      </div>

      {/* BẢNG DỮ LIỆU */}
      <div className="bg-[#101827] border border-[#243044] rounded-2xl overflow-hidden shadow-2xl flex-1">
        <div className="overflow-x-auto h-full custom-scrollbar">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#0f1923] text-[11px] font-black text-gray-500 uppercase tracking-[0.15em] sticky top-0 z-10 border-b border-[#243044]">
              <tr>
                <th className="px-6 py-4">Mã lô</th>
                <th className="px-6 py-4">Nông sản</th>
                <th className="px-6 py-4">Nông dân</th>
                <th className="px-6 py-4">Sản lượng</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Kiểm định</th>
                <th className="px-6 py-4">Cập nhật</th>
                <th className="px-6 py-4 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243044]/50">
              {filteredShipments.map((item) => {
                const { date, time } = formatDate(item.updatedAt);
                const uiStatusText = translateStatus(item.status);
                return (
                  <tr key={item.id} className="hover:bg-[#162030]/80 transition-colors group">
                    <td className="px-6 py-4 font-mono font-bold text-cyan-400">{item.code}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-200">{item.productName}</div>
                      <div className="text-xs text-gray-500">{item.productDesc || item.category}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-200">{item.farmerName}</td>
                    <td className="px-6 py-4 font-medium text-gray-300">{item.weight} <span className="text-xs text-gray-500">kg</span></td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${getStatusColor(uiStatusText)}`}>
                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></div>
                        {uiStatusText}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-2 text-xs font-bold ${item.inspectStatus === 'passed' ? 'text-green-400' : (item.inspectStatus === 'failed' ? 'text-red-400' : 'text-amber-400')}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${item.inspectStatus === 'passed' ? 'bg-green-400' : (item.inspectStatus === 'failed' ? 'bg-red-400' : 'bg-amber-400')}`}></div>
                        {translateInspectStatus(item.inspectStatus)}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-400">
                      {item.status === 'in_transit' && item.code === 'AGC-036' ? (
                        <div className="text-amber-500 flex items-center gap-1"><AlertTriangle size={12} /><span>45ph trước</span></div>
                      ) : (
                        <>{date}<br/>{time}</>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">{renderActionButton(item)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===================== VÙNG CHỨA CÁC MODAL (POPUP) ===================== */}
      
      {/* MÀN ĐEN LÀM MỜ NỀN (Hiển thị khi có 1 modal bất kỳ đang mở) */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          
          {/* MODAL 1: CẬP NHẬT TRẠNG THÁI */}
          {activeModal === 'update' && (
            <div className="bg-[#101827] border border-[#243044] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
              <div className="p-5 border-b border-[#243044] flex justify-between items-center bg-[#162030]/50">
                <h3 className="font-bold text-white text-lg">Cập nhật trạng thái lô hàng</h3>
                <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors cursor-pointer"><CloseIcon size={20} /></button>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Chọn lô hàng</label>
                  <div className="bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-gray-300 font-mono">
                    {selectedItem?.code} · {selectedItem?.productName} ({selectedItem?.status} → update)
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Trạng thái mới</label>
                  <div className="relative">
                    <select className="w-full appearance-none bg-[#162030] border border-[#243044] rounded-xl py-3 pl-4 pr-10 text-sm text-white outline-none focus:border-cyan-400 cursor-pointer">
                      <option>Đang vận chuyển</option>
                      <option>Đã nhập kho</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Ghi chú (Audit Log)</label>
                  <textarea rows="3" placeholder="Lý do chuyển trạng thái..." className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 placeholder:text-gray-600 resize-none"></textarea>
                </div>
                <button onClick={() => { alert("Đã cập nhật!"); closeModal(); }} className="w-full bg-cyan-400 text-[#0f1923] font-bold py-3 rounded-xl hover:bg-cyan-300 transition-colors mt-2 cursor-pointer">
                  Xác nhận cập nhật
                </button>
              </div>
            </div>
          )}

          {/* MODAL 2: NHẬP KẾT QUẢ KIỂM ĐỊNH */}
          {activeModal === 'inspect' && (
            <div className="bg-[#101827] border border-[#243044] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
              <div className="p-5 border-b border-[#243044] flex justify-between items-center bg-[#162030]/50">
                <h3 className="font-bold text-white text-lg">Nhập kết quả kiểm định · <span className="text-cyan-400 font-mono">{selectedItem?.code}</span></h3>
                <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors cursor-pointer"><CloseIcon size={20} /></button>
              </div>
              <div className="p-6 space-y-5">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
                  <div className="text-amber-500 text-sm">ℹ</div>
                  <div className="text-sm text-amber-500/80">
                    Tiêu chuẩn áp dụng: <span className="font-bold text-amber-400 ml-2 mr-2">VietGAP Rau củ</span> — Max 0.05ppm thuốc trừ sâu
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Thuốc trừ sâu (PPM)</label>
                    <input type="number" defaultValue="0.032" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Vi sinh (CFU/G)</label>
                    <input type="number" defaultValue="67" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Số chứng nhận Lab</label>
                  <input type="text" defaultValue="LAB-2025-06-0842" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Ghi chú</label>
                  <textarea rows="2" defaultValue="Mẫu đạt, lấy tại điểm xuất phát" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 resize-none"></textarea>
                </div>
                <div className="flex gap-4 pt-2">
                  <button onClick={() => { alert("Đã phê duyệt!"); closeModal(); }} className="flex-3 bg-[#1a3831] border border-green-500/30 text-green-400 font-bold py-3 rounded-xl hover:bg-[#1f423a] transition-colors cursor-pointer">
                    ✓ Phê duyệt — Đạt chuẩn
                  </button>
                  <button onClick={() => { alert("Đã từ chối!"); closeModal(); }} className="flex-1 bg-[#3d2026] border border-red-500/30 text-red-400 font-bold py-3 rounded-xl hover:bg-[#4a272e] transition-colors cursor-pointer">
                    ✕ Từ chối
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL 3: TIMELINE / CHI TIẾT */}
          {activeModal === 'timeline' && (
            <div className="bg-[#101827] border border-[#243044] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
              <div className="p-5 border-b border-[#243044] flex justify-between items-center bg-[#162030]/50">
                <h3 className="font-bold text-white text-lg">Lô hàng {selectedItem?.code}</h3>
                <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors cursor-pointer"><CloseIcon size={20} /></button>
              </div>
              <div className="p-6">
                {/* Tabs trạng thái */}
                <div className="grid grid-cols-5 border border-[#243044] rounded-xl overflow-hidden mb-8 text-center text-xs font-bold">
                  <div className="bg-[#1a3831] text-green-400 py-3 border-r border-[#243044] flex flex-col"><span className="text-[10px] opacity-70">01</span>Thu hoạch</div>
                  <div className="bg-[#1a3831] text-green-400 py-3 border-r border-[#243044] flex flex-col"><span className="text-[10px] opacity-70">02</span>Kiểm định</div>
                  <div className="bg-[#162b3b] text-cyan-400 py-3 border-r border-[#243044] flex flex-col"><span className="text-[10px] opacity-70">03</span>Vận chuyển</div>
                  <div className="bg-[#101827] text-gray-500 py-3 border-r border-[#243044] flex flex-col"><span className="text-[10px] opacity-70">04</span>Nhập kho</div>
                  <div className="bg-[#101827] text-gray-500 py-3 flex flex-col"><span className="text-[10px] opacity-70">05</span>Đã bán</div>
                </div>

                {/* Dòng thời gian */}
                <div className="pl-4 border-l-2 border-[#243044] space-y-6 relative ml-2 mb-8">
                  <div className="relative">
                    <div className="absolute -left-5.25 top-1.5 w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
                    <h4 className="font-bold text-white text-sm">Thu hoạch — Tạo lô hàng</h4>
                    <p className="text-xs text-gray-400 mt-1">12/06/2025 06:30 · Trần Văn An</p>
                    <p className="text-xs text-gray-500 mt-0.5">320kg cải thảo · Lâm Đồng · VietGAP</p>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-5.25 top-1.5 w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
                    <h4 className="font-bold text-white text-sm">Kiểm định đạt chuẩn VietGAP</h4>
                    <p className="text-xs text-gray-400 mt-1">12/06/2025 14:15 · Nguyễn Kiểm Định</p>
                    <p className="text-xs text-gray-500 mt-0.5 font-mono">Pesticide: 0.030ppm / 0.05 · Vi sinh: 45 CFU · Số chứng nhận: LAB-0821</p>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-5.25 top-1.5 w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
                    <h4 className="font-bold text-white text-sm">Bắt đầu vận chuyển</h4>
                    <p className="text-xs text-gray-400 mt-1">13/06/2025 05:00 · Điều phối viên</p>
                    <p className="text-xs text-gray-500 mt-0.5">Xe lạnh 51G-38492 · Lâm Đồng → TP.HCM</p>
                  </div>
                </div>

                <div className="border-t border-[#243044] pt-6 flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Cập nhật trạng thái tiếp theo</label>
                    <div className="flex gap-3">
                      <button className="flex-1 bg-[#1a3831] border border-green-500/30 text-green-400 font-bold py-2.5 rounded-xl hover:bg-[#1f423a] transition-colors cursor-pointer">Xác nhận nhập kho</button>
                      <button className="flex-1 bg-[#162030] border border-[#243044] text-gray-300 font-bold py-2.5 rounded-xl hover:text-white transition-colors cursor-pointer">Thêm ghi chú</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Shipments;