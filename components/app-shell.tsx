import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { MobileNav } from "./mobile-nav";
import { WorkspaceHeader } from "./workspace-header";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <WorkspaceHeader />
        <main className="app-content" id="main-content">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
