import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from './Dashboard'; 

function App() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'farmer'
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (token && savedUser) {
      setIsLoggedIn(true);
      setUserRole(savedUser.role);
    }
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Đảm bảo URL này khớp với cổng 3000 của NestJS
    const url = isLoginView ? 'http://localhost:3000/auth/login' : 'http://localhost:3000/auth/register';
    
    try {
      const response = await axios.post(url, formData);
      const { access_token, user } = response.data;

      if (access_token) {
        localStorage.setItem('token', access_token);
        localStorage.setItem('user', JSON.stringify(user));
        setIsLoggedIn(true);
        setUserRole(user.role);
      }
    } catch (err) {
      // Bắt lỗi chi tiết hơn từ Backend
      setError(err.response?.data?.message || 'Kết nối Server thất bại!');
    } finally {
      setLoading(false);
    }
  };

  if (isLoggedIn) {
    switch (userRole) {
      case 'operator': return <Dashboard />;
      case 'farmer': return <div className="min-h-screen bg-[#0f1923] p-10 text-cyan-400 font-bold text-2xl">Trang Nông dân (Đợi ghép code của Giang)</div>;
      case 'receiver': return <div className="min-h-screen bg-[#0f1923] p-10 text-purple-400 font-bold text-2xl">Trang Người nhận (Đợi ghép code)</div>;
      default: return <Dashboard />;
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0f1923] font-sans selection:bg-cyan-400 selection:text-[#0f1923]">
      <div className="bg-[#162030] p-8 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] w-full max-w-md border border-[#243044]">
        
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-cyan-400 rounded-2xl items-center justify-center text-[#0f1923] font-black text-2xl mb-4 shadow-[0_0_30px_rgba(34,211,238,0.4)]">A</div>
          <h2 className="text-3xl font-bold text-white tracking-tight leading-none">{isLoginView ? 'AgriChain Login' : 'Tạo tài khoản'}</h2>
          <p className="text-gray-400 text-sm mt-3 font-medium">{isLoginView ? 'Hệ thống điều phối nông sản sạch' : 'Bắt đầu hành trình nông nghiệp số'}</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl mb-6 text-center animate-pulse">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-5">
          {!isLoginView && (
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Họ và tên</label>
              <input 
                name="fullName" type="text" placeholder="Nguyễn Văn Tuấn" 
                className="w-full p-4 bg-[#0f1923] border border-[#243044] rounded-xl text-white outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all placeholder:text-gray-700"
                onChange={handleInputChange} required 
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Email</label>
            <input 
              name="email" type="email" placeholder="tuan@agrichain.com" 
              className="w-full p-4 bg-[#0f1923] border border-[#243044] rounded-xl text-white outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all placeholder:text-gray-700"
              onChange={handleInputChange} required 
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Mật khẩu</label>
            <input 
              name="password" type="password" placeholder="••••••••" 
              className="w-full p-4 bg-[#0f1923] border border-[#243044] rounded-xl text-white outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all placeholder:text-gray-700"
              onChange={handleInputChange} required 
            />
          </div>

          {!isLoginView && (
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] ml-1">Vai trò hệ thống</label>
              <select 
                name="role" 
                className="w-full p-4 bg-[#0f1923] border border-[#243044] rounded-xl text-white outline-none focus:border-cyan-400 transition-all appearance-none cursor-pointer"
                onChange={handleInputChange}
              >
                <option value="farmer">Nông dân (Sản xuất)</option>
                <option value="operator">Điều phối viên (Quản trị)</option>
                <option value="receiver">Người nhận (Cửa hàng)</option>
              </select>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-cyan-400 text-[#0f1923] p-4 rounded-xl font-black tracking-widest hover:bg-cyan-300 hover:scale-[1.02] transition-all shadow-[0_10px_20px_rgba(34,211,238,0.2)] disabled:opacity-50 mt-4"
          >
            {loading ? 'ĐANG XỬ LÝ...' : (isLoginView ? 'ĐĂNG NHẬP' : 'ĐĂNG KÝ NGAY')}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-[#243044] pt-6">
          <button 
            onClick={() => setIsLoginView(!isLoginView)}
            className="text-gray-500 text-sm hover:text-cyan-400 transition-colors font-medium"
          >
            {isLoginView ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Quay lại đăng nhập'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;