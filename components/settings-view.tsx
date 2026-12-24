"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Info, LogOut, Mail, RotateCcw, ShieldCheck, UserRound } from "lucide-react";
import { DEFAULT_PREFERENCES, SAMPLE_PROJECTS, ASSETS, DEFAULT_COLLECTIONS } from "@/lib/data";
import { SYNC_LABEL, SYNC_NOTE, isSupabaseConfigured } from "@/lib/supabase";
import { useWorkspace } from "./workspace-provider";

export function SettingsView() {
  const {
    preferences,
    updatePreferences,
    resetWorkspace,
    notify,
    savedIds,
    collections,
    syncStatus,
    accountEmail,
    sendSignInLink,
    signOut,
  } = useWorkspace();
  const cloudActive =
    isSupabaseConfigured && (syncStatus === "synced" || syncStatus === "syncing");
  const [email, setEmail] = useState("");
  const [sendingLink, setSendingLink] = useState(false);
  const [authMessage, setAuthMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSendLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingLink) return;
    setSendingLink(true);
    setAuthMessage(null);
    const result = await sendSignInLink(email);
    setSendingLink(false);
    setAuthMessage({ ok: result.ok, text: result.message });
    if (result.ok) setEmail("");
  };

  const handleSignOut = async () => {
    setAuthMessage(null);
    await signOut();
  };
  const [name, setName] = useState(preferences.displayName);
  const [role, setRole] = useState(preferences.role);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setName(preferences.displayName);
    setRole(preferences.role);
  }, [preferences.displayName, preferences.role]);

  const dirty = name.trim() !== preferences.displayName || role.trim() !== preferences.role;

  const saveProfile = () => {
    if (!name.trim()) return;
    updatePreferences({
      displayName: name.trim().slice(0, 40),
      role: role.trim().slice(0, 60) || "Creator",
    });
    notify("Profile updated");
  };

  const initials = preferences.displayName
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="view settings-view">
      <section className="hero hero-compact">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Profile &amp; settings
          </span>
          <h1 className="hero-title">
            Your workspace, <em>your way.</em>
          </h1>
          <p className="hero-sub">
            {cloudActive
              ? "Change how the workspace looks and how your profile appears. Your saves, collections and profile sync to your private cloud workspace."
              : "Change how the workspace looks and how your profile appears. All choices stay in this browser."}
          </p>
        </div>
      </section>

      <div className="settings-grid">
        <section className="panel panel-wide account-panel" aria-labelledby="account-title">
          <div className="panel-head">
            <span className="panel-icon" aria-hidden="true">
              <Mail size={18} />
            </span>
            <div>
              <h2 id="account-title" className="panel-title">
                Account
              </h2>
              <p className="panel-sub">
                Sign in with your email to keep the same workspace on every device.
              </p>
            </div>
          </div>

          {!isSupabaseConfigured ? (
            <div className="drawer-note">
              <Info size={15} aria-hidden="true" />
              <p>Cloud sync is off. Add the Supabase project secrets to turn on accounts.</p>
            </div>
          ) : accountEmail ? (
            <div className="account-current">
              <span className="account-badge">
                <Check size={13} aria-hidden="true" />
                Signed in
              </span>
              <strong>{accountEmail}</strong>
              <p>
                Your saves, collections and profile sync to this account. Use this email on another
                device to open the same workspace there.
              </p>
              <div className="panel-actions">
                <button type="button" className="button button-ghost" onClick={handleSignOut}>
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="account-guest">
              <p className="account-copy">
                You are using a private guest workspace in this browser. Enter your email and
                BVAULT will send you a sign-in link. Open the link on any device to finish. Your
                current saves move with you, and you can open them on other devices.
              </p>
              <form className="account-form" onSubmit={handleSendLink}>
                <label className="field">
                  <span>Email address</span>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@studio.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  className="button button-lime"
                  disabled={sendingLink || !email.trim()}
                >
                  <Mail size={16} aria-hidden="true" />
                  {sendingLink ? "Sending…" : "Send sign-in link"}
                </button>
              </form>
              {authMessage ? (
                <p
                  className={`account-message ${authMessage.ok ? "is-ok" : "is-error"}`}
                  role="status"
                >
                  {authMessage.text}
                </p>
              ) : null}
              <p className="account-hint">
                Each link works one time and expires after a short while. To open the workspace on
                another device, enter the same email there and open the new link.
              </p>
            </div>
          )}
        </section>

        <section className="panel" aria-labelledby="profile-title">
          <div className="panel-head">
            <span className="panel-icon" aria-hidden="true">
              <UserRound size={18} />
            </span>
            <div>
              <h2 id="profile-title" className="panel-title">
                Profile
              </h2>
              <p className="panel-sub">Shown in the sidebar, header and your workspace.</p>
            </div>
          </div>

          <div className="profile-preview">
            <span className="avatar avatar-large" aria-hidden="true">
              {initials || "BV"}
            </span>
            <div>
              <strong>{preferences.displayName}</strong>
              <span>{preferences.role}</span>
            </div>
          </div>

          <div className="form-grid">
            <label className="field">
              <span>Display name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={40}
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span>Role or studio</span>
              <input
                type="text"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                maxLength={60}
                autoComplete="off"
                placeholder="Independent creator"
              />
            </label>
          </div>

          <div className="panel-actions">
            <button
              type="button"
              className="button button-lime"
              onClick={saveProfile}
              disabled={!dirty || !name.trim()}
            >
              <Check size={16} aria-hidden="true" />
              Save profile
            </button>
            {dirty ? (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setName(preferences.displayName);
                  setRole(preferences.role);
                }}
              >
                Discard changes
              </button>
            ) : (
              <span className="saved-hint">{cloudActive ? "Synced to cloud" : "Saved locally"}</span>
            )}
          </div>
        </section>

        <section className="panel" aria-labelledby="prefs-title">
          <div className="panel-head">
            <span className="panel-icon" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2 id="prefs-title" className="panel-title">
                Workspace preferences
              </h2>
              <p className="panel-sub">Small adjustments to the browsing experience.</p>
            </div>
          </div>

          <ul className="toggle-list">
            <li>
              <div>
                <strong>Compact asset cards</strong>
                <span>Hide extra spacing so more assets fit on screen.</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.compactCards}
                aria-label="Compact asset cards"
                className={`toggle${preferences.compactCards ? " is-on" : ""}`}
                onClick={() => updatePreferences({ compactCards: !preferences.compactCards })}
              >
                <span className="toggle-thumb" />
              </button>
            </li>
            <li>
              <div>
                <strong>Reduce motion</strong>
                <span>Turn off hover lift and transition movement.</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.reduceMotion}
                aria-label="Reduce motion"
                className={`toggle${preferences.reduceMotion ? " is-on" : ""}`}
                onClick={() => updatePreferences({ reduceMotion: !preferences.reduceMotion })}
              >
                <span className="toggle-thumb" />
              </button>
            </li>
          </ul>

          <div className="panel-divider" />

          <div className="reset-row">
            <div>
              <strong>Reset local workspace</strong>
              <span>
                Restore the sample saves, collections and profile. Your current local changes are
                replaced.
              </span>
            </div>
            {confirmReset ? (
              <div className="reset-confirm">
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => {
                    resetWorkspace();
                    setConfirmReset(false);
                  }}
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="button button-ghost"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </section>

        <section className="panel panel-wide" aria-labelledby="about-title">
          <div className="panel-head">
            <span className="panel-icon" aria-hidden="true">
              <Info size={18} />
            </span>
            <div>
              <h2 id="about-title" className="panel-title">
                About this workspace
              </h2>
              <p className="panel-sub">BVAULT first milestone — transparent by design.</p>
            </div>
          </div>

          <dl className="about-grid">
            <div>
              <dt>Assets</dt>
              <dd>{ASSETS.length} illustrative samples</dd>
            </div>
            <div>
              <dt>Default collections</dt>
              <dd>{DEFAULT_COLLECTIONS.length} sample sets</dd>
            </div>
            <div>
              <dt>Sample projects</dt>
              <dd>{SAMPLE_PROJECTS.length} examples</dd>
            </div>
            <div>
              <dt>Saved right now</dt>
              <dd>{savedIds.length} assets</dd>
            </div>
            <div>
              <dt>Your collections</dt>
              <dd>{collections.length} sets</dd>
            </div>
            <div>
              <dt>Profile defaults</dt>
              <dd>{DEFAULT_PREFERENCES.role}</dd>
            </div>
            <div>
              <dt>Cloud sync</dt>
              <dd>{SYNC_LABEL[syncStatus]}</dd>
            </div>
          </dl>

          <div className="drawer-note">
            <Info size={15} aria-hidden="true" />
            <p>
              Every asset is an illustrative sample. Nothing here is licensed or downloadable.{" "}
              {isSupabaseConfigured
                ? `${SYNC_NOTE[syncStatus]} This browser keeps a local copy so the workspace still works offline.`
                : "Saves, collections and settings use this browser's local storage only."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
