// Invitation mail contains an access token. Never send it through plaintext SMTP.
export function adminInviteSmtpOptions(smtp: {
  host: string;
  port: number;
  username: string;
  password: string;
}) {
  const secure = smtp.port === 465;
  return {
    host: smtp.host,
    port: smtp.port,
    secure,
    requireTLS: !secure,
    auth: { user: smtp.username, pass: smtp.password },
    tls: { rejectUnauthorized: true, minVersion: "TLSv1.2" as const },
    disableFileAccess: true,
    disableUrlAccess: true,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  };
}
