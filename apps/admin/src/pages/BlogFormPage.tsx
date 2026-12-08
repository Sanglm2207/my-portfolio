import { useEffect, useMemo, useState } from 'react';
import { Formik, Form, Field, useFormikContext } from 'formik';
import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TiptapEditor } from '@portfolio/editor';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { axiosClient, getApiError } from '../api/axiosClient';
import {
  clearBlogError,
  clearCurrentPost,
  fetchAdminPost,
  saveAdminPost,
  selectBlogState,
  type PostInput,
} from '../store/blog';

type FormValues = PostInput & { tagsInput: string };
const slugify = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
function EditorField() {
  const { values, setFieldValue } = useFormikContext<FormValues>();
  return <TiptapEditor content={values.content} onChange={(content) => { void setFieldValue('content', content); }}/>;
}
export function BlogFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const editing = Boolean(id);
  const { currentPost, loading, saving, error } = useAppSelector(selectBlogState);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailError, setThumbnailError] = useState('');
  useEffect(() => {
    dispatch(clearBlogError());
    if (id) void dispatch(fetchAdminPost(id));
    else dispatch(clearCurrentPost());
  }, [dispatch, id]);
  const initialValues = useMemo<FormValues>(() => ({
    title: currentPost?.title ?? '', slug: currentPost?.slug ?? '', summary: currentPost?.summary ?? '',
    content: currentPost?.content ?? '', thumbnail: currentPost?.thumbnail ?? '', author: currentPost?.author ?? 'Kai Dev', tags: currentPost?.tags ?? [],
    tagsInput: currentPost?.tags?.join(', ') ?? '',
  }), [currentPost]);
  if (editing && loading && !currentPost) return <div className="loading-screen"><span className="loader"/>Đang tải bài viết…</div>;
  return <>
    <div className="page-heading form-heading"><div><Link to="/admin/posts" className="back-link"><ArrowLeft size={15}/> Tất cả bài viết</Link><p className="eyebrow">{editing ? 'EDIT ARTICLE' : 'NEW ARTICLE'}</p><h1>{editing ? 'Chỉnh sửa bài viết' : 'Tạo bài viết'}</h1><p className="muted">{editing ? 'Cập nhật nội dung và thông tin bài viết.' : 'Soạn nội dung mới để xuất bản lên website.'}</p></div><span className="draft-pill">● BẢN THẢO</span></div>
    {error && <div className="alert">{error}</div>}
    <Formik<FormValues> enableReinitialize initialValues={initialValues} onSubmit={async (values) => {
      const { tagsInput, ...article } = values;
      const post: PostInput = { ...article, tags: tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean) };
      try { await dispatch(saveAdminPost({ id, post })).unwrap(); navigate('/admin/posts'); }
      catch { /* The error is stored by the blog slice. */ }
    }}>
      {({ values, setFieldValue, isSubmitting }) => <Form className="editor-layout">
        <div className="editor-main">
          <section className="form-panel"><div className="section-title"><span>01</span><div><strong>Nội dung bài viết</strong><small>Thông tin chính hiển thị trên trang blog.</small></div></div>
            <label>Tiêu đề<Field name="title" required placeholder="Ví dụ: Xây dựng ứng dụng với React" onChange={(event: React.ChangeEvent<HTMLInputElement>) => { void setFieldValue('title', event.target.value); if (!editing) void setFieldValue('slug', slugify(event.target.value)); }}/></label>
            <label>Đường dẫn<Field name="slug" required placeholder="xay-dung-ung-dung-voi-react" onChange={(event: React.ChangeEvent<HTMLInputElement>) => { void setFieldValue('slug', slugify(event.target.value)); }}/><small className="field-hint">kaidev99.netlify.app/blog/{values.slug || 'duong-dan-bai-viet'}</small></label>
            <label>Mô tả ngắn<Field as="textarea" name="summary" rows={3} required placeholder="Tóm tắt nội dung bài viết trong một vài câu…"/></label>
          </section>
          <section className="form-panel content-panel"><div className="section-title"><span>02</span><div><strong>Nội dung chi tiết</strong><small>Sử dụng thanh công cụ để định dạng bài viết.</small></div></div><EditorField/></section>
          <div className="form-actions"><Link className="button secondary" to="/admin/posts">Huỷ bỏ</Link><button className="button primary" type="submit" disabled={saving || isSubmitting}>{saving ? 'Đang lưu…' : 'Lưu bài viết'}<ArrowUpRight size={16}/></button></div>
        </div>
        <aside className="editor-aside"><section className="form-panel"><div className="section-title"><span>03</span><div><strong>Thông tin xuất bản</strong><small>Thông tin bổ sung.</small></div></div>
          <label>Ảnh thumbnail<Field name="thumbnail" type="url" placeholder="https://example.com/image.jpg"/></label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={uploadingThumbnail}
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setUploadingThumbnail(true);
              setThumbnailError('');
              const formData = new FormData();
              formData.append('thumbnail', file);
              try {
                const response = await axiosClient.post('/admin/uploads/thumbnail', formData, {
                  headers: { 'Content-Type': 'multipart/form-data' },
                });
                void setFieldValue('thumbnail', response.data.data.url);
              } catch (uploadError) {
                setThumbnailError(getApiError(uploadError));
              } finally {
                setUploadingThumbnail(false);
                event.target.value = '';
              }
            }}
          />
          {thumbnailError && <small className="field-hint" style={{ color: '#a24837' }}>{thumbnailError}</small>}
          <small className="field-hint">{uploadingThumbnail ? 'Đang tải thumbnail...' : 'Tải file hoặc dán link. Để trống để tự dùng ảnh <img> đầu tiên trong nội dung.'}</small>
          <label>Tác giả<Field name="author" required/></label><label>Chủ đề<Field name="tagsInput" placeholder="React, TypeScript, Frontend"/><small className="field-hint">Phân tách các chủ đề bằng dấu phẩy.</small></label>
          <div className="publish-info"><span className="publish-dot"/>Sau khi lưu, bài viết sẽ hiển thị trên website.</div>
        </section><div className="aside-note"><ShieldCheck size={17}/><span>Nội dung được kiểm tra và làm sạch trước khi lưu.</span></div></aside>
      </Form>}
    </Formik>
  </>;
}
