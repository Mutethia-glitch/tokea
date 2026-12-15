import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { createServer, type Server } from "node:http";
import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { assertIsolatedTestDatabase } from "./test-db-safety.js";

const enabled = Boolean(process.env.DATABASE_URL);
const issuer = "urn:tokea:local-http-integration";
const audience = "tokea-api";
const hostId = randomUUID(), applicantId = randomUUID(), unverifiedId = randomUUID();
const declinedId=randomUUID(),staffId=randomUUID(),staffSession=randomUUID(),reviewerId=randomUUID(),reviewerSession=randomUUID(),expiredSession=randomUUID();
let jwksServer: Server | undefined;
let apiServer: Server | undefined;
let apiBase = "";
let hostToken = "", applicantToken = "", unverifiedToken = "";
let declinedToken="",staffToken="",reviewerToken="",expiredStaffToken="",genericStaffToken="",tempIdentityFolder="";
let sessionId = "", requestId = "";
let dbPool: (typeof import("./db.js"))["pool"] | undefined;

async function close(server?: Server) {
  if (!server) return;
  await new Promise<void>((resolve, reject) => server.close((e) => e ? reject(e) : resolve()));
}

type TestJson = Record<string, unknown> & {
  session?: { isHost?: boolean };
  chats?: Array<{ sessionId: string }>;
  messages?: Array<{ text: string }>;
  sharedLocation?: { name?: string } | null;
};

