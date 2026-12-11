"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { WhatsAppMark } from "@/components/whatsapp-mark";

/* "Has this hydrated yet?" as a store. Nothing ever changes, so subscribe is
   a no-op; the value differs only between the server and client snapshots.
   Module-level identities keep React from resubscribing each render. */
const noopSubscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

/**
 * WhatsApp launcher whose href is assembled after mount.
 *
 * A plain `wa.me/<number>` link puts the phone number in the served HTML,
 * where any scraper regexing for it will find it. Joining the parts on the
 * client keeps it out of the SSR payload.
 *
 * Renders as a real anchor once mounted, so middle-click, open-in-new-tab and
 * keyboard activation all behave normally. Before mount it is a disabled
 * button rather than an href-less anchor, which would not be focusable.
 */
export function WhatsAppButton({
  className = "",
  iconOnly = false,
}: {
  className?: string;
  /** Mark only, name kept for screen readers - for a row of social icons. */
  iconOnly?: boolean;
}) {
  const hydrated = useSyncExternalStore(noopSubscribe, onClient, onServer);
  const href = hydrated ? `https://wa.me/${site.phoneParts.join("")}` : null;

  const label = (
    <>
      <WhatsAppMark />
      {iconOnly ? <span className="sr-only">WhatsApp</span> : "WhatsApp"}
    </>
  );

  if (!href) {
    return (
      <button type="button" disabled className={className} aria-label="WhatsApp (loading)">
        {label}
      </button>
    );
  }

  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={className}>
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
