import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarProps {
  onLogout: () => void;
  username: string;
}

const navItems = [
  { path: '/', icon: '📊', label: '总览' },
  { path: '/materials', icon: '📦', label: '物资列表' },
  { path: '/stock-in', icon: '📥', label: '入库操作' },
  { path: '/stock-out', icon: '📤', label: '出库操作' },
  { path: '/stock-check', icon: '🔍', label: '盘点功能' },
  { path: '/logs', icon: '📋', label: '操作日志' },
];

export default function Sidebar({ onLogout, username }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>消防物资管理</h2>
        <p>仓库管理系统 v1.0</p>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-info">
          <span>{username}</span>
          <button className="logout-btn" onClick={onLogout}>退出</button>
        </div>
      </div>
    </div>
  );
}
