# M11 phase 5 — Independent operational monitoring

Development only. Real identity intake remains OFF; audit purge disabled/global hold ON.

## Local checks and limitations
- Read-only monitor checks loopback API identity and runtime upload flag, separately connects to local PostgreSQL (read-only transaction with timeouts), checks dormant audit policy, pending/overdue photo deletion jobs and expired-open reviews, scans up to 500 encrypted file metadata entries/references and flags larger scans, checks key format/presence where needed and checks the independent cleanup heartbeat (12-minute freshness; a bounded in-progress run with recent success is tolerated). Missing directory/key is acceptable only with disabled intake and no document references. No documents decrypted. Actual key correctness, storage mount identity, Windows ACLs and physical erasure are not proven. Metadata read races may cause a transient warning; investigate rather than changing data.
- `--check` performs read-only probes and sends nothing. `--run` records coarse status atomically and produces local alert previews or explicitly enabled email. `--status` checks completion freshness and current status. An incident sends when issues change; unchanged incidents remind after one hour; recovery is notified after all issues clear. Failed delivery retains prior notification state for retry. SMTP acceptance is not proof of inbox delivery. A crash after SMTP acceptance and before recording can duplicate a message. No raw exception, path, URL, secrets, counts of individual users, document references or email addresses are persisted in status or included in alerts.
- Local state is private to the signed-in account, subject to actual filesystem ACLs. The run lock prevents simultaneous runs; if interrupted and stale, inspect Task Scheduler and ensure no monitor process is running before manually removing only the monitoring/run.lock directory. Do not remove the independent cleanup status or task.
- Task Tokea-Health-Monitor runs every five minutes, separately from Tokea-Identity-Cleanup; both require signed-in, awake PC. A monitor on the same host cannot detect total machine/network failure from outside. No production monitoring SLA.

## Rollout
After CI passes, stop ordinary API, pull, typecheck/build and restart API (no migration). Run bun --env-file=.env.local scripts/run-health-monitor.mjs --check. Deliberately stop only the API, run --check (expect api_unavailable), restart and recheck (expect healthy). Leave PostgreSQL and cleanup task running; do not create real identity fixtures or alter retention settings. To demonstrate incident/recovery previews use --run only with MONITOR_EMAIL_ENABLED absent/false. Install the separate task with the real Bun executable:
```powershell
$bunPath = (bun -e 'console.log(process.execPath)' | Select-Object -Last 1)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-health-monitor-task.ps1 -BunPath $bunPath
Get-ScheduledTaskInfo -TaskName Tokea-Health-Monitor
bun scripts/run-health-monitor.mjs --status
```
Verify a later automatic run advances timestamp. Do not overwrite existing tasks. Check that Tokea-Identity-Cleanup remains enabled.

## Live alerts and production gate
No email enabled by default. If owner explicitly approves a recipient and delivery test, use existing Gmail SMTP 465 credentials (TLS certificate verification) and a single approved sender/recipient; set MONITOR_EMAIL_TO and MONITOR_EMAIL_ENABLED=true locally, never commit credentials. The monitor refuses nonlocal DB and CI live mail; it is not a production deployment. Before production, provision a separately hosted uptime/heartbeat monitor and dedicated least-privilege read-only DB role; monitor from a different failure domain with TLS, secret management, alerts on lost heartbeat and delivery failure, escalation/on-call ownership and delivery acknowledgment. Decide approved retention for coarse health state and alert emails. Test outages, storage identity, restore, credentials, escalation and external monitoring with authorized infrastructure before enabling intake. No paid service or vendor selected.

## Authorized-intake preparation (2026-12-08)
The owner reports adviser approval of draft documents. This does not establish ODPC filing, final lawful processing or technical launch approval. Independent cleanup now runs regardless of intake flag (including invalid configuration), preserving the loopback DB guard. Monitor has an independently configured expectation `MONITOR_EXPECT_IDENTITY_INTAKE=disabled` (default) or `enabled` (only after authorized rollout), matching the actual environment and exact runtime mode. Enabled expectation requires an existing valid private store and valid independent key even with zero documents. Keep both flags disabled until readiness and legal gates are resolved. See `../../docs/privacy-readiness/IDENTITY_ACTIVATION.md`. No live environment changed.
