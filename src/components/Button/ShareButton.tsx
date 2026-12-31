"use client";

import { useState } from "react";
import { content } from "@/config/content";
import { shareSite } from "@/lib/share";
import { Button } from ".";

export function ShareButton({ label }: { label: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    if ((await shareSite()) !== "copied") return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Button variant="secondary" onClick={share}>
      <span aria-live="polite">{copied ? content.dialog.copied : label}</span>
    </Button>
  );
}
