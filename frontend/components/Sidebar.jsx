import React, { useState } from 'react';
// Chúng ta dùng thư viện Fa6 (FontAwesome 6) từ react-icons vì icon của nó "tròn trịa" và sinh động giống ảnh Tuấn gửi.
import { Fa6, FaMicroscope, FaBoxOpen, FaTruckRampBox, FaUsersGear, FaChartPie, FaFileShield } from "react-icons/fa6";

const Sidebar = () => {
  // Biến state để theo dõi xem người dùng đang ở menu nào (để làm hiệu ứng Active)
  // Mặc định chúng ta để ở 'Dashboard'
  const [activeItem, setActiveItem] = useState('Dashboard');

  // Cấu trúc dữ liệu cho Menu, bao gồm icon, tên, màu sắc riêng của icon và số notify
  const menuItems = [
    { name: 'Dashboard', category: 'VẬN HÀNH', icon: Fa6, iconColor: 'text-cyan-400', notify: 0 },
    { name: 'Lô hàng', category: 'VẬN HÀNH', icon: FaBoxOpen, iconColor: 'text-gray-300', notify: 12, notifyColor: 'bg-red-500' },
    { name: 'Kiểm định', category: 'VẬN HÀNH', icon: FaMicroscope, iconColor: 'text-amber-400', notify: 4, notifyColor: 'bg-amber-400 text-[#0f1923]' },
    { name: 'Vận chuyển', category: 'VẬN HÀNH', icon: FaTruckRampBox, iconColor: 'text-purple-400', notify: 0 },
    { name: 'Người dùng', category: 'QUẢN TRỊ', icon: FaUsersGear, iconColor: 'text-purple-400', notify: 0 },
    { name: 'Báo cáo', category: 'QUẢN TRỊ', icon: FaChartPie, iconColor: 'text-cyan-400', notify: 0 },
    { name: 'Tiêu chuẩn', category: 'QUẢN TRỊ', icon: FaFileShield, iconColor: 'text-amber-400', notify: 0 },
  ];

  // Nhóm menu theo danh mục (category) để hiển thị giống ảnh Tuấn gửi
  const groupedMenu = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    // Nền tối Cyberpunk của Tuấn
    <nav className="w-72 bg-[#0f1923] min-h-screen border-r border-[#243044] p-6 selection:bg-cyan-400 selection:text-[#0f1923]">
      
        {/* LOGO & TITLE (Tái tạo lại từ App.jsx của Tuấn) */}
        <div className="flex items-center gap-3 mb-10 pb-4 border-b border-[#243044]">
          <div className="bg-cyan-400 p-3 rounded-2xl text-[#0f1923] font-black text-xl shadow-[0_0_20px_rgba(34,211,238,0.3)]">AC</div>
          <span className="text-xl font-bold tracking-tight text-white uppercase leading-none">AgriChain <span className="text-xs text-gray-500 font-normal">OP</span></span>
        </div>

      {/* RENDER MENU THEO DANH MỤC */}
      {Object.entries(groupedMenu).map(([category, items]) => (
        <div key={category} className="mb-10">
          {/* Tên danh mục (VẬN HÀNH, QUẢN TRỊ) - màu xám, font nhỏ, uppercase */}
          <h3 className="text-xs font-black text-gray-600 uppercase tracking-[0.3em] ml-2 mb-5">
            {category}
          </h3>
          
          <div className="space-y-3">
            {items.map((item) => {
              const isActive = activeItem === item.name;
              const IconComponent = item.icon;
              
              return (
                <div 
                  key={item.name} 
                  onClick={() => setActiveItem(item.name)}
                  // CSS cho Menu Item chung
                  className={`
                    flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all duration-300 relative group
                    ${isActive 
                      ? 'bg-[#162030] text-cyan-400 font-bold border border-[#243044] shadow-[0_10px_30px_rgba(0,0,0,0.3)]' 
                      : 'text-gray-300 hover:text-white hover:bg-[#162030]/50'
                    }
                  `}
                >
                  {/* Nội dung bên trái (Icon + Tên) */}
                  <div className="flex items-center gap-4">
                    {/* Icon "sinh động" có màu sắc riêng của nó */}
                    <div className={`${item.iconColor} group-hover:scale-110 transition-transform`}>
                        <IconComponent size={20} />
                    </div>
                    {/* Tên menu */}
                    <span className="text-base tracking-tight">{item.name}</span>
                  </div>

                  {/* Bong bóng notify (Badges) bên phải */}
                  {item.notify > 0 && (
                    <div className={`
                      w-6 h-6 flex items-center justify-center rounded-full text-xs font-black
                      ${isActive ? 'bg-cyan-400 text-[#0f1923]' : (item.notifyColor || 'bg-cyan-400/10 text-cyan-400')}
                    `}>
                      {item.notify}
                    </div>
                  )}

                  {/* Thanh trang trí khi Active bên trái (nhỏ nhắn, giống ảnh Tuấn gửi) */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-cyan-400 rounded-r-full shadow-[5px_0_15px_rgba(34,211,238,0.3)]" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* NÚT THOÁT (Tùy chọn thêm cho sinh động) */}
      <div className="absolute bottom-8 left-6 right-6 p-4 bg-red-500/10 rounded-2xl border border-red-500/20 text-red-400 font-bold text-center flex items-center justify-center gap-2 cursor-pointer hover:bg-red-500/20 transition-all">
          Thoát khỏi hệ thống
      </div>

    </nav>
  );
};

export default Sidebar;