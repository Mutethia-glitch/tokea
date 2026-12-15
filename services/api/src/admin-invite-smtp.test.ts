import { describe, expect, it } from "vitest";
import { adminInviteSmtpOptions } from "./admin-invite-smtp.js";

const fixture = {
  host: "smtp.example.invalid",
  username: "fixture",
  password: "fictional-test-password",
};

describe("admin invitation SMTP transport", () => {
  it("requires STARTTLS on submission ports", () => {
    const options = adminInviteSmtpOptions({ ...fixture, port: 587 });
    expect(options.secure).toBe(false);
    expect(options.requireTLS).toBe(true);
    expect(options.tls).toEqual({ rejectUnauthorized: true, minVersion: "TLSv1.2" });
  });

  it("uses implicit TLS on port 465", () => {
    const options = adminInviteSmtpOptions({ ...fixture, port: 465 });
    expect(options.secure).toBe(true);
    expect(options.requireTLS).toBe(false);
  });

  it("disables file and URL content and sets finite timeout values", () => {
    const options = adminInviteSmtpOptions({ ...fixture, port: 587 });
    expect(options.disableFileAccess).toBe(true);
    expect(options.disableUrlAccess).toBe(true);
    expect(options.connectionTimeout).toBe(15000);
    expect(options.greetingTimeout).toBe(15000);
    expect(options.socketTimeout).toBe(30000);
  });
});
