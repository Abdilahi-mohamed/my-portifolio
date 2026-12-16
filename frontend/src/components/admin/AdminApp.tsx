"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AdminLogin } from "./AdminLogin";
import { adminLogout, checkAdminSession } from "./adminApi";
import "./workspace.css";

const AdminDashboard = lazy(async () => ({
  default: (await import("./AdminDashboard")).AdminDashboard,
}));

export function AdminApp() {
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [authDisabled, setAuthDisabled] = useState(false);
  const [checking, setChecking] = useState(true);
  const [failed, setFailed] = useState(false);
  const [visit, setVisit] = useState(0);
  const generation = useRef(0);

  const lock = useCallback(() => {
    generation.current++;
    setAuthenticated(false);
    setChecking(true);
    setFailed(false);
    setVisit(generation.current);
  }, []);

  useEffect(() => {
    // Remove private content before the browser snapshots the page for Back/Forward.
    const hide = () =>
      flushSync(() => {
        generation.current++;
        setAuthenticated(false);
        setChecking(true);
      });
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) lock();
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, [lock]);

  useEffect(() => {
    let active = true;
    async function prepareLogin() {
      try {
        const session = await checkAdminSession();
        if (!active || generation.current !== visit) return;
        if (session.authenticated === "true") await adminLogout();
        if (active) setConfigured(session.configured === "true");
      } catch {
        if (active) setFailed(true);
      } finally {
        if (active) setChecking(false);
      }
    }
    void prepareLogin();
    return () => {
      active = false;
    };
  }, [visit]);

  const handleLoginSuccess = async () => {
    const session = await checkAdminSession();
    if (visit !== generation.current) return;
    if (session.authenticated !== "true") {
      throw new Error(
        "Could not verify the new session. Check that cookies are enabled and try again.",
      );
    }
    setAuthDisabled(session.authDisabled === "true");
    setAuthenticated(true);
  };

  if (!authenticated) {
    return (
      <AdminLogin
        key={visit}
        configured={configured}
        checking={checking}
        onRetry={failed ? lock : undefined}
        onSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <Suspense fallback={<main className="cms-loading">Loading admin workspace...</main>}>
      <AdminDashboard authDisabled={authDisabled} onSignedOut={lock} onUnauthorized={lock} />
    </Suspense>
  );
}
