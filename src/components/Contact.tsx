import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import React, { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import "./Contact.css";

const SERVICE_ID = "service_ayn6eya";
const TEMPLATE_ID = "template_kyawugh";
const PUBLIC_KEY = "geOJSm8kjUeIzdEj8";

const MIN_FILL_MS = 3000;
const COOLDOWN_MS = 60_000;
const DAILY_LIMIT = 5;
const RATE_KEY = "contact_rate_v1";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "guerrillamail.com",
  "guerrillamail.net",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
  "throwawaymail.com",
  "fakeinbox.com",
  "getnada.com",
  "sharklasers.com",
  "dispostable.com",
  "maildrop.cc",
]);

type RateState = { last: number; dayStart: number; dayCount: number };

const readRate = (): RateState => {
  try {
    const raw = localStorage.getItem(RATE_KEY);
    if (!raw) return { last: 0, dayStart: 0, dayCount: 0 };
    return JSON.parse(raw) as RateState;
  } catch {
    return { last: 0, dayStart: 0, dayCount: 0 };
  }
};

const writeRate = (s: RateState) => {
  try {
    localStorage.setItem(RATE_KEY, JSON.stringify(s));
  } catch {
    /* ignore quota / private-mode */
  }
};

type RateCheck = { ok: boolean; reason: string };

const checkRateLimit = (): RateCheck => {
  const now = Date.now();
  const s = readRate();
  if (now - s.last < COOLDOWN_MS) {
    const wait = Math.ceil((COOLDOWN_MS - (now - s.last)) / 1000);
    return { ok: false, reason: `Please wait ${wait}s before sending another message.` };
  }
  const dayMs = 24 * 60 * 60 * 1000;
  const inSameDay = now - s.dayStart < dayMs;
  const dayCount = inSameDay ? s.dayCount : 0;
  if (dayCount >= DAILY_LIMIT) {
    return { ok: false, reason: "Daily message limit reached. Please try again tomorrow." };
  }
  return { ok: true, reason: "" };
};

const recordSend = () => {
  const now = Date.now();
  const s = readRate();
  const dayMs = 24 * 60 * 60 * 1000;
  const inSameDay = now - s.dayStart < dayMs;
  writeRate({
    last: now,
    dayStart: inSameDay ? s.dayStart : now,
    dayCount: (inSameDay ? s.dayCount : 0) + 1,
  });
};

type ContactField = "name" | "email" | "message";
type FieldErrors = Partial<Record<ContactField, string>>;
type SubmissionStatus = { kind: "pending" | "success" | "error"; message: string } | null;

