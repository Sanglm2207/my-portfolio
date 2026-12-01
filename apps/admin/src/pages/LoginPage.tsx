import { Formik, Form, Field } from 'formik';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { login } from '../store/slices/authSlice';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { submitting, error } = useAppSelector((state) => state.auth);
  return <main className="login-screen"><section className="login-card">
    <div className="brand-mark"><ShieldCheck size={22}/></div><p className="eyebrow">KAI DEV · WORKSPACE</p><h1>Chào mừng trở lại.</h1><p className="muted">Đăng nhập để quản trị nội dung website.</p>
    {error && <div className="alert">{error}</div>}
    <Formik initialValues={{ username: 'kai-admin', password: 'w5Cb6Anz-i-wx3TFG29Vlw6v' }} onSubmit={async (values) => { try { await dispatch(login(values)).unwrap(); navigate('/admin/posts', { replace: true }); } catch { /* Error is stored by the auth slice. */ } }}>
      {({ isSubmitting }) => <Form className="stack">
        <label>Tên đăng nhập<Field name="username" autoComplete="username" required autoFocus placeholder="admin"/></label>
        <label>Mật khẩu<Field name="password" type="password" autoComplete="current-password" required placeholder="••••••••••••"/></label>
        <button className="button primary full" disabled={submitting || isSubmitting}>{submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}<ArrowUpRight size={17}/></button>
      </Form>}
    </Formik>
    <p className="login-foot">Phiên đăng nhập được bảo vệ bằng cookie HttpOnly.</p>
  </section></main>;
}
