import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  Phone,
  Send,
  X,
} from 'lucide-react';
import {
  COMPANY_INFO,
  QUICK_FAQS,
  type CareerItem,
  type ProjectItem,
  type ServiceItem,
} from '../utils/portfolioData';
import {
  createReferenceId,
  validateCareerApplication,
  type ValidationErrors,
  type CareerApplicationInput,
} from '../utils/validation';
import { ProjectBlueprintArt, ServiceDiagram } from './ServiceDiagrams';

/* ---- Service Detail Modal ---- */
export function ServiceModal({
  service,
  onClose,
  onRequestQuote,
}: {
  service: ServiceItem | null;
  onClose: () => void;
  onRequestQuote: (subject: string) => void;
}) {
  useEffect(() => {
    if (!service) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[#111317]/12 dark:border-[#F3F5F7]/12 bg-white dark:bg-[#12161B] p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#D94814] dark:text-[#F15A24] tabular-nums">
              Service {service.number}
            </p>
            <h3
              id="service-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#111317] dark:text-[#F3F5F7]"
            >
              {service.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="p-2 rounded-lg text-[#667080] hover:bg-[#111317]/5 dark:hover:bg-[#F3F5F7]/10 hover:text-[#111317] dark:hover:text-[#F3F5F7] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-[#F7F6F3] dark:bg-[#0B0D10] p-4 border border-[#111317]/8 dark:border-[#F3F5F7]/8">
          <ServiceDiagram type={service.diagramType} />
        </div>

        <p className="mt-5 text-sm sm:text-[15px] leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
          {service.details}
        </p>

        <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#667080] dark:text-[#8B95A4]">
          Typical Scope
        </h4>
        <ul className="mt-3 space-y-2.5">
          {service.deliverables.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm text-[#111317] dark:text-[#F3F5F7]"
            >
              <CheckCircle2 className="w-4 h-4 text-[#D94814] dark:text-[#F15A24] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              onRequestQuote(service.title);
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-5 py-3 text-sm font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors min-h-[44px]"
          >
            <span>Request Quote</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={COMPANY_INFO.phoneHref}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 px-5 py-3 text-sm font-medium text-[#111317] dark:text-[#F3F5F7] hover:border-[#D94814] dark:hover:border-[#F15A24] transition-colors min-h-[44px]"
          >
            <Phone className="w-4 h-4" />
            <span>{COMPANY_INFO.phone}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

/* ---- Project Case Study Modal ---- */
export function ProjectModal({
  project,
  onClose,
  onDiscussSimilar,
}: {
  project: ProjectItem | null;
  onClose: () => void;
  onDiscussSimilar: (subject: string) => void;
}) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[#111317]/12 dark:border-[#F3F5F7]/12 bg-white dark:bg-[#12161B] overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <ProjectBlueprintArt type={project.architecturalType} className="w-full h-56 sm:h-64" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-4 right-4 p-2 rounded-lg bg-[#FFFFFF]/90 dark:bg-[#12161B]/90 border border-[#111317]/10 dark:border-[#F3F5F7]/15 text-[#111317] dark:text-[#F3F5F7] hover:text-[#D94814] dark:hover:text-[#F15A24] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#667080] dark:text-[#8B95A4] font-mono">
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#D94814] dark:text-[#F15A24]">{project.specLabel}</span>
          </div>

          <h3
            id="project-modal-title"
            className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#111317] dark:text-[#F3F5F7]"
          >
            {project.title}
          </h3>

          <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
            {project.summary}
          </p>

          <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#667080] dark:text-[#8B95A4]">
            Work Delivered
          </h4>
          <ul className="mt-3 space-y-2">
            {project.scope.map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 text-sm text-[#111317] dark:text-[#F3F5F7]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#D94814] dark:text-[#F15A24] shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                onDiscussSimilar(`Similar Project: ${project.title}`);
                onClose();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-5 py-3 text-sm font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors min-h-[44px]"
            >
              <span>Discuss a Similar Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 px-5 py-3 text-sm font-medium text-[#111317] dark:text-[#F3F5F7] hover:bg-[#111317]/5 dark:hover:bg-[#F3F5F7]/8 transition-colors min-h-[44px]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Career Application Modal ---- */
export function CareerApplicationModal({
  role,
  onClose,
}: {
  role: CareerItem | null;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CareerApplicationInput>({
    fullName: '',
    email: '',
    phone: '',
    roleTitle: '',
    experienceYears: '1-3 years',
    note: '',
  });
  const [errors, setErrors] = useState<ValidationErrors<keyof CareerApplicationInput>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (role) {
      setForm({
        fullName: '',
        email: '',
        phone: '',
        roleTitle: role.title,
        experienceYears: '1-3 years',
        note: '',
      });
      setErrors({});
      setSubmittedRef(null);
    }
  }, [role]);

  useEffect(() => {
    if (!role) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [role, onClose]);

  if (!role) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCareerApplication(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    const refId = createReferenceId('APP');
    try {
      const existing = JSON.parse(localStorage.getItem('fraser-applications') || '[]');
      existing.unshift({ refId, ...form, createdAt: new Date().toISOString() });
      localStorage.setItem('fraser-applications', JSON.stringify(existing.slice(0, 10)));
    } catch {
      // localStorage optional
    }
    setErrors({});
    setSubmittedRef(refId);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="career-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#111317]/12 dark:border-[#F3F5F7]/12 bg-white dark:bg-[#12161B] p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#D94814] dark:text-[#F15A24]">Apply for Position</p>
            <h3
              id="career-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#111317] dark:text-[#F3F5F7]"
            >
              {role.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application form"
            className="p-2 rounded-lg text-[#667080] hover:bg-[#111317]/5 dark:hover:bg-[#F3F5F7]/10 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedRef ? (
          <div className="mt-6 rounded-xl border border-emerald-600/25 bg-emerald-500/8 p-6 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="mt-3 font-display text-lg font-semibold text-[#111317] dark:text-[#F3F5F7]">
              Application Saved
            </h4>
            <p className="mt-2 text-sm text-[#4B5360] dark:text-[#B4BCC8]">
              Thank you, {form.fullName}. Your application reference is{' '}
              <span className="font-mono font-semibold text-[#111317] dark:text-[#F3F5F7]">
                {submittedRef}
              </span>
              . You can also call {COMPANY_INFO.phone} to speak with our hiring team.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-6 py-2.5 text-sm font-semibold text-white min-h-[44px]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="app-name"
                className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="app-name"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#F7F6F3] dark:bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fullName}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="app-email"
                  className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="app-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#F7F6F3] dark:bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="app-phone"
                  className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                >
                  Phone / WhatsApp *
                </label>
                <input
                  id="app-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="929-549-5475"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#F7F6F3] dark:bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="app-exp"
                className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
              >
                Electrical Experience *
              </label>
              <select
                id="app-exp"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="w-full rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#F7F6F3] dark:bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
              >
                <option value="Entry Level / Apprentice">Entry Level / Apprentice</option>
                <option value="1-3 years">1–3 years</option>
                <option value="3-5 years">3–5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="app-note"
                className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
              >
                Brief Summary (Optional)
              </label>
              <textarea
                id="app-note"
                rows={3}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Share licenses, residential/commercial background, or availability..."
                className="w-full rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#F7F6F3] dark:bg-[#0B0D10] px-3.5 py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#D94814] dark:bg-[#F15A24] py-3 text-sm font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors min-h-[44px]"
            >
              Submit Application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---- Floating Quick Message / FAQ Drawer (matches original site chat affordance) ---- */
interface QuickMsg {
  id: string;
  sender: 'visitor' | 'office';
  text: string;
  time: string;
}

export function QuickSupportDrawer() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<QuickMsg[]>([
    {
      id: 'welcome',
      sender: 'office',
      text: `Hello! Ask a quick question about Fraser Electric Inc. or call ${COMPANY_INFO.phone} anytime for 24/7 emergency dispatch.`,
      time: 'Office',
    },
  ]);

  const sendMessage = (text: string, autoAnswer?: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next: QuickMsg[] = [
      ...messages,
      { id: createReferenceId('MSG'), sender: 'visitor', text: clean, time: nowLabel },
    ];
    if (autoAnswer) {
      next.push({
        id: `${Date.now()}-reply`,
        sender: 'office',
        text: autoAnswer,
        time: nowLabel,
      });
    } else {
      next.push({
        id: `${Date.now()}-reply`,
        sender: 'office',
        text: `Thanks for reaching out. Your note is saved locally in this session—for immediate scheduling or emergencies, please call ${COMPANY_INFO.phone} or email ${COMPANY_INFO.email}.`,
        time: nowLabel,
      });
    }
    setMessages(next);
    setDraft('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div
          className="w-[min(360px,calc(100vw-2.5rem))] rounded-2xl border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-white dark:bg-[#12161B] shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
          role="dialog"
          aria-label="Quick contact drawer"
        >
          <div className="flex items-center justify-between px-4 py-3.5 bg-[#0B0D10] text-[#F3F5F7]">
            <div>
              <p className="font-display text-sm font-semibold">{COMPANY_INFO.name}</p>
              <p className="text-[11px] font-mono text-[#B4BCC8]">{COMPANY_INFO.phone}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close message drawer"
              className="p-2 rounded-lg text-[#B4BCC8] hover:text-white hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 overflow-y-auto flex-1 bg-[#F7F6F3] dark:bg-[#0B0D10]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'visitor' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'visitor'
                      ? 'bg-[#D94814] dark:bg-[#F15A24] text-white'
                      : 'bg-white dark:bg-[#191E25] text-[#111317] dark:text-[#F3F5F7] border border-[#111317]/8 dark:border-[#F3F5F7]/10'
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 text-[10px] font-mono text-[#667080] dark:text-[#8B95A4]">
                  {m.time}
                </span>
              </div>
            ))}

            <div className="pt-2 flex flex-wrap gap-1.5">
              {QUICK_FAQS.map((faq) => (
                <button
                  key={faq.question}
                  type="button"
                  onClick={() => sendMessage(faq.question, faq.answer)}
                  className="text-left rounded-lg border border-[#111317]/12 dark:border-[#F3F5F7]/12 bg-white dark:bg-[#12161B] px-2.5 py-1.5 text-[11px] font-medium text-[#111317] dark:text-[#F3F5F7] hover:border-[#D94814] dark:hover:border-[#F15A24] transition-colors"
                >
                  {faq.question}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(draft);
            }}
            className="flex items-center gap-2 p-3 border-t border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white dark:bg-[#12161B]"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              aria-label="Write a message to Fraser Electric"
              className="flex-1 rounded-lg bg-[#F7F6F3] dark:bg-[#0B0D10] border border-[#111317]/12 dark:border-[#F3F5F7]/12 px-3 py-2 text-xs text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[40px]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="rounded-lg bg-[#D94814] dark:bg-[#F15A24] p-2.5 text-white hover:opacity-90 transition-opacity min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close Fraser Electric support drawer' : 'Open Fraser Electric quick message drawer'}
        aria-expanded={open}
        className="w-12 h-12 rounded-xl bg-[#0B0D10] dark:bg-[#F15A24] text-[#F15A24] dark:text-white border border-[#F15A24]/50 dark:border-transparent shadow-lg hover:scale-105 transition-transform flex items-center justify-center"
      >
        {open ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>
    </div>
  );
}

/* ---- Privacy / Terms Simple Dialog ---- */
export function LegalModal({
  type,
  onClose,
}: {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}) {
  if (!type) return null;
  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#111317]/12 dark:border-[#F3F5F7]/12 bg-white dark:bg-[#12161B] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-xl font-semibold text-[#111317] dark:text-[#F3F5F7]">
            {type === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal notice"
            className="p-2 text-[#667080] hover:text-[#111317] dark:hover:text-[#F3F5F7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
          {type === 'privacy' ? (
            <>
              <p>
                Fraser Electric Inc. respects your privacy. Any contact details submitted via quote
                forms or job applications are used solely to respond to your inquiry or evaluate
                candidacy.
              </p>
              <p>
                In this interactive showcase, form submissions are stored locally in your browser
                only and are not transmitted to third-party trackers.
              </p>
            </>
          ) : (
            <>
              <p>
                All electrical work performed by Fraser Electric Inc. is scoped, permitted, and
                completed according to applicable New York City and state electrical codes.
              </p>
              <p>
                Estimates requested online are preliminary until verified through an on-site
                licensed inspection. Call {COMPANY_INFO.phone} for 24/7 emergency dispatch.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
