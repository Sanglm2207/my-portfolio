import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Check,
  Code2,
  Lightbulb,
  Network,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Users,
  Workflow,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/common/SEOHead';

const services = [
  {
    title: 'Custom software development',
    description:
      'Turn a product idea or business need into reliable software, from the first technical decisions through production.',
    icon: Code2,
  },
  {
    title: 'Improve an existing product',
    description:
      'Make your product faster, easier to maintain, and more useful with focused improvements to its architecture and experience.',
    icon: RefreshCw,
  },
  {
    title: 'System integration & deployment',
    description:
      'Connect services and data, then build a dependable path to release with practical infrastructure and CI/CD.',
    icon: Network,
  },
  {
    title: 'Automation & process optimization',
    description:
      'Replace repetitive manual work with well-integrated workflows that save time and reduce avoidable errors.',
    icon: Workflow,
  },
  {
    title: 'Technical product consulting',
    description:
      'Get clear guidance on architecture, technology choices, delivery risks, and the next best step for your product.',
    icon: Lightbulb,
  },
  {
    title: 'Development & operations support',
    description:
      'Keep your systems healthy with hands-on engineering support, troubleshooting, and thoughtful operational improvements.',
    icon: Wrench,
  },
  {
    title: 'Testing & quality assurance',
    description:
      'Build confidence in every release with practical test coverage, quality checks, and reliable release workflows.',
    icon: ShieldCheck,
  },
  {
    title: 'Engineering support for larger projects',
    description:
      'Add experienced engineering capacity to your team and collaborate on complex projects from planning to delivery.',
    icon: Users,
  },
];

const projectSteps = [
  {
    title: 'Share the idea',
    description: 'We discuss the problem, who it affects, and what a good outcome looks like.',
  },
  {
    title: 'Clarify the scope',
    description: 'We agree on priorities, constraints, a realistic first release, and how to measure success.',
  },
  {
    title: 'Plan the solution',
    description: 'The product flow, system design, milestones, and delivery approach are mapped out.',
  },
  {
    title: 'Build in iterations',
    description: 'The solution takes shape in focused increments, with regular demos and feedback.',
  },
  {
    title: 'Test and refine',
    description: 'We check functionality, performance, and edge cases, then resolve issues before release.',
  },
  {
    title: 'Deploy and launch',
    description: 'The product is released to production with the right checks, handover, and documentation.',
  },
  {
    title: 'Support real users',
    description: 'We monitor how it performs, learn from user feedback, and plan the next improvements.',
  },
];