async function request(path: string, token?: string, method = "GET", body?: object) {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch(apiBase + path, {
    method, headers, ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = await response.json() as TestJson;
  return { status: response.status, json };
}

describe.skipIf(!enabled)("Signed-JWT authenticated HTTP lifecycle on loopback", () => {
  beforeAll(async () => {
    assertIsolatedTestDatabase();
    tempIdentityFolder=await mkdtemp(join(tmpdir(),"tokea-http-age-gate-"));
    // Configure ephemeral images/key before routes import private-photos.
    process.env.VERIFICATION_PHOTO_DIR=tempIdentityFolder;
    process.env.VERIFICATION_ENCRYPTION_KEY_BASE64=randomBytes(32).toString("base64");
    process.env.VERIFICATION_UPLOADS_ENABLED="false";
    // Ephemeral JWKS and API servers are TEST-ONLY, bound exclusively to loopback.
    // This does NOT provide a production login, SMS OTP or age-verification bypass.
    const { privateKey, publicKey } = await generateKeyPair("RS256", { modulusLength: 2048 });
    const key = { ...await exportJWK(publicKey), kid: "local-integration-only", alg: "RS256", use: "sig" };
    jwksServer = createServer((_req, res) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ keys: [key] }));
    });
    await new Promise<void>(resolve => jwksServer!.listen(0, "127.0.0.1", resolve));
    const jwksAddress = jwksServer.address();
    if (!jwksAddress || typeof jwksAddress === "string") throw Error("Unexpected JWKS server address.");
    process.env.JWT_JWKS_URL = `http://127.0.0.1:${jwksAddress.port}/jwks`;
    process.env.JWT_ISSUER = issuer;
    process.env.JWT_AUDIENCE = audience;
    const sign = (id: string,claims:Record<string,unknown>={}) => new SignJWT(claims).setProtectedHeader({ alg: "RS256", kid: key.kid })
      .setSubject(id).setIssuer(issuer).setAudience(audience)
      .setIssuedAt().setExpirationTime("5m").sign(privateKey);
    [hostToken,applicantToken,unverifiedToken,declinedToken]=await Promise.all(
      [hostId,applicantId,unverifiedId,declinedId].map(id=>sign(id)),
    );
    staffToken=await sign(staffId,{email:"ci-owner@tokea.example",email_verified:true,tokea_staff_session:staffSession});
    genericStaffToken=await sign(staffId,{email:"ci-owner@tokea.example",email_verified:true});
    reviewerToken=await sign(reviewerId,{email:"ci-reviewer@tokea.example",email_verified:true,tokea_staff_session:reviewerSession});
    expiredStaffToken=await sign(staffId,{email:"ci-owner@tokea.example",email_verified:true,tokea_staff_session:expiredSession});
    const { pool } = await import("./db.js");
    dbPool = pool;
    await pool.query(
      `INSERT INTO users(id,display_name,age_verified_at) VALUES
       ($1,'Test host',NOW()),($2,'Test applicant',NOW()),($3,'Unverified test account',NULL),
       ($4,'Declined synthetic account',NULL),($5,'Synthetic Google owner',NULL)`,
      [hostId,applicantId,unverifiedId,declinedId,staffId],
    );
    await pool.query("INSERT INTO admin_memberships(user_id,role) VALUES($1,'owner')",[staffId]);
    await pool.query("INSERT INTO staff_google_identities(email,user_id,google_subject) VALUES($1,$2,'ci-fake-oidc-subject')",["ci-owner@tokea.example",staffId]);
    await pool.query("INSERT INTO users(id,display_name) VALUES($1,'Synthetic reviewer')",[reviewerId]);
    await pool.query("INSERT INTO admin_memberships(user_id,role) VALUES($1,'reviewer')",[reviewerId]);
    await pool.query("INSERT INTO staff_google_identities(email,user_id,google_subject) VALUES('ci-reviewer@tokea.example',$1,'ci-fake-reviewer-subject')",[reviewerId]);
    await pool.query("INSERT INTO staff_sessions(id,user_id,google_subject) VALUES($1,$2,'ci-fake-oidc-subject'),($3,$4,'ci-fake-reviewer-subject')",[staffSession,staffId,reviewerSession,reviewerId]);
    await pool.query("INSERT INTO staff_sessions(id,user_id,google_subject,issued_at,expires_at) VALUES($1,$2,'ci-fake-oidc-subject',NOW()-INTERVAL '20 minutes',NOW()-INTERVAL '5 minutes')",[expiredSession,staffId]);
    // Import only after setting JWT configuration; test tokens are signed, not bypassed.
    const { route } = await import("./routes.js");
    apiServer = createServer((req,res) => { void route(req,res); });
    await new Promise<void>(resolve => apiServer!.listen(0, "127.0.0.1", resolve));
    const apiAddress = apiServer.address();
    if (!apiAddress || typeof apiAddress === "string") throw Error("Unexpected API server address.");
    apiBase = `http://127.0.0.1:${apiAddress.port}`;
  }, 30_000);

  afterAll(async () => {
    await close(apiServer);
    if (dbPool) await dbPool.end();
    await close(jwksServer);
    if(tempIdentityFolder)await rm(tempIdentityFolder,{recursive:true,force:true});
    delete process.env.VERIFICATION_PHOTO_DIR;
    delete process.env.VERIFICATION_ENCRYPTION_KEY_BASE64;
    delete process.env.VERIFICATION_UPLOADS_ENABLED;
    delete process.env.JWT_JWKS_URL;
    delete process.env.JWT_ISSUER;
    delete process.env.JWT_AUDIENCE;
  });

  it("serves loopback health and rejects missing, invalid and non-adult credentials", async () => {
    expect((await request("/healthz")).status).toBe(200);
    expect((await request("/v1/sessions")).status).toBe(401);
    const invalid = await request("/v1/sessions", "not-a-signed-jwt");
    expect(invalid.status).toBe(401);
    // Unverified adults can browse while the human review is pending.
    const unverified = await request("/v1/sessions", unverifiedToken);
    expect(unverified.status).toBe(200);
    const forbiddenHost = await request("/v1/sessions", unverifiedToken, "POST", {
      title: "Should not be created",category:"Tea",neighbourhood:"Westlands",
      guestCapacity:2,startsAt:new Date().toISOString(),
      endsAt:new Date(Date.now()+7_200_000).toISOString(),
    });
    expect(forbiddenHost.status).toBe(403);
    expect(forbiddenHost.json.error).toMatch(/Age verification required/i);
    expect((await request("/v1/requests",unverifiedToken)).status).toBe(403);
    const ageStatus=await request("/v1/verification/status",unverifiedToken);
    expect(ageStatus.json.status).toBe("not_submitted");
    expect(ageStatus.json.canUpload).toBe(false);
  });

  it("acknowledges only the signed-in member's unread inbox",async()=>{
    const other=await dbPool!.query<{id:string}>(
      "INSERT INTO notifications(recipient_user_id,kind,title,body,app_route) "+
      "VALUES($1,'verification_submitted','Another account','Unseen','/verification') RETURNING id",
      [hostId]);
    await dbPool!.query("INSERT INTO notifications(recipient_user_id,kind,title,body,app_route) "+
      "VALUES($1,'age_verification_required','Verify age','Open Profile','/profile')",[unverifiedId]);
    expect((await request("/v1/notifications/read-all",undefined,"PATCH")).status).toBe(401);
    const done=await request("/v1/notifications/read-all",unverifiedToken,"PATCH");
    expect(done.status).toBe(200);expect(done.json.updated).toBe(1);
    expect((await request("/v1/notifications/read-all",unverifiedToken,"PATCH")).json.updated).toBe(0);
    const mine=await request("/v1/notifications",unverifiedToken);
    expect((mine.json.notifications as {readAt:Date|null}[]).every(n=>n.readAt!==null)).toBe(true);
    const hosts=await request("/v1/notifications",hostToken);
    expect((hosts.json.notifications as {id:string;readAt:Date|null}[])
      .find(n=>n.id===other.rows[0]!.id)?.readAt).toBeNull();
  });

  it("provides friendly staff sign-in and denies non-admin access to review routes",async()=>{
    const htmlResponse=await fetch(apiBase+"/admin");
    expect(htmlResponse.status).toBe(200);
    const html=await htmlResponse.text();
    expect(html).toContain("Sign in with your work account");
    expect(html).toContain("Waiting for review");
    expect(html).not.toMatch(/paste a signed token/i);
    expect((await request("/v1/admin/me",applicantToken)).status).toBe(403);
    expect((await request("/v1/admin/verifications",applicantToken)).status).toBe(403);
    expect((await request("/v1/admin/invitations",applicantToken,"POST",
      {email:"someone@tokea.example"})).status).toBe(403);
  });

  it("creates and discovers a session with a genuinely verified signature", async () => {
    const created = await request("/v1/sessions", hostToken, "POST", {
      title: "Muratina conversation at a public venue",
      category: "Muratina",
      neighbourhood: "Kileleshwa",
      guestCapacity: 2,
      startsAt:new Date().toISOString(),
      endsAt: new Date(Date.now() + 7_200_000).toISOString(),
    });
    expect(created.status).toBe(201);
    sessionId = String(created.json.id);
    expect(sessionId).toMatch(/^[0-9a-f-]{36}$/);
    const discovered = await request("/v1/sessions?category=Muratina", applicantToken);
    expect(discovered.status).toBe(200);
    expect((discovered.json.sessions as {id:string}[]).some(s => s.id === sessionId)).toBe(true);
    const hostView = await request(`/v1/sessions/${sessionId}`, hostToken);
    expect(hostView.json.session?.isHost).toBe(true);
    const hostChats=await request("/v1/chats",hostToken);
    expect(hostChats.status).toBe(200);
    expect(hostChats.json.chats?.some((s:{sessionId:string})=>s.sessionId===sessionId)).toBe(true);
    expect((await request("/v1/chats",applicantToken)).json.chats?.some((s:{sessionId:string})=>s.sessionId===sessionId)).toBe(false);
    expect((await request("/v1/chats",unverifiedToken)).status).toBe(403);
    expect((await request(`/v1/sessions/${sessionId}/messages`,hostToken)).json.locationStatus).toBe("missing");
    const ownMessage=await request(`/v1/sessions/${sessionId}/messages`,hostToken,"POST",{text:"Host before approval"});
    expect(ownMessage.status).toBe(201);
    expect((await request(`/v1/sessions/${sessionId}/share-location`,hostToken,"POST",{venueName:"Synthetic public café"})).status).toBe(200);
    expect((await request(`/v1/sessions/${sessionId}/share-location`,hostToken,"POST",{})).status).toBe(200);
    const reopened=await request(`/v1/sessions/${sessionId}/messages`,hostToken);
    expect(reopened.json.messages?.map((m:{text:string})=>m.text)).toEqual(["Host before approval","Meeting location shared"]);
    expect(reopened.json.locationStatus).toBe("shared");
    expect(reopened.json.isHost).toBe(true);
    expect(reopened.json.sharedLocation?.name).toBe("Synthetic public café");
    const guestView = await request(`/v1/sessions/${sessionId}`, applicantToken);
    expect(guestView.json.session?.isHost).toBe(false);
    expect(guestView.json.session).not.toHaveProperty("latitude");
  });

  it("creates a request, restricts preapproval chat, and authorizes host decisions only", async () => {
    const joined = await request(`/v1/sessions/${sessionId}/requests`, applicantToken, "POST", {
      partySize: 1, intro: "I'd like to join.",
    });
    expect(joined.status).toBe(201);
    requestId = String(joined.json.requestId);
    const inbox = await request("/v1/notifications", hostToken);
    expect((inbox.json.notifications as {kind:string}[]).some(n=>n.kind==="request_received")).toBe(true);

    expect((await request(`/v1/sessions/${sessionId}/messages`,applicantToken)).status).toBe(403);
    expect((await request(`/v1/sessions/${sessionId}/requests/${requestId}/decision`,
      applicantToken,"POST",{decision:"accepted"})).status).toBe(403);
    expect((await request(`/v1/sessions/${sessionId}/requests/${requestId}/decision`,
      hostToken,"POST",{decision:"accepted"})).status).toBe(200);
    const acceptedChats=await request("/v1/chats",applicantToken);
    expect(acceptedChats.json.chats?.some((s:{sessionId:string})=>s.sessionId===sessionId)).toBe(true);
    const approvedHistory=await request(`/v1/sessions/${sessionId}/messages`,applicantToken);
    expect(approvedHistory.json.sharedLocation?.name).toBe("Synthetic public café");
    expect(approvedHistory.json.messages?.map((m:{text:string})=>m.text)).toContain("Host before approval");
    const applicantInbox = await request("/v1/notifications", applicantToken);
    expect((applicantInbox.json.notifications as {kind:string}[]).some(n=>n.kind==="request_accepted")).toBe(true);
    expect((await request(`/v1/sessions/${sessionId}/requests/${requestId}/decision`,
      hostToken,"POST",{decision:"accepted"})).json.alreadyProcessed).toBe(true);
  });

  it("allows approved chat only, with private text excluded from notifications", async () => {
    const sent = await request(`/v1/sessions/${sessionId}/messages`,applicantToken,"POST",{
      text:"Our private meetup message.",
    });
    expect(sent.status).toBe(201);
    const history = await request(`/v1/sessions/${sessionId}/messages`,hostToken);
    expect(history.status).toBe(200);
    expect((history.json.messages as {text:string}[]).some(m=>m.text==="Our private meetup message.")).toBe(true);
    expect((await request(`/v1/sessions/${sessionId}/messages`,unverifiedToken)).status).toBe(403);
    const inbox = await request("/v1/notifications", hostToken);
    expect((inbox.json.notifications as {kind:string}[]).some(n=>n.kind==="new_message")).toBe(true);
    expect(JSON.stringify(inbox.json)).not.toContain("Our private meetup message.");
  });

  it("only approved synthetic accounts unlock signed-JWT hosting and joining",async()=>{
    const meetup={
      title:"Synthetic tea meetup for approved adults",
      category:"Tea",neighbourhood:"Westlands",guestCapacity:2,
      startsAt:new Date().toISOString(),
      endsAt:new Date(Date.now()+4*3_600_000).toISOString(),
    };
    const joinPath="/v1/sessions/"+sessionId+"/requests";
    expect((await request("/v1/sessions",unverifiedToken,"POST",meetup)).status).toBe(403);
    expect((await request("/v1/sessions",declinedToken,"POST",meetup)).status).toBe(403);
    expect((await request(joinPath,unverifiedToken,"POST",{partySize:1})).status).toBe(403);
    expect((await request(joinPath,declinedToken,"POST",{partySize:1})).status).toBe(403);

    const uploadFixture=async(token:string,kind:"id"|"selfie")=>{
      const photo=await sharp({create:{
        width:kind==="id"?1100:900,height:kind==="id"?720:900,channels:3,
        background:{r:218,g:208,b:225},
      }}).jpeg({quality:90}).toBuffer();
      const response=await fetch(apiBase+"/v1/verification/photos/"+kind,{
        method:"POST",headers:{Authorization:"Bearer "+token,
          "content-type":"image/jpeg","x-tokea-privacy-consent":"true"},
        body:new Uint8Array(photo),
      });
      expect(response.status).toBe(201);
    };
    process.env.VERIFICATION_UPLOADS_ENABLED="true";
    try{
      for(const token of [unverifiedToken,declinedToken]){
        await uploadFixture(token,"id");
        await uploadFixture(token,"selfie");
        expect((await request("/v1/verification/submit",token,"POST",{consent:true})).status).toBe(200);
      }
      const queue=await request("/v1/admin/verifications",staffToken);
      expect(queue.status).toBe(200);
      const cases=queue.json.submissions as Array<{id:string;userId:string}>;
      const approved=cases.find(c=>c.userId===unverifiedId);
      const declined=cases.find(c=>c.userId===declinedId);
      expect(approved).toBeTruthy();expect(declined).toBeTruthy();
      const image=await fetch(apiBase+"/v1/admin/verifications/"+approved!.id+"/photos/id",{
        headers:{Authorization:"Bearer "+staffToken},
      });
      expect(image.status).toBe(200);
      const jpg=new Uint8Array(await image.arrayBuffer());
      expect(jpg[0]).toBe(0xff);expect(jpg[1]).toBe(0xd8);
      // No new intake; privileged staff can still finish pending reviews.
      process.env.VERIFICATION_UPLOADS_ENABLED="false";
      expect((await request("/v1/verification/status",declinedToken)).json.canUpload).toBe(false);
      const image2=await fetch(apiBase+"/v1/admin/verifications/"+declined!.id+"/photos/selfie",{
        headers:{Authorization:"Bearer "+staffToken},
      });
      expect(image2.status).toBe(200);
      expect((await request("/v1/admin/verifications",unverifiedToken)).status).toBe(403);
      expect((await request("/v1/admin/verifications/"+approved!.id+"/decision",
        staffToken,"POST",{decision:"verified"})).status).toBe(200);
      expect((await request("/v1/admin/verifications/"+declined!.id+"/decision",
        staffToken,"POST",{decision:"declined",reason:"Synthetic fixture does not match."})).status).toBe(200);
      const inaccessible=await fetch(apiBase+"/v1/admin/verifications/"+approved!.id+"/photos/id",{
        headers:{Authorization:"Bearer "+staffToken},
      });
      expect(inaccessible.status).toBe(404);
    }finally{
      process.env.VERIFICATION_UPLOADS_ENABLED="false";
    }
    // The same previously valid signed token is rechecked against live account age.
    expect((await request("/v1/verification/status",unverifiedToken)).json.verified).toBe(true);
    const status=await request("/v1/verification/status",declinedToken);
    expect(status.json.verified).toBe(false);
    expect(status.json.status).toBe("declined");
    expect((await request("/v1/sessions",unverifiedToken,"POST",{...meetup,startsAt:new Date().toISOString(),endsAt:new Date(Date.now()+2*3_600_000).toISOString()})).status).toBe(201);
    expect((await request(joinPath,unverifiedToken,"POST",
      {partySize:1,intro:"Synthetic approved participant"})).status).toBe(201);
    expect((await request("/v1/sessions",declinedToken,"POST",meetup)).status).toBe(403);
    expect((await request(joinPath,declinedToken,"POST",{partySize:1})).status).toBe(403);

    const audit=await request("/v1/admin/review-audit?limit=30",staffToken);
    expect(audit.status).toBe(200);
    const events=audit.json.events as Array<{action:string}>;
    expect(events.map(e=>e.action)).toEqual(expect.arrayContaining(
      ["id_view","selfie_view","approved","declined"]));
    expect(JSON.stringify(audit.json)).not.toContain("Synthetic fixture does not match");
    expect((await request("/v1/admin/review-audit",declinedToken)).status).toBe(403);
    expect((await readdir(tempIdentityFolder)).filter(x=>x.endsWith(".enc"))).toHaveLength(0);
  });
  it("requires live staff sessions, revokes reviewers and invalidates signed-out tokens",async()=>{
    expect((await request("/v1/admin/me",genericStaffToken)).status).toBe(403);
    expect((await request("/v1/admin/me",expiredStaffToken)).status).toBe(401);
    expect((await request("/v1/admin/me",reviewerToken)).json.role).toBe("reviewer");
    expect((await request("/v1/admin/review-audit",reviewerToken)).status).toBe(403);
    expect((await request("/v1/admin/reviewers/revoke",reviewerToken,"POST",{userId:staffId})).status).toBe(403);
    expect((await request("/v1/admin/reviewers/revoke",staffToken,"POST",{userId:staffId})).status).toBe(403);
    expect((await request("/v1/admin/reviewers/revoke",staffToken,"POST",{userId:reviewerId})).json.revoked).toBe(true);
    expect((await request("/v1/admin/me",reviewerToken)).status).toBe(401);
    expect((await request("/v1/admin/verifications",reviewerToken)).status).toBe(401);
    expect((await request("/v1/admin/auth/sign-out",staffToken,"POST")).json.signedOut).toBe(true);
    expect((await request("/v1/admin/me",staffToken)).status).toBe(401);
    const events=await dbPool!.query("SELECT action FROM staff_security_events WHERE actor_user_id=$1",[staffId]);
    expect(events.rows.map(x=>x.action)).toEqual(expect.arrayContaining(["reviewer_revoked","sign_out"]));
  });

});
