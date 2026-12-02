import { useEffect, useState } from 'react';
import { ArrowUpRight, EyeOff, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchAdminPosts,
  selectBlogState,
  updateAdminPostStatus,
  type AdminPost,
  type PostStatus,
} from '../store/blog';

const statusTabs: Array<{ key: 'all' | PostStatus; label: string }> = [
  { key: 'all', label: 'Tất cả' }, { key: 'published', label: 'Đang hiển thị' },
  { key: 'hidden', label: 'Đang ẩn' }, { key: 'deleted', label: 'Thùng rác' },
];
export function BlogListPage() {
  const dispatch = useAppDispatch();
  const { posts, loading, error } = useAppSelector(selectBlogState);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | PostStatus>('all');
  const [notice, setNotice] = useState('');
  useEffect(() => { void dispatch(fetchAdminPosts()); }, [dispatch]);
  const counts = { all: posts.length, published: posts.filter((post) => post.status === 'published').length, hidden: posts.filter((post) => post.status === 'hidden').length, deleted: posts.filter((post) => post.status === 'deleted').length };
  const filtered = posts.filter((post) => (filter === 'all' || post.status === filter) && `${post.title} ${post.slug}`.toLowerCase().includes(query.toLowerCase()));
  const setStatus = async (post: AdminPost, status: PostStatus) => {
    try {
      await dispatch(updateAdminPostStatus({ id: post._id, status })).unwrap();
      setNotice(status === 'deleted' ? 'Đã chuyển bài viết vào thùng rác.' : 'Đã cập nhật trạng thái bài viết.');
    } catch { /* The error is available in the blog slice. */ }
  };
  return <>
    <div className="page-heading"><div><p className="eyebrow">CONTENT MANAGEMENT</p><h1>Bài viết <span className="heading-count">{counts.all.toString().padStart(2, '0')}</span></h1><p className="muted">Tạo, chỉnh sửa và quản lý các bài viết trên website.</p></div><Link to="/admin/posts/new" className="button primary"><Plus size={17}/>Tạo bài viết</Link></div>
    <div className="stats"><div><span>TỔNG BÀI VIẾT</span><strong>{counts.all}</strong></div><div><span>ĐANG HIỂN THỊ</span><strong>{counts.published}</strong></div><div><span>ĐANG ẨN</span><strong>{counts.hidden}</strong></div><div><span>THÙNG RÁC</span><strong>{counts.deleted}</strong></div></div>
    {(notice || error) && <div className={error ? 'alert' : 'notice'}>{error || notice}<button onClick={() => { setNotice(''); }}>×</button></div>}
    <section className="panel"><div className="table-tools"><div className="tabs">{statusTabs.map(({ key, label }) => <button key={key} className={filter === key ? 'tab selected' : 'tab'} onClick={() => setFilter(key)}>{label}<span>{counts[key]}</span></button>)}</div><label className="search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm bài viết…"/></label></div>
      <div className="table-scroll"><table><thead><tr><th>BÀI VIẾT</th><th>TRẠNG THÁI</th><th>LƯỢT XEM</th><th>CẬP NHẬT</th><th/></tr></thead><tbody>
        {loading ? <tr><td colSpan={5} className="empty">Đang tải danh sách…</td></tr> : filtered.length === 0 ? <tr><td colSpan={5} className="empty">Chưa có bài viết phù hợp.</td></tr> : filtered.map((post) => <tr key={post._id}>
          <td><div className="post-cell"><strong>{post.title}</strong><span>/{post.slug}</span></div></td>
          <td><span className={`badge ${post.status}`}>{post.status === 'published' ? 'Đang hiển thị' : post.status === 'hidden' ? 'Đang ẩn' : 'Đã xoá'}</span></td>
          <td className="num">{post.views ?? 0}</td><td className="date">{new Date(post.updatedAt).toLocaleDateString('vi-VN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
          <td><div className="row-actions">{post.status !== 'deleted' && <Link className="icon-btn" to={`/admin/posts/${post._id}`} title="Chỉnh sửa"><ArrowUpRight size={16}/></Link>}{post.status === 'published' && <button className="icon-btn" onClick={() => void setStatus(post, 'hidden')} title="Ẩn bài"><EyeOff size={16}/></button>}{post.status === 'hidden' && <button className="icon-btn" onClick={() => void setStatus(post, 'published')} title="Hiển thị lại"><ArrowUpRight size={16}/></button>}{post.status === 'deleted' ? <button className="icon-btn restore" onClick={() => void setStatus(post, 'published')} title="Khôi phục"><RotateCcw size={16}/></button> : <button className="icon-btn danger" onClick={() => void setStatus(post, 'deleted')} title="Chuyển vào thùng rác"><Trash2 size={16}/></button>}</div></td>
        </tr>)}
      </tbody></table></div><footer className="table-footer">Hiển thị {filtered.length} / {posts.length} bài viết <span>Thay đổi được lưu ngay lập tức</span></footer>
    </section>
  </>;
}
