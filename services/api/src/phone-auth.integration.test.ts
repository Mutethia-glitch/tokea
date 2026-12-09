import {createHmac,generateKeyPairSync,randomBytes,randomUUID} from "node:crypto";
import {mkdtemp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {afterAll,beforeAll,describe,expect,it,vi} from "vitest";
import {kenyaPhoneSchema,hashOtp,verifyPhoneCode,refreshPhoneSession,revokePhoneSession,requestPhoneCode} from "./phone-auth.js";
import {verifyLocalAccessToken} from "./local-identity.js";
import {pool} from "./db.js";

const enabled=Boolean(process.env.DATABASE_URL);
let temporary="",pepper="",userId="";
const phone="+2547"+String(Math.floor(Math.random()*1e8)).padStart(8,"0");
describe.skipIf(!enabled)("Africa's Talking OTP security and signed app sessions",()=>{
  beforeAll(async()=>{
    temporary=await mkdtemp(join(tmpdir(),"tokea-phone-"));
    const {privateKey}=generateKeyPairSync("rsa",{modulusLength:2048});
    const path=join(temporary,"key.pem");
    await writeFile(path,privateKey.export({format:"pem",type:"pkcs8"}));
    pepper=randomBytes(32).toString("hex");
    process.env.OTP_HMAC_SECRET=pepper;
    process.env.AUTH_PRIVATE_KEY_FILE=path;
    process.env.OTP_AUTH_ENABLED="true";
  });
  afterAll(async()=>{
    delete process.env.OTP_HMAC_SECRET;
    delete process.env.AUTH_PRIVATE_KEY_FILE;
    delete process.env.OTP_AUTH_ENABLED;
    await pool.end();
    if(temporary)await rm(temporary,{recursive:true,force:true});
  });
  it("accepts Kenya mobile formats but rejects non-Kenyan numbers",()=>{
    expect(kenyaPhoneSchema.parse("+254712345678")).toBe("+254712345678");
    expect(kenyaPhoneSchema.parse("+254112345678")).toBe("+254112345678");
    expect(kenyaPhoneSchema.safeParse("+447000000000").success).toBe(false);
    expect(kenyaPhoneSchema.safeParse("0712345678").success).toBe(false);
  });
  it("cannot send OTP without a configured real SMS provider",async()=>{
    const old=process.env.AT_API_KEY;
    delete process.env.AT_API_KEY;
    await expect(requestPhoneCode(phone)).rejects.toMatchObject({status:503});
    if(old)process.env.AT_API_KEY=old;
  });
  it("serializes concurrent first requests and preserves cooldown after consuming a code",async()=>{
    const number="+2541"+String(Math.floor(Math.random()*1e8)).padStart(8,"0");
    vi.stubEnv("AT_USERNAME","sandbox");vi.stubEnv("AT_API_KEY","synthetic-only");vi.stubEnv("AT_MODE","sandbox");
    const send=vi.fn(async()=>new Response(JSON.stringify({SMSMessageData:{Recipients:[{statusCode:101}]}})));
    vi.stubGlobal("fetch",send);
    try{
      const results=await Promise.allSettled([requestPhoneCode(number,"synthetic-origin-a"),requestPhoneCode(number,"synthetic-origin-b")]);
      expect(results.filter(r=>r.status==="fulfilled")).toHaveLength(1);
      expect(send).toHaveBeenCalledTimes(1);
      const code="135791";await pool.query("UPDATE phone_login_codes SET code_hmac=$2 WHERE phone_e164=$1",[number,hashOtp(number,code)]);
      await verifyPhoneCode(number,code);
      await expect(requestPhoneCode(number,"synthetic-origin-c")).rejects.toMatchObject({status:429});
      expect(send).toHaveBeenCalledTimes(1);
    }finally{vi.unstubAllGlobals();vi.unstubAllEnvs();}
  });
  it("hashes OTP, checks wrong codes, and issues a real signed adult-unverified access token",async()=>{
    const code="384791";
    const hashed=hashOtp(phone,code);
    expect(hashed).not.toContain(code);
    await pool.query(`INSERT INTO phone_login_codes(phone_e164,code_hmac,expires_at)
      VALUES($1,$2,NOW()+INTERVAL '5 minutes')`,[phone,hashed]);
    await expect(verifyPhoneCode(phone,"000000")).rejects.toMatchObject({status:401});
    const attempts=await pool.query<{attempts:number}>(
      "SELECT attempts FROM phone_login_codes WHERE phone_e164=$1",[phone]);
    expect(attempts.rows[0]!.attempts).toBe(1);
    const session=await verifyPhoneCode(phone,code);
    userId=session.userId;
    expect(session.ageVerified).toBe(false);
    // A genuine successful OTP must add a durable unread in-app guidance notice.
    const firstReminder=await pool.query<{kind:string;title:string;body:string;app_route:string;read_at:Date|null}>(
      "SELECT kind,title,body,app_route,read_at FROM notifications WHERE recipient_user_id=$1 AND kind='age_verification_required'",[userId]);
    expect(firstReminder.rows).toHaveLength(1);
    expect(firstReminder.rows[0]?.app_route).toBe("/profile");
    expect(firstReminder.rows[0]?.read_at).toBeNull();
    expect(firstReminder.rows[0]?.body).toContain("Verify my age");
    expect(session.accessToken.split(".")).toHaveLength(3);
    const payload=await verifyLocalAccessToken(session.accessToken);
    expect(payload.sub).toBe(userId);
    expect((await pool.query("SELECT code_hmac,attempts FROM phone_login_codes WHERE phone_e164=$1",[phone])).rows[0]).toEqual({code_hmac:"",attempts:5});
    await expect(verifyPhoneCode(phone,code)).rejects.toMatchObject({status:401});
    // Another OTP on the same unverified account must not flood the inbox.
    const repeatCode="172904";
    await pool.query(`INSERT INTO phone_login_codes(phone_e164,code_hmac,expires_at)
      VALUES($1,$2,NOW()+INTERVAL '5 minutes') ON CONFLICT(phone_e164) DO UPDATE SET code_hmac=EXCLUDED.code_hmac,expires_at=EXCLUDED.expires_at,attempts=0`,[phone,hashOtp(phone,repeatCode)]);
    const repeatSession=await verifyPhoneCode(phone,repeatCode);
    expect(repeatSession.ageVerified).toBe(false);
    const reminderCount=await pool.query<{total:number}>(
      "SELECT COUNT(*)::int AS total FROM notifications WHERE recipient_user_id=$1 AND kind='age_verification_required'",[userId]);
    expect(reminderCount.rows[0]?.total).toBe(1);
    // Once the account is approved, later OTPs must not create new age reminders.
    await pool.query("UPDATE users SET age_verified_at=NOW() WHERE id=$1",[userId]);
    const verifiedCode="604182";
    await pool.query(`INSERT INTO phone_login_codes(phone_e164,code_hmac,expires_at)
      VALUES($1,$2,NOW()+INTERVAL '5 minutes') ON CONFLICT(phone_e164) DO UPDATE SET code_hmac=EXCLUDED.code_hmac,expires_at=EXCLUDED.expires_at,attempts=0`,[phone,hashOtp(phone,verifiedCode)]);
    expect((await verifyPhoneCode(phone,verifiedCode)).ageVerified).toBe(true);
    expect((await pool.query<{total:number}>(
      "SELECT COUNT(*)::int AS total FROM notifications WHERE recipient_user_id=$1 AND kind='age_verification_required'",[userId])).rows[0]?.total).toBe(1);
    const refreshed=await refreshPhoneSession(session.refreshToken);
    expect((await verifyLocalAccessToken(refreshed.accessToken)).sub).toBe(userId);
    await expect(refreshPhoneSession(session.refreshToken)).rejects.toMatchObject({status:401});
    expect((await revokePhoneSession(refreshed.refreshToken)).signedOut).toBe(true);
    await expect(refreshPhoneSession(refreshed.refreshToken)).rejects.toMatchObject({status:401});
  });
});
