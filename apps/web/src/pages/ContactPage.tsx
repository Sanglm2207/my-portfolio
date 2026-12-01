import React, { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { resetContactStatus, sendContactForm } from '../store/slices/contactSlice';

export const ContactPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { loading, successMessage, error } = useAppSelector((state) => state.contact);

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    return () => {
      dispatch(resetContactStatus());
    };
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const result = await dispatch(sendContactForm(form));
    if (sendContactForm.fulfilled.match(result)) {
      setForm({ name: '', email: '', subject: '', message: '' });
    }
  };

  return (
    <div className="max-w-xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Liên hệ</h1>
        <p className="text-zinc-600">Gửi lời nhắn trực tiếp tới email của mình. Mình sẽ phản hồi trong vòng 24 giờ.</p>
      </div>

      {successMessage && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Họ tên</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nguyễn Văn A"
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-700">Email của bạn</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="email@example.com"
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700">Tiêu đề</label>
          <input
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Hợp tác dự án / Trao đổi công việc"
            className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700">Nội dung</label>
          <textarea
            rows={5}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Nhập nội dung tin nhắn..."
            className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4" />
          {loading ? 'Đang gửi...' : 'Gửi Tin Nhắn'}
        </button>
      </form>
    </div>
  );
};