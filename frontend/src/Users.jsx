import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X as CloseIcon } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // State form tạo mới
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('farmer');

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:3000/users');
      setUsers(response.data);
    } catch (error) {
      console.error("Lỗi lấy dữ liệu người dùng:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Gọi API đổi trạng thái từ pending -> active
  const handleApprove = async (id) => {
    try {
      await axios.patch(`http://localhost:3000/users/${id}/status`, { status: 'active' });
      fetchUsers(); // Tự động load lại bảng
    } catch (error) {
      alert("Lỗi khi duyệt người dùng!");
    }
  };

  // Gọi API tạo người dùng mới bởi Admin
  const handleAddUser = async () => {
    if (!newFullName || !newEmail) return alert("Vui lòng điền đủ thông tin!");
    
    try {
      // GỌI ĐÚNG API DÀNH RIÊNG CHO ADMIN
      await axios.post('http://localhost:3000/users/admin-create', {
        fullName: newFullName,
        email: newEmail,
        role: newRole
      });
      
      setShowAddModal(false);
      setNewFullName('');
      setNewEmail('');
      setNewRole('farmer');
      fetchUsers(); // Load lại ngay lập tức
    } catch (error) {
      alert("Lỗi khi thêm người dùng!");
    }
  };

  // Hàm hỗ trợ vẽ UI cho Vai trò (Role)
  const renderRole = (role) => {
    if (role === 'farmer') return <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-amber-400 bg-amber-400/10 px-3 py-1.5 rounded-lg border border-amber-400/20"><div className="w-1.5 h-1.5 rounded-full bg-amber-400"></div>farmer</div>;
    if (role === 'operator') return <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-cyan-400 bg-cyan-400/10 px-3 py-1.5 rounded-lg border border-cyan-400/20"><div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>operator</div>;
    if (role === 'driver') return <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-purple-400 bg-purple-400/10 px-3 py-1.5 rounded-lg border border-purple-400/20"><div className="w-1.5 h-1.5 rounded-full bg-purple-400"></div>driver</div>;
    return role;
  };

  // Hàm hỗ trợ vẽ UI cho Trạng thái (Status)
  const renderStatus = (status) => {
    if (status === 'active') return <span className="bg-green-500/10 text-green-400 border border-green-500/30 px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>Hoạt động</span>;
    if (status === 'pending') return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-amber-400 rounded-full"></div>Chờ duyệt</span>;
    return status;
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col relative">
      
      <div className="flex justify-end mb-6">
        <button onClick={() => setShowAddModal(true)} className="bg-cyan-400 text-[#0f1923] font-bold py-2.5 px-6 rounded-xl hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(34,211,238,0.2)] cursor-pointer">
          + Thêm người dùng
        </button>
      </div>

      <div className="bg-[#101827] border border-[#243044] rounded-2xl overflow-hidden shadow-2xl flex-1">
        <div className="overflow-x-auto h-full custom-scrollbar">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-[#162030]/50 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] border-b border-[#243044]">
              <tr>
                <th className="px-6 py-5 w-16">#</th>
                <th className="px-6 py-5">Họ tên</th>
                <th className="px-6 py-5 font-mono">Email</th>
                <th className="px-6 py-5">Vai trò</th>
                <th className="px-6 py-5">Trạng thái</th>
                <th className="px-6 py-5 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243044]/50">
              {users.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-10 text-gray-500">Chưa có dữ liệu người dùng</td></tr>
              ) : (
                users.map((u, index) => (
                  <tr key={u.id} className="hover:bg-[#162030] transition-colors">
                    <td className="px-6 py-5 font-mono text-gray-500">{index + 1}</td>
                    <td className="px-6 py-5 font-bold text-gray-200">{u.fullName || 'Chưa cập nhật'}</td>
                    <td className="px-6 py-5 font-mono text-gray-400">{u.email}</td>
                    <td className="px-6 py-5">{renderRole(u.role)}</td>
                    <td className="px-6 py-5">{renderStatus(u.status)}</td>
                    <td className="px-6 py-5 text-right">
                      {u.status === 'pending' ? (
                        <button onClick={() => handleApprove(u.id)} className="px-6 py-2 rounded-lg bg-[#1a3831] border border-green-500/30 text-green-400 hover:bg-[#1f423a] transition-colors text-xs font-bold cursor-pointer">
                          Duyệt
                        </button>
                      ) : (
                        <button className="px-6 py-2 rounded-lg border border-[#243044] bg-[#162030] text-gray-300 hover:text-white hover:border-cyan-400 transition-all text-xs font-bold cursor-pointer">
                          Sửa
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM NGƯỜI DÙNG */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#101827] border border-[#243044] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-[#243044] flex justify-between items-center bg-[#162030]/50">
              <h3 className="font-bold text-white text-lg">Thêm người dùng mới</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-white transition-colors cursor-pointer"><CloseIcon size={20} /></button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Họ và tên</label>
                <input type="text" placeholder="VD: Trần Văn An" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400" value={newFullName} onChange={e => setNewFullName(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Email</label>
                <input type="email" placeholder="VD: tva@farm.vn" className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 font-mono" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Phân quyền (Role)</label>
                <select className="w-full bg-[#162030] border border-[#243044] rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400 cursor-pointer" value={newRole} onChange={e => setNewRole(e.target.value)}>
                  <option value="farmer">Nông dân (Cần duyệt)</option>
                  <option value="driver">Tài xế (Cần duyệt)</option>
                  <option value="operator">Điều phối viên (Hoạt động ngay)</option>
                </select>
              </div>

              <button onClick={handleAddUser} className="w-full bg-cyan-400 text-[#0f1923] font-bold py-3.5 rounded-xl hover:bg-cyan-300 transition-colors shadow-[0_0_15px_rgba(34,211,238,0.2)] mt-2 cursor-pointer">
                Tạo tài khoản
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Users;