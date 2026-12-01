import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import { TiptapEditor } from '../components/editor/TiptapEditor';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { createNewPost } from '../store/slices/blogSlice';

const generateSlug = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

export const BlogCreatePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { submitting, error } = useAppSelector((state) => state.blog);

  const formik = useFormik({
    initialValues: { title: '', slug: '', author: 'Kai Dev', summary: '', tagsInput: '', content: '' },
    onSubmit: async (values, helpers) => {
      const tags = values.tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean);
      const result = await dispatch(createNewPost({
        title: values.title,
        slug: values.slug,
        author: values.author,
        summary: values.summary,
        content: values.content,
        tags,
      }));
      if (createNewPost.fulfilled.match(result)) {
        helpers.resetForm();
        navigate(`/blog/${result.payload.slug}`);
      }
    },
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#26231F]">
        Write a New Article
      </h1>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
            Article Title *
          </label>
          <input
            type="text"
            required
            name="title"
            value={formik.values.title}
            onChange={(event) => {
              void formik.setFieldValue('title', event.target.value);
              void formik.setFieldValue('slug', generateSlug(event.target.value));
            }}
            placeholder="e.g., Mastering Redis in Production: Caching to Distributed Locks"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#2B2824]"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
              URL Slug *
            </label>
            <input
              type="text"
              required
              name="slug"
              value={formik.values.slug}
              onChange={formik.handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-[#F5F1E8]/60 text-sm focus:outline-none focus:border-[#2B2824]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
              Author *
            </label>
            <input
              type="text"
              required
              name="author"
              value={formik.values.author}
              onChange={formik.handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#2B2824]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
              Tags (comma separated)
            </label>
            <input
              type="text"
              name="tagsInput"
              value={formik.values.tagsInput}
              onChange={formik.handleChange}
              placeholder="Redis, Node.js, System Design"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#2B2824]"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
            Short Summary *
          </label>
          <textarea
            rows={2}
            required
            name="summary"
            value={formik.values.summary}
            onChange={formik.handleChange}
            placeholder="Brief overview of what readers will learn..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#2B2824]"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
            Content *
          </label>
          <TiptapEditor content={formik.values.content} onChange={(value) => void formik.setFieldValue('content', value)} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="px-5 py-2.5 rounded-full border border-[#DCD5C9] bg-white text-sm font-semibold text-[#3D3A36] hover:bg-[#F5F1E8] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold hover:bg-[#1A1815] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting ? 'Publishing...' : 'Publish Article'}
          </button>
        </div>
      </form>
    </div>
  );
};