const Contact = () => {
  const form = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submission, setSubmission] = useState<SubmissionStatus>(null);
  const sending = useRef(false);
  const mountedAt = useRef<number>(0);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  const clearFieldError = (field: ContactField) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmission(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.current || sending.current) return;

    const fd = new FormData(form.current);
    const honeypot = String(fd.get("website") ?? "");
    const email = String(fd.get("user_email") ?? "").trim();
    const name = String(fd.get("user_name") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();

    // Honeypot: silently accept so bots don't learn they were caught.
    if (honeypot) {
      setErrors({});
      setSubmission({
        kind: "success",
        message: "Message sent! Thank you for your message. I'll get back to you soon.",
      });
      form.current.reset();
      return;
    }

    if (Date.now() - mountedAt.current < MIN_FILL_MS) {
      setSubmission({
        kind: "error",
        message: "Please take a few seconds to fill out the form.",
      });
      return;
    }

    const nextErrors: FieldErrors = {};
    const domain = email.split("@")[1]?.toLowerCase() ?? "";
    if (name.length < 2 || name.length > 100) {
      nextErrors.name = "Name must be between 2 and 100 characters.";
    }
    if (!EMAIL_RE.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    } else if (DISPOSABLE_DOMAINS.has(domain)) {
      nextErrors.email = "Please use a real email address so I can reply.";
    }
    if (message.length < 10 || message.length > 5000) {
      nextErrors.message = "Message must be between 10 and 5000 characters.";
    }
    setErrors(nextErrors);

    const firstInvalidField = (["name", "email", "message"] as ContactField[])
      .find((field) => nextErrors[field]);
    if (firstInvalidField) {
      setSubmission({ kind: "error", message: "Please check the highlighted fields." });
      window.requestAnimationFrame(() => {
        form.current?.querySelector<HTMLElement>(`#${firstInvalidField}`)?.focus();
      });
      return;
    }

    const rate = checkRateLimit();
    if (!rate.ok) {
      setSubmission({ kind: "error", message: rate.reason });
      return;
    }

    sending.current = true;
    setLoading(true);
    setSubmission({ kind: "pending", message: "Sending your message..." });
    emailjs
      .sendForm(SERVICE_ID, TEMPLATE_ID, form.current, PUBLIC_KEY)
      .then(
        () => {
          recordSend();
          setSubmission({
            kind: "success",
            message: "Message sent! Thank you for your message. I'll get back to you soon.",
          });
          form.current?.reset();
          mountedAt.current = Date.now();
        },
        (error: unknown) => {
          const status =
            error && typeof error === "object" && "status" in error
              ? (error as { status: number }).status
              : "unknown";
          const text =
            error && typeof error === "object" && "text" in error
              ? (error as { text: string }).text
              : String(error);
          console.error("[EmailJS] send failed", { status, text, error });
          setSubmission({
            kind: "error",
            message: "Your message couldn't be sent. Your text is still here—please try again.",
          });
        }
      )
      .finally(() => {
        sending.current = false;
        setLoading(false);
      });
  };

  return (
    <section id="contact" className="contact-section page-width" aria-labelledby="contact-title">
      <div className="contact-section__inner">
        <div className="contact-section__heading">
          <h2 id="contact-title">Contact Me</h2>
          <p>Get In Touch</p>
        </div>
        <form ref={form} onSubmit={handleSubmit} className="contact-form" noValidate aria-busy={loading}>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "-10000px",
              top: "auto",
              width: "1px",
              height: "1px",
              overflow: "hidden",
            }}
          >
            <label htmlFor="website">Website (leave empty)</label>
            <input
              type="text"
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="contact-form__row">
            <div className="contact-form__field">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                name="user_name"
                placeholder="Your name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                readOnly={loading}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                onChange={() => clearFieldError("name")}
              />
              {errors.name && <p id="name-error" className="contact-form__error">{errors.name}</p>}
            </div>
            <div className="contact-form__field">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="user_email"
                type="email"
                placeholder="your@email.com"
                required
                maxLength={254}
                autoComplete="email"
                readOnly={loading}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                onChange={() => clearFieldError("email")}
              />
              {errors.email && <p id="email-error" className="contact-form__error">{errors.email}</p>}
            </div>
          </div>

          <div className="contact-form__field">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              name="subject"
              placeholder="What's this about?"
              maxLength={200}
              readOnly={loading}
              onChange={() => setSubmission(null)}
            />
          </div>

          <div className="contact-form__field">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              name="message"
              placeholder="Your message..."
              rows={6}
              required
              minLength={10}
              maxLength={5000}
              readOnly={loading}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-hint message-error" : "message-hint"}
              onChange={() => clearFieldError("message")}
            />
            <p id="message-hint" className="contact-form__hint">10–5,000 characters.</p>
            {errors.message && <p id="message-error" className="contact-form__error">{errors.message}</p>}
          </div>

          <Button
            type="submit"
            className="contact-form__submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Message"}
          </Button>
          <p
            className={`contact-form__status${submission ? ` contact-form__status--${submission.kind}` : ""}`}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {submission?.message}
          </p>
        </form>
      </div>
    </section>
  );
};

export default Contact;
