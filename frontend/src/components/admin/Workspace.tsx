"use client";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  UserRound,
  Sparkles,
  Briefcase,
  FolderKanban,
  Award,
  Inbox,
  ExternalLink,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  FileJson2,
  PanelsTopLeft,
  Link2,
  RotateCw,
  Save,
} from "lucide-react";
import { loadAdminVisitorAnalytics, type AdminVisitorAnalytics } from "./adminApi";
import type { PortfolioContent } from "../types";

const tabs = [
  ["overview", "Overview", LayoutDashboard],
  ["profile", "Profile", UserRound],
  ["skills", "Skills", Sparkles],
  ["experience", "Experience", Briefcase],
  ["projects", "Projects", FolderKanban],
  ["certificates", "Certificates", Award],
  ["messages", "Messages", Inbox],
  ["socials", "Social profiles", Link2],
  ["sections", "Sections", PanelsTopLeft],
] as const;
type Page = (typeof tabs)[number][0];
function currentPage(): Page {
  const hash = window.location.hash.slice(1);
  const aliases: Record<string, Page> = {
    "profile-picture": "profile",
    configuration: "profile",
    "profile-cv": "profile",
    manifest: "projects",
    "contact-editor": "socials",
  };
  return tabs.find(([id]) => id === (aliases[hash] || hash))?.[0] || "overview";
}
export function useWorkspace() {
  const [page, setPage] = useState(currentPage);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("admin-mode") === "dark";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const sync = () => {
      setPage(currentPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    document.title = (tabs.find(([id]) => id === page)?.[1] || "Overview") + " | Portfolio admin";
  }, [page]);
  function toggle() {
    setDark(!dark);
    try {
      localStorage.setItem("admin-mode", dark ? "light" : "dark");
    } catch {
      /* Keep the in-memory preference. */
    }
  }
  return { page, dark, toggle };
}

type Props = {
  page: Page;
  dark: boolean;
  toggle: () => void;
  content: PortfolioContent;
  save: () => void;
  signOut?: () => void;
  busy: boolean;
  saved: boolean;
  editJson: () => void;
  children: ReactNode;
};
export function Workspace({
  page,
  dark,
  toggle,
  content,
  save,
  signOut,
  saved,
  busy,
  editJson,
  children,
}: Props) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);
  useEffect(() => {
    if (saved) return;
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [saved]);
  return (
    <>
      <header className="desk-mobile">
        <button aria-label="Open navigation" aria-expanded={menu} onClick={() => setMenu(true)}>
          <Menu />
        </button>
        Portfolio admin
      </header>
      {menu && (
        <button className="desk-shade" aria-label="Close menu" onClick={() => setMenu(false)} />
      )}
      <aside className={"desk-side" + (menu ? " expanded" : "")}>
        <div className="desk-brand">
          Portfolio admin
          <button aria-label="Close navigation" onClick={() => setMenu(false)}>
            <X />
          </button>
        </div>
        <nav aria-label="Admin sections">
          {tabs.map(([id, label, Icon]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={page === id ? "page" : undefined}
              onClick={() => setMenu(false)}
            >
              <Icon />
              {label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              editJson();
            }}
          >
            <FileJson2 />
            Edit all data
          </button>
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink />
            View site
          </a>
        </nav>
        <footer>
          <small title={content.contact.email}>
            {content.contact.email || content.about.profileName}
          </small>
          <div>
            {signOut && (
              <button
                onClick={() => {
                  if (saved || window.confirm("Sign out and discard unsaved changes?")) signOut();
                }}
              >
                <LogOut />
                Sign out
              </button>
            )}
            <button onClick={toggle} aria-label={dark ? "Use light mode" : "Use dark mode"}>
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </footer>
      </aside>
      <main className="desk-main">
        {page === "overview" || page === "messages" ? (
          <Summary key={page} content={content} overview={page === "overview"} />
        ) : (
          children
        )}
        {!saved && (
          <div className="desk-save" role="status">
            Unsaved changes
            <button className="primary" disabled={busy} onClick={save}>
              <Save />
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}
      </main>
    </>
  );
}

type Message = { _id: string; name: string; email: string; message: string; receivedAt: string };
type InboxData = { messages: Message[]; total: number; pages: number };
function Summary({ content, overview }: { content: PortfolioContent; overview: boolean }) {
  const [data, setData] = useState<InboxData>();
  const [analytics, setAnalytics] = useState<AdminVisitorAnalytics>();
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setError(false);
    setData(undefined);
    fetch("/api/admin/messages?page=" + page, { cache: "no-store", signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const result = await r.json();
        if (!signal.aborted) setData(result);
      })
      .catch(() => {
        if (!signal.aborted) setError(true);
      });
    if (overview)
      loadAdminVisitorAnalytics()
        .then((a) => {
          if (!signal.aborted) setAnalytics(a);
        })
        .catch(() => {
          if (!signal.aborted) setAnalytics(undefined);
        });
    return () => controller.abort();
  }, [page, reload, overview]);
  const metrics = [
    ["Projects", content.projectsSection.projects.length, "projects"],
    ["Skills", content.skillsSection.skills.length, "skills"],
    ["Messages", data?.total, "messages"],
    ["Visits today", analytics?.sessionsToday],
    ["Total visits", analytics?.totalSessions],
  ] as const;
  return (
    <section>
      <div className="desk-heading">
        <div>
          <h1>{overview ? "Overview" : "Messages"}</h1>
          <p>
            {overview
              ? "A snapshot of your portfolio."
              : "Messages sent through your portfolio contact form."}
          </p>
        </div>
        <button onClick={() => setReload((v) => v + 1)}>
          <RotateCw />
          Refresh
        </button>
      </div>
      {overview && (
        <>
          <div className="desk-metrics">
            {metrics.map(([label, value, id]) => {
              const body = (
                <>
                  {label}
                  <strong>{value ?? "—"}</strong>
                </>
              );
              return id ? (
                <a key={label} href={"#" + id}>
                  {body}
                </a>
              ) : (
                <div key={label}>{body}</div>
              );
            })}
          </div>
          <div className="desk-sub">
            <h2>Recent messages</h2>
            <a href="#messages">Open inbox</a>
          </div>
        </>
      )}
      <div className="desk-list">
        {error ? (
          <p className="desk-empty" role="alert">
            Couldn’t load messages. Try refreshing.
          </p>
        ) : !data ? (
          <p className="desk-empty">Loading messages…</p>
        ) : !data.messages.length ? (
          <p className="desk-empty">No messages yet.</p>
        ) : (
          data.messages.slice(0, overview ? 3 : undefined).map((m) => (
            <details key={m._id}>
              <summary>
                {m.name}
                <small>{new Date(m.receivedAt).toLocaleDateString()}</small>
              </summary>
              <a href={"mailto:" + encodeURIComponent(m.email).replace("%40", "@")}>{m.email}</a>
              <p>{m.message}</p>
            </details>
          ))
        )}
      </div>
      {!overview && data && data.pages > 1 && (
        <div className="desk-sub">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          {page} / {data.pages}
          <button disabled={page === data.pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  );
}
