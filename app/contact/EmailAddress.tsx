"use client";

import { useRef, useState } from "react";
import { Icon } from "../components/Icon";

export function EmailAddress({ email }: { email: string }) {
  const [message, setMessage] = useState("");
  const address = useRef<HTMLAnchorElement>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Copied");
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      setMessage("Email selected");
    }
  }

  return (
    <div className="mail">
      <a ref={address} href={`mailto:${email}`}><Icon name="mail" />{email}</a>
      <button type="button" aria-label="Copy email address" title="Copy email address"
        onClick={copy} onBlur={() => setMessage("")}>
        <Icon name={message === "Copied" ? "check" : "copy"} />
      </button>
      <span id="copy-status" role="status">{message}</span>
    </div>
  );
}