export const ServicesPage: React.FC = () => (
  <div className="mx-auto max-w-6xl space-y-12 sm:space-y-14">
    <SEOHead
      title="Services"
      description="Software development, product improvement, system integration, and engineering support tailored to your needs."
      path="/services"
    />

    <section className="relative overflow-hidden rounded-2xl border border-[#E6E0D6] bg-white px-5 py-8 sm:px-8 sm:py-10">
      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#EFE2B8]/45 blur-3xl" />
      <div className="relative max-w-2xl space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-semibold text-[#5C554B]">
          <Code2 className="h-3.5 w-3.5" />
          Software engineering services
        </span>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#26231F] sm:text-4xl">
          What can I help with?
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-[#5C574F]">
          From a first idea to a product that serves real users, I bring practical engineering
          expertise to the challenges that matter most.
        </p>
        <Link
          to="/contact"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#2B2824] px-4 py-2.5 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#48423A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63]"
        >
          Tell me about your project
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </section>

    <nav aria-label="On this page" className="flex flex-wrap gap-2">
      {[
        { href: '#services-heading', label: 'Services' },
        { href: '#process-heading', label: 'How I work' },
        { href: '#contact-cta', label: 'Start a conversation' },
      ].map(({ href, label }) => (
        <a
          key={href}
          href={href}
          className="rounded-full border border-[#E6E0D6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5C574F] transition-colors hover:border-[#C2B7A7] hover:text-[#26231F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63]"
        >
          {label}
        </a>
      ))}
    </nav>

    <section aria-labelledby="services-heading" className="scroll-mt-24 space-y-5">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8A7B63]">
          Custom software development
        </p>
        <h2
          id="services-heading"
          className="text-2xl font-extrabold tracking-tight text-[#26231F]"
        >
          The right kind of help for your next step.
        </h2>
        <p className="text-sm leading-relaxed text-[#6E685F] sm:text-base">
          Every engagement is shaped around your goals, your team, and the stage your product is at.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ title, description, icon: Icon }, index) => (
          <article
            key={title}
            className="group flex h-full flex-col rounded-xl border border-[#E6E0D6] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#C2B7A7] hover:shadow-[0_12px_32px_-16px_rgba(43,40,36,0.18)] sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F1E8] text-[#6E6350]">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold tabular-nums text-[#A49B8E]">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
            <h3 className="text-base font-bold leading-snug text-[#26231F]">{title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6E685F]">{description}</p>
            <Link
              to={{
                pathname: '/contact',
                search: `?subject=${encodeURIComponent(title)}`,
              }}
              className="mt-4 inline-flex w-fit items-center gap-2 text-xs font-semibold text-[#51483A] transition-colors hover:text-[#171512] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63]"
              aria-label={`Contact me about this service: ${title}`}
            >
              Contact now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </article>
        ))}
      </div>
    </section>

    <section
      aria-labelledby="process-heading"
      className="scroll-mt-24 rounded-2xl bg-[#2B2824] px-5 py-6 text-[#FAF8F5] sm:px-7 sm:py-8"
    >
      <div className="mb-6 max-w-2xl space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D4C39A]">
          A clear path from idea to launch
        </p>
        <h2 id="process-heading" className="text-xl font-extrabold tracking-tight sm:text-2xl">
          How does a project usually work?
        </h2>
        <p className="text-sm leading-relaxed text-[#D1CCC4] sm:text-base">
          A collaborative process keeps the work focused, makes progress visible, and brings a
          useful product to your end users.
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-x-3 xl:gap-y-9">
        {projectSteps.map(({ title, description }, index) => {
          const positions = [
            'xl:col-start-1 xl:row-start-1',
            'xl:col-start-2 xl:row-start-1',
            'xl:col-start-3 xl:row-start-1',
            'xl:col-start-4 xl:row-start-1',
            'xl:col-start-4 xl:row-start-2',
            'xl:col-start-3 xl:row-start-2',
            'xl:col-start-2 xl:row-start-2',
          ];

          return (
            <li
              key={title}
              className={`relative rounded-xl border border-white/10 bg-white/[0.04] p-4 ${positions[index]}`}
            >
              <span className="mb-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#746B5E] text-[10px] font-bold tabular-nums text-[#E8D9B6]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="text-sm font-bold text-white">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C2BCB2]">{description}</p>
              {index < 3 && (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute -right-3 top-5 z-10 hidden h-4 w-4 text-[#D4C39A] xl:block"
                />
              )}
              {index === 3 && (
                <ArrowDown
                  aria-hidden="true"
                  className="absolute -bottom-7 right-5 z-10 hidden h-4 w-4 text-[#D4C39A] xl:block"
                />
              )}
              {index >= 4 && (
                <ArrowLeft
                  aria-hidden="true"
                  className="absolute -left-3 top-5 z-10 hidden h-4 w-4 text-[#D4C39A] xl:block"
                />
              )}
            </li>
          );
        })}
        <li
          aria-hidden="true"
          className="relative hidden rounded-xl border border-dashed border-[#746B5E] bg-white/[0.03] p-4 xl:col-start-1 xl:row-start-2 xl:flex xl:flex-col xl:justify-center"
        >
          <ArrowUp
            className="absolute -top-7 left-5 h-4 w-4 text-[#D4C39A]"
          />
          <RotateCcw className="mb-2 h-4 w-4 text-[#D4C39A]" />
          <h3 className="text-xs font-bold text-white">Feedback loop</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-[#C2BCB2]">
            User insights shape the next iteration.
          </p>
        </li>
      </ol>
    </section>

    <section
      id="contact-cta"
      className="scroll-mt-24 flex flex-col gap-5 rounded-2xl border border-[#E5DCC9] bg-[#F5F1E8] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7"
    >
      <div className="max-w-xl space-y-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#8A7B63]">
          <Check className="h-4 w-4" />
          Start with a conversation
        </span>
        <h2 className="text-xl font-extrabold tracking-tight text-[#26231F] sm:text-2xl">
          Not sure which service you need?
        </h2>
        <p className="text-sm leading-relaxed text-[#5C574F] sm:text-base">
          Tell me where things stand. I’ll suggest a practical direction and a scope that fits.
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
        <Link
          to="/contact"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2B2824] px-5 py-3 text-sm font-semibold text-[#FAF8F5] transition-colors hover:bg-[#48423A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63]"
        >
          Contact now
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <a
          href="tel:+84975328400"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D5CBB8] bg-white/70 px-5 py-3 text-sm font-semibold text-[#3D3A36] transition-colors hover:border-[#A99B82] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63]"
        >
          Call me
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  </div>
);
