import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X as CloseIcon } from 'lucide-react';

const Standards = () => {
  const [standards, setStandards] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null); // null = Thêm mới, có ID = Cập nhật
  
  // State form
  const [formData, setFormData] = useState({
    category: 'Rau củ', name: '', maxPesticide: '', maxMicroorganism: '', minTemp: '', maxTemp: '', status: 'active'
  });

  const fetchStandards = async () => {
    try {
      const response = await axios.get('http://localhost:3000/standards');
      setStandards(response.data);
    } catch (error) {
      console.error("Lỗi tải tiêu chuẩn:", error);
    }
  };

  useEffect(() => { fetchStandards(); }, []);

  // Mở modal Thêm mới
  const handleAddNew = () => {
    setEditId(null);
    setFormData({ category: 'Rau củ', name: '', maxPesticide: '', maxMicroorganism: '', minTemp: '', maxTemp: '', status: 'active' });
    setIsModalOpen(true);
  };

  // Mở modal Sửa
  const handleEdit = (item) => {
    setEditId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  // Submit Form (Xử lý cả Thêm và Sửa)
  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
        maxPesticide: parseFloat(formData.maxPesticide),
        maxMicroorganism: parseInt(formData.maxMicroorganism),
        minTemp: parseFloat(formData.minTemp),
        maxTemp: parseFloat(formData.maxTemp),
      };

      if (editId) {
        await axios.patch(`http://localhost:3000/standards/${editId}`, payload);
      } else {
        await axios.post('http://localhost:3000/standards', payload);
      }
      
      setIsModalOpen(false);
      fetchStandards();
    } catch (error) {
      alert("Lỗi khi lưu tiêu chuẩn!");
    }
  };

  // Helpers UI
  const getCategoryColor = (cat) => {
    switch(cat) {
      case 'Rau củ': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Trái cây': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'Thịt': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'Ngũ cốc': return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col relative">
      
      <div className="flex justify-end mb-6">
        <button onClick={handleAddNew} className="bg-cyan-400 text-[#0f1923] font-bold py-2.5 px-6 rounded-xl hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(34,211,238,0.2)] cursor-pointer">
          + Thêm tiêu chuẩn
        </button>
      </div>

      <div className="bg-[#101827] border border-[#243044] rounded-2xl overflow-hidden shadow-2xl flex-1">
        <div className="overflow-x-auto h-full custom-scrollbar">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#162030]/50 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] border-b border-[#243044]">
              <tr>
                <th className="px-6 py-5">Danh mục</th>
                <th className="px-6 py-5">Tên tiêu chuẩn</th>
                <th className="px-6 py-5">Max Pesticide</th>
                <th className="px-6 py-5">Max Vi sinh</th>
                <th className="px-6 py-5">Nhiệt độ</th>
                <th className="px-6 py-5">Trạng thái</th>
                <th className="px-6 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243044]/50">
              {standards.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-10 text-gray-500">Hệ thống chưa có bộ tiêu chuẩn nào.</td></tr>
              ) : (
                standards.map((item) => (
                  <tr key={item.id} className="hover:bg-[#162030] transition-colors">
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${getCategoryColor(item.category)}`}>
                        <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-bold text-gray-200">
                      {item.name.split(' ').map((word, i) => i === 0 ? <span key={i} className="text-white block">{word}</span> : <span key={i} className="text-gray-400 font-normal">{word} </span>)}
                    </td>
                    <td className="px-6 py-5 font-mono text-green-400 font-bold text-base">
                      {item.maxPesticide} <span className="text-xs text-green-400/50 font-sans ml-1">ppm</span>
                    </td>
                    <td className="px-6 py-5 font-mono text-blue-400 font-bold text-base">
                      {item.maxMicroorganism} <span className="text-xs text-blue-400/50 font-sans ml-1">CFU</span>
                    </td>
                    <td className="px-6 py-5 font-mono text-cyan-400 font-bold text-base">
                      {item.minTemp}–{item.maxTemp} <span className="text-xs text-cyan-400/50 font-sans ml-0.5">°C</span>
                    </td>
                    <td className="px-6 py-5">
                      {item.status === 'active' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-green-400"><div className="w-1.5 h-1.5 rounded-full bg-green-400"></div> Đang dùng</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-500"><div className="w-1.5 h-1.5 rounded-full bg-gray-500"></div> Ngừng dùng</span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button onClick={() => handleEdit(item)} className="px-4 py-1.5 rounded-lg border border-[#243044] bg-[#162030] text-gray-300 hover:text-white hover:border-cyan-400 transition-all text-xs font-bold cursor-pointer">
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM/SỬA TIÊU CHUẨN */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#101827] border border-[#243044] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-[#243044] flex justify-between items-center bg-[#162030]/50">
              <h3 className="font-bold text-white text-lg">{editId ? 'Cập nhật tiêu chuẩn' : 'Thêm tiêu chuẩn mới'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white transition-colors cursor-pointer"><CloseIcon size={20} /></button>
            </div>
            
            <div className="p-6 space-y-5">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Danh mục</label>
                  <select className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 cursor-pointer" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option>Rau củ</option>
                    <option>Trái cây</option>
                    <option>Thịt</option>
                    <option>Ngũ cốc</option>
                  </select>
                </div>
                <div className="flex-2">
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Tên Tiêu chuẩn</label>
                  <input type="text" placeholder="VD: VietGAP Rau củ" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Pesticide (ppm)</label>
                  <input type="number" step="0.01" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={formData.maxPesticide} onChange={e => setFormData({...formData, maxPesticide: e.target.value})} />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Vi sinh (CFU)</label>
                  <input type="number" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={formData.maxMicroorganism} onChange={e => setFormData({...formData, maxMicroorganism: e.target.value})} />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Nhiệt độ Min (°C)</label>
                  <input type="number" step="0.1" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={formData.minTemp} onChange={e => setFormData({...formData, minTemp: e.target.value})} />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Nhiệt độ Max (°C)</label>
                  <input type="number" step="0.1" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={formData.maxTemp} onChange={e => setFormData({...formData, maxTemp: e.target.value})} />
                </div>
                {editId && (
                  <div className="flex-1">
                    <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Trạng thái</label>
                    <select className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 cursor-pointer" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                      <option value="active">Đang dùng</option>
                      <option value="inactive">Ngừng dùng</option>
                    </select>
                  </div>
                )}
              </div>

              <button onClick={handleSubmit} className="w-full bg-cyan-400 text-[#0f1923] font-bold py-3.5 rounded-xl hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(34,211,238,0.2)] mt-4 cursor-pointer">
                {editId ? 'Lưu cập nhật' : 'Xác nhận tạo tiêu chuẩn'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Standards;