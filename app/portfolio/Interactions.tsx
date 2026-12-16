"use client";
import { useEffect, useState, useRef, type ReactNode, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  motion,
  useSpring,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import {
  House,
  FolderOpen,
  BriefcaseBusiness,
  Github,
  Linkedin,
  Instagram,
  Mail,
  Sun,
  Moon,
  Copy,
  Check,
  ArrowUpRight,
  ChevronDown,
  X,
} from "lucide-react";
import { SocialBrandIcon } from "@/frontend/src/components/socialIcons";
import { edit, type Data } from "./content";

type ContactData = Data["contact"];
function Magnify({ cursor, children }: { cursor: MotionValue<number>; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const target = useTransform(cursor, (x) => {
    if (!ref.current || x < 0) return 1;
    const box = ref.current.getBoundingClientRect();
    return 1 + 0.42 * Math.max(0, 1 - Math.abs(x - box.left - box.width / 2) / 85);
  });
  const scale = useSpring(target, { stiffness: 300, damping: 25, mass: 0.5 });
  return (
    <motion.span ref={ref} style={{ scale }}>
      {children}
    </motion.span>
  );
}
function changeTheme() {
  const root = document.documentElement;
  const theme = root.dataset.portfolioTheme === "dark" ? "light" : "dark";
  root.dataset.portfolioTheme = theme;
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // The selected theme still applies when persistent storage is disabled.
  }
}
export function Dock({ contact, detail }: { contact: ContactData; detail: string }) {
  const [active, setActive] = useState(detail || "profile");
  const cursor = useMotionValue(-1);
  const reduced = useReducedMotion();
  const router = useRouter();
  useEffect(() => {
    const channel =
      typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("portfolio-content");
    if (channel) channel.onmessage = () => router.refresh();
    try {
      const key = "portfolio-visitor-session";
      const visitorId = sessionStorage.getItem(key) || crypto.randomUUID();
      sessionStorage.setItem(key, visitorId);
      void fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId }),
      }).catch(() => console.warn("Visit tracking unavailable."));
    } catch {
      // Skip analytics when the browser blocks session storage.
    }
    const sections = Array.from(document.querySelectorAll("main > section[id]"));
    function update() {
      if (detail) return;
      const current = sections
        .filter((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.32)
        .pop();
      const id = current?.id;
      setActive(
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4
          ? "contact"
          : !id || id === "about"
            ? "profile"
            : id,
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      channel?.close();
      window.removeEventListener("scroll", update);
    };
  }, [detail, router]);
  const prefix = detail ? "/" : "";
  const social = (icon: string) => contact.socials.find((item) => item.icon === icon)?.url;
  const links = [
    { label: "Home", id: "profile", icon: House },
    { label: "Projects", id: "projects", icon: FolderOpen },
    { label: "Experience", id: "experience", icon: BriefcaseBusiness },
    { label: "GitHub", url: social("Github"), icon: Github },
    { label: "LinkedIn", url: social("Linkedin"), icon: Linkedin },
    { label: "Email", id: "contact", icon: Mail },
  ];
  return (
    <nav
      aria-label="Portfolio"
      className="dock"
      onPointerMove={(e) => {
        if (!reduced && e.pointerType === "mouse") cursor.set(e.clientX);
      }}
      onPointerLeave={() => cursor.set(-1)}
    >
      {links.map(({ label, id, url, icon: Icon }) =>
        !url && !id ? null : (
          <a
            key={label}
            aria-label={label}
            aria-current={id === active ? "location" : undefined}
            href={url || prefix + "#" + id}
            target={url ? "_blank" : undefined}
            rel={url ? "noreferrer" : undefined}
          >
            <Magnify cursor={cursor}>
              <Icon size={20} />
            </Magnify>
            <small>{label}</small>
          </a>
        ),
      )}
      <button type="button" aria-label="Toggle theme" onClick={changeTheme}>
        <Magnify cursor={cursor}>
          <Sun className="sun" size={20} />
          <Moon className="moon" size={20} />
        </Magnify>
        <small>Theme</small>
      </button>
    </nav>
  );
}
export function Reveal({ children, id }: { children: ReactNode; id: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          el.classList.add("revealed");
          observer.disconnect();
        }
      },
      { threshold: Math.min(0.15, (innerHeight * 0.15) / el.offsetHeight) },
    );
    if (el.getBoundingClientRect().top >= innerHeight) {
      el.classList.add("pending");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      el.classList.remove("pending");
    };
  }, []);
  return (
    <section ref={ref} id={id}>
      {children}
    </section>
  );
}

