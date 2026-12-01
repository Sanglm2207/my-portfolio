import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/layout/AdminLayout';
import { BlogFormPage } from './pages/BlogFormPage';
import { BlogListPage } from './pages/BlogListPage';
import { CommenterListPage } from './pages/CommenterListPage';
import { LoginPage } from './pages/LoginPage';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { checkSession, sessionExpired } from './store/slices/authSlice';

function RequireAuth() {
  const status = useAppSelector((state) => state.auth.status);
  if (status === 'checking') return <div className="loading-screen"><span className="loader"/>Đang xác thực phiên…</div>;
  return status === 'authenticated' ? <Outlet/> : <Navigate to="/login" replace/>;
}

function AppRoutes() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);
  useEffect(() => {
    void dispatch(checkSession());
    const onUnauthorized = () => { dispatch(sessionExpired()); };
    window.addEventListener('admin:unauthorized', onUnauthorized);
    return () => window.removeEventListener('admin:unauthorized', onUnauthorized);
  }, [dispatch]);
  return <Routes>
    <Route path="/login" element={status === 'authenticated' ? <Navigate to="/admin/posts" replace/> : <LoginPage/>}/>
    <Route element={<RequireAuth/>}>
      <Route element={<AdminLayout/>}>
        <Route path="/" element={<Navigate to="/admin/posts" replace/>}/>
        <Route path="/admin/posts" element={<BlogListPage/>}/>
        <Route path="/admin/posts/new" element={<BlogFormPage/>}/>
        <Route path="/admin/posts/:id" element={<BlogFormPage/>}/>
        <Route path="/admin/commenters" element={<CommenterListPage/>}/>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to={status === 'authenticated' ? '/admin/posts' : '/login'} replace/>}/>
  </Routes>;
}

export default function App() {
  return <BrowserRouter><AppRoutes/></BrowserRouter>;
}
