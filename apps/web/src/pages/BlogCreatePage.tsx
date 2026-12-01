import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [author, setAuthor] = useState('Kai Dev');
  const [summary, setSummary] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');

  const handleTitleChange = (value: string): void => {
    setTitle(value);
    setSlug(generateSlug(value));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const result = await dispatch(createNewPost({ title, slug, author, summary, content, tags }));
    if (createNewPost.fulfilled.match(result)) {
      navigate(`/blog/${result.payload.slug}`);
    }
  };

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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
            Article Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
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
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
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
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#2B2824]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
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
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief overview of what readers will learn..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-white text-sm focus:outline-none focus:border-[#2B2824]"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#26231F] mb-1.5">
            Content *
          </label>
          <TiptapEditor content={content} onChange={setContent} />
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