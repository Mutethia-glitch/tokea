import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const root=new URL("../admin/",import.meta.url);
const files=async()=>Promise.all(["index.html","admin.css","admin.js"].map(f=>readFile(new URL(f,root),"utf8")));

describe("Tokea self-hosted staff dashboard",()=>{
  it("provides responsive accessible review and owner-only team panels",async()=>{
    const [html,css,js]=await files();
    for(const id of ["workspace","sign-in","sign-error","connect","refresh","sign-out",
      "queue-section","queue","queue-empty","pending-count","queue-count","last-updated",
      "review","review-title","id-image","selfie-image","approve","decline","close","reason",
      "invite-section","invite-email","send-invite","invite-state","team-nav","stat-role","role-chip",
      "audit-section","audit-nav","audit-refresh","audit-list","audit-empty","audit-state"]){
      expect(html).toContain('id="'+id+'"');
    }
    expect(html).toContain("Waiting for review");
    expect(html).toContain("Sign in with your work account");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('href="#main-content"');
    expect(css).toContain("@media(max-width:700px)");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("[hidden]{display:none!important}");
    expect(js).toContain('$("invite-section").hidden=!isOwner');
    expect(js).toContain('$("audit-section").hidden=!isOwner');
    expect(js).toContain('api("/v1/admin/review-audit?limit=20")');
    expect(js).toContain('action.textContent=labels[event.action]');
    expect(js).toContain('$("queue-empty").hidden=total>0');
    expect(js).toContain("textContent=item.displayName");
    expect(js).toContain("event.key===\"Enter\"");
    expect(js).toContain("other.classList.toggle(\"active\",active)");
    expect(js).not.toContain("innerHTML=");
  });
  it("loads no remote assets or browser-side credentials",async()=>{
    const [html,css]=await files();
    expect(html).not.toMatch(/https?:\/\/(?!127\.0\.0\.1)/);
    expect(html).not.toContain("<script>");
    expect(css).not.toContain("@import");
  });
});