export function ResumeRow({
  logo,
  image,
  title,
  role,
  date,
  children,
}: {
  logo: ReactNode;
  image?: string;
  title: string;
  role: string;
  date: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const preview = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="entry">
      <div className="entry-head">
        {image ? (
          <a
            href={image}
            className="logo"
            aria-label={`View full image for ${title}`}
            aria-haspopup="dialog"
            onClick={(event) => {
              if (!preview.current?.showModal || event.ctrlKey || event.metaKey) return;
              event.preventDefault();
              setViewing(true);
              preview.current.showModal();
            }}
          >
            {failed ? logo : <img src={image} alt="" loading="lazy" onError={() => setFailed(true)} />}
          </a>
        ) : (
          <span className="logo">{logo}</span>
        )}
        <button className="entry-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="organization">{title}</span>
          <span className="role">{role}</span>
          <span className="date">{date}</span>
          <ChevronDown size={17} />
        </button>
      </div>
      {image && (
        <dialog
          ref={preview}
          className="experience-photo"
          aria-label={title}
          onClose={() => setViewing(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) preview.current?.close();
          }}
        >
          <div>
            <button type="button" aria-label="Close image" onClick={() => preview.current?.close()}>
              <X size={21} />
            </button>
            {failed ? (
              <a className="photo-status" href={image} target="_blank" rel="noreferrer">
                Open original image <ArrowUpRight size={16} />
              </a>
            ) : viewing && (
              <>
                {!loaded && <span role="status" className="photo-status">Loading image…</span>}
                <img
                  src={image}
                  alt={title}
                  onLoad={() => setLoaded(true)}
                  onError={() => setFailed(true)}
                  onClick={() => preview.current?.close()}
                />
              </>
            )}
          </div>
        </dialog>
      )}
      <div className="panel" inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function Contact({ contact }: { contact: ContactData }) {
  const [status, setStatus] = useState("");
  const [copy, setCopy] = useState("");
  useEffect(() => {
    if (copy) {
      const timer = setTimeout(() => setCopy(""), 2200);
      return () => clearTimeout(timer);
    }
  }, [copy]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("Sending…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      setStatus(result.message);
      if (response.ok) form.reset();
    } catch {
      setStatus("Couldn’t send your message. Please email me directly.");
    }
  }
  return (
    <Reveal id="contact">
      <h2>Let’s work together.</h2>
      <p>Have a project in mind or a role you think I’d enjoy? I’d love to hear from you.</p>
      <div className="actions">
        <a className="btn primary" href={"mailto:" + contact.email}>
          <Mail size={16} />
          {contact.email}
        </a>
        <button
          className="btn"
          type="button"
          aria-label="Copy email"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(contact.email);
              setCopy("Email copied!");
            } catch {
              setCopy("Select the address to copy it.");
            }
          }}
        >
          {copy === "Email copied!" ? <Check size={17} /> : <Copy size={17} />}
        </button>
        <span role="status">{copy}</span>
      </div>
      <div className="links" id="socials">
        {contact.socials.map(
          (s) =>
            s.url && (
              <a key={s.url} href={s.url} rel="noreferrer" target="_blank">
                {s.icon === "Instagram" ? (
                  <Instagram size={15} />
                ) : (
                  <SocialBrandIcon name={s.icon} size={15} />
                )}
                {edit(s.name)}
              </a>
            ),
        )}
      </div>
      <details>
        <summary>
          Send a message <ChevronDown size={16} />
        </summary>
        <form onSubmit={submit}>
          <label>
            Name
            <input required name="name" autoComplete="name" maxLength={100} />
          </label>
          <label>
            Email
            <input required name="email" type="email" autoComplete="email" maxLength={254} />
          </label>
          <label>
            Message
            <textarea required name="message" rows={5} minLength={10} maxLength={5000} />
          </label>
          <button className="btn primary" disabled={status === "Sending…"} type="submit">
            Send message <ArrowUpRight size={16} />
          </button>
          <p role="status">{status}</p>
        </form>
      </details>
    </Reveal>
  );
}

type Day = { date: string; level: number; count: number };
export function Activity() {
  const [days, setDays] = useState<Day[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const response = await fetch(
          "https://github-contributions-api.jogruber.de/v4/Abdilahi-mohamed?y=last",
          { signal: controller.signal },
        );
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data.contributions)) setDays(data.contributions);
        }
      } catch {
        /* The profile link remains available offline. */
      }
    }
    void refresh();
    const timer = setInterval(refresh, 300000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <Reveal id="github-activity">
      <h2>
        <a href="https://github.com/Abdilahi-mohamed" target="_blank" rel="noreferrer">
          GitHub activity <ArrowUpRight size={16} />
        </a>
      </h2>
      {days.length > 0 && (
        <>
          <p>
            {days.reduce((total, d) => total + d.count, 0).toLocaleString()} contributions in the
            last year
          </p>
          <div className="activity">
            {days.map((d, i) => (
              <span
                key={d.date}
                style={{ gridRow: i ? undefined : new Date(d.date).getUTCDay() + 1 }}
                data-level={d.level}
                title={d.date + " · " + d.count + " contributions"}
              />
            ))}
          </div>
        </>
      )}
    </Reveal>
  );
}
