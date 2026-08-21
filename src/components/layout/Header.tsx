"use client";

import { useState } from "react";
import Link from "next/link";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import { saveConfigToLocalStorage } from "@/lib/config/storage";
import { ShareDialog } from "../share/ShareDialog";
import { Button } from "../ui/Button";
import { Input } from "../ui/Field";

export function Header() {
  const { title, setTitle, presentationMode, setPresentationMode, exportConfig } = useDashboardStore();
  const [shareOpen, setShareOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);

  if (presentationMode) {
    return (
      <div className="flex items-center justify-between border-b border-border px-6 py-3">
        <h1 className="text-lg font-semibold">{title}</h1>
        <Button size="sm" variant="secondary" onClick={() => setPresentationMode(false)}>
          Keluar Mode Presentasi
        </Button>
      </div>
    );
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link href="/" className="hidden shrink-0 text-sm font-semibold text-accent sm:inline">
          Papan Data Unit
        </Link>
        <Link href="/" className="shrink-0 text-sm font-semibold text-accent sm:hidden">
          PDU
        </Link>
        <span className="hidden shrink-0 text-muted sm:inline">/</span>
        {editingTitle ? (
          <Input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setEditingTitle(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditingTitle(false)}
            className="min-w-0 py-1 text-sm font-medium"
          />
        ) : (
          <button
            onClick={() => setEditingTitle(true)}
            className="truncate text-sm font-medium hover:text-accent"
          >
            {title}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Link href="/bantuan" className="text-xs text-muted hover:text-accent">
          Bantuan
        </Link>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            saveConfigToLocalStorage(exportConfig());
            setPresentationMode(true);
          }}
        >
          Mode Presentasi
        </Button>
        <Button size="sm" variant="primary" onClick={() => setShareOpen(true)}>
          Bagikan & Ekspor
        </Button>
      </div>
      {shareOpen && <ShareDialog onClose={() => setShareOpen(false)} />}
    </header>
  );
}
