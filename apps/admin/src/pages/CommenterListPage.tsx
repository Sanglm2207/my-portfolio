import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Search, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchAdminCommenters, selectCommentersState } from '../store/commenters';

const dateLabel = (value: string) => new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: 'short', year: 'numeric' });
export function CommenterListPage() {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector(selectCommentersState);
  const [query, setQuery] = useState('');
  useEffect(() => { void dispatch(fetchAdminCommenters()); }, [dispatch]);
  const visible = useMemo(() => items.filter((person) => `${person.authorName} ${person.authorPhone}`.toLowerCase().includes(query.toLowerCase())), [items, query]);
  return <>
    <div className="page-heading"><div><p className="eyebrow">COMMUNITY</p><h1>Người bình luận <span className="heading-count">{items.length.toString().padStart(2, '0')}</span></h1><p className="muted">Thông tin những người đã để lại bình luận trên website.</p></div></div>
    <div className="stats commenter-stats"><div><span>TỔNG NGƯỜI BÌNH LUẬN</span><strong>{items.length}</strong></div><div><span>TỔNG BÌNH LUẬN</span><strong>{items.reduce((sum, person) => sum + person.commentCount, 0)}</strong></div><div className="commenter-stat-note"><Users size={17}/><span>Trang chỉ xem · Không có thao tác chỉnh sửa hoặc xoá</span></div></div>
    {error && <div className="alert">{error}</div>}
    <section className="panel"><div className="table-tools"><div className="table-heading"><MessageCircle size={16}/><strong>Danh sách người bình luận</strong></div><label className="search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo tên hoặc số điện thoại…"/></label></div>
      <div className="table-scroll"><table><thead><tr><th>NGƯỜI BÌNH LUẬN</th><th>SỐ ĐIỆN THOẠI</th><th>SỐ BÌNH LUẬN</th><th>BÌNH LUẬN ĐẦU TIÊN</th><th>GẦN NHẤT</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={5} className="empty">Đang tải danh sách…</td></tr> : visible.length === 0 ? <tr><td colSpan={5} className="empty">Chưa có người bình luận phù hợp.</td></tr> : visible.map((person) => <tr key={person.authorPhone}><td><div className="person-cell"><span className="person-avatar">{person.authorName.trim().charAt(0).toUpperCase() || '?'}</span><strong>{person.authorName}</strong></div></td><td className="phone-cell">{person.authorPhone}</td><td><span className="comment-count">{person.commentCount}</span></td><td className="date">{dateLabel(person.firstCommentAt)}</td><td className="date">{dateLabel(person.lastCommentAt)}</td></tr>)}
      </tbody></table></div><footer className="table-footer">Hiển thị {visible.length} / {items.length} người bình luận <span>Dữ liệu chỉ đọc</span></footer>
    </section>
  </>;
}
