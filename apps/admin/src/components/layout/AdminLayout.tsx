import { ReactNode } from 'react';
import { FileText, LogOut, Users } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';

type Props = { children?: ReactNode };
export function AdminLayout({ children }: Props) {
  const dispatch = useAppDispatch();
  const username = useAppSelector((state) => state.auth.username);
  const signOut = async () => { await dispatch(logout()); };
  return <div className="shell">
    <aside className="sidebar">
      <Link to="/admin/posts" className="wordmark"><span className="wordmark-icon">K</span><span>KAI<span className="wordmark-light">/ADMIN</span></span></Link>
      <div className="side-label">WORKSPACE</div>
      <NavLink to="/admin/posts" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><FileText size={17}/>Bài viết</NavLink>
      <NavLink to="/admin/commenters" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Users size={17}/>Người bình luận</NavLink>
      <div className="side-bottom"><div className="admin-avatar">K</div><div className="admin-id"><strong>{username || 'Administrator'}</strong><small>Administrator</small></div><button className="icon-btn quiet" title="Đăng xuất" onClick={() => void signOut()}><LogOut size={17}/></button></div>
    </aside>
    <main className="main"><header className="topbar"><span>Quản trị nội dung</span><span className="live"><i/> HỆ THỐNG HOẠT ĐỘNG</span></header><div className="content">{children ?? <Outlet/>}</div></main>
  </div>;
}
