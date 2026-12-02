import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';
import portfolioData from '../data/portfolio.json';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { resetContactStatus, selectContactState, sendContactForm } from '../store/contact';
import { SEOHead } from '../components/common/SEOHead';

const QUICK_TOPICS: string[] = [
  'System Architecture & Consulting',
  'Software Development Project',
  'Contract / Full-time Opportunity',
  'Technical Discussion',
];

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const { loading, successMessage, error } = useAppSelector(selectContactState);
  const { profile } = portfolioData;

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      subject: searchParams.get('subject') ?? '',
      message: '',
    },
    onSubmit: async (values, helpers) => {
      const result = await dispatch(sendContactForm(values));
      if (sendContactForm.fulfilled.match(result)) helpers.resetForm();
    },
  });
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Format current local time in Hanoi (GMT+7)
  const localTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  useEffect(() => {
    return () => {
      dispatch(resetContactStatus());
    };
  }, [dispatch]);

  const handleCopyEmail = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback if clipboard permission is denied
    }
  };

  const handleTopicSelect = (topic: string): void => {
    void formik.setFieldValue('subject', topic);
  };

  return (
    <div className="space-y-14">
      <SEOHead
        title="Contact"
        description="Get in touch to discuss software architecture, engineering roles, or project collaborations."
        path="/contact"
      />

      {/* ================= 1. HEADER ================= */}
      <section className="space-y-4 pt-2 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE2B8]/70 text-[#26231F] text-xs font-semibold">
          <MessageSquare className="w-3.5 h-3.5 text-[#6E6350]" />
          Get in Touch
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#26231F] leading-[1.2]">
          Let's build something resilient together.
        </h1>

        <p className="text-base text-[#5C574F] leading-relaxed">
          Have a system architecture challenge, a product idea, or an engineering opportunity? Drop a message below and I'll get back to you within 24 hours.
        </p>
      </section>

      {/* ================= 2. MAIN 2-COLUMN LAYOUT ================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column (5 cols): Direct Contact Info & Availability */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Availability & Info Card */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E6E0D6] shadow-[0_8px_24px_-12px_rgba(43,40,36,0.08)] space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Open to new opportunities
            </div>

            <div className="space-y-4">
              {/* Direct Email with One-Click Copy */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8A847A]">
                  Direct Email
                </span>
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3D5]">
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#26231F] hover:underline truncate"
                  >
                    <Mail className="w-4 h-4 text-[#7A6B53] shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title="Copy email address"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E2DDD4] text-xs font-semibold text-[#3D3A36] hover:border-[#2B2824] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#7A746B]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Location & Local Time */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D5] space-y-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8A847A]">
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </span>
                  <p className="text-sm font-semibold text-[#26231F]">{profile.location}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D5] space-y-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8A847A]">
                    <Clock className="w-3.5 h-3.5" /> Local Time
                  </span>
                  <p className="text-sm font-semibold text-[#26231F] tabular-nums">
                    {localTime} <span className="text-xs font-normal text-[#7A746B]">(GMT+7)</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Social Profiles */}
            <div className="pt-4 border-t border-[#F0ECE3] space-y-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#8A847A]">
                Social Profiles
              </span>
              <div className="flex flex-wrap gap-2.5">
                {profile.socials
                  .filter((s) => !s.url.startsWith('mailto:'))
                  .map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F1E8] text-xs font-semibold text-[#26231F] hover:bg-[#EFE2B8] transition-colors"
                    >
                      {social.name}
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6E685F]" />
                    </a>
                  ))}
              </div>
            </div>
          </div>

          {/* Quick Expectation Note */}
          <div className="p-5 rounded-2xl bg-[#EFE2B8]/50 border border-[#E2D4A7] flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#6E6350] shrink-0 mt-0.5" />
            <p className="text-xs text-[#4A453E] leading-relaxed">
              <strong>Typical response time:</strong> Within 12–24 hours on business days. Feel free to include links, timelines, or architectural context.
            </p>
          </div>
        </aside>

        {/* Right Column (7 cols): Interactive Contact Form */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E6E0D6] shadow-[0_8px_24px_-12px_rgba(43,40,36,0.08)] space-y-6">
            {/* Quick Topic Selector */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8A847A]">
                What can I help you with?
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_TOPICS.map((topic) => {
                  const isSelected = formik.values.subject === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => handleTopicSelect(topic)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#2B2824] text-[#FAF8F5]'
                          : 'bg-[#FAF8F5] text-[#5C574F] border border-[#E2DDD4] hover:border-[#2B2824] hover:text-[#26231F]'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback Alerts */}
            {successMessage && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Message sent successfully!</p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Thank you for reaching out. I've received your email and will respond shortly.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={formik.handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#26231F]">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    name="name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="John Doe"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/60 text-sm text-[#26231F] placeholder:text-[#9C958B] focus:bg-white focus:outline-none focus:border-[#2B2824] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#26231F]">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    name="email"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="john@company.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/60 text-sm text-[#26231F] placeholder:text-[#9C958B] focus:bg-white focus:outline-none focus:border-[#2B2824] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#26231F]">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  name="subject"
                  value={formik.values.subject}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Select a topic above or type your subject..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/60 text-sm text-[#26231F] placeholder:text-[#9C958B] focus:bg-white focus:outline-none focus:border-[#2B2824] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#26231F]">
                    Message *
                  </label>
                  <span className="text-[11px] text-[#8A847A] tabular-nums">
                    {formik.values.message.length} chars
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  name="message"
                  value={formik.values.message}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Tell me a bit about your project, goals, timeline, or how we can collaborate..."
                  className="w-full px-4 py-3 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/60 text-sm text-[#26231F] placeholder:text-[#9C958B] focus:bg-white focus:outline-none focus:border-[#2B2824] transition-colors resize-y"
                />
              </div>

              <div className="pt-1 flex items-center justify-between gap-4">
                <span className="text-xs text-[#8A847A]">
                  Sent directly to my personal inbox.
                </span>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold shadow-[0_3px_0_#141210] hover:translate-y-0.5 hover:shadow-[0_1px_0_#141210] disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
