import {randomUUID} from "node:crypto";
import {afterAll,expect,it,vi} from "vitest";
import {pool} from "./db.js";
import {registerDevice} from "./devices.js";
import {processPushBatch} from "./worker.js";
afterAll(async()=>{await pool.end();});
it("does not deliver a queued notice after its device changes accounts",async()=>{
  const a=randomUUID(),b=randomUUID(),notice=randomUUID(),job=randomUUID();
  await pool.query("INSERT INTO users(id,display_name) VALUES($1,'Synthetic A'),($2,'Synthetic B')",[a,b]);
  const token="ExpoPushToken["+randomUUID()+"]";
  const d=await registerDevice(a,token,"android");
  try{
    await pool.query("INSERT INTO notifications(id,recipient_user_id,kind,title,body,app_route) VALUES($1,$2,'new_message','Synthetic','Synthetic','/requests')",[notice,a]);
    await pool.query("INSERT INTO push_deliveries(id,notification_id,device_id,run_after) VALUES($1,$2,$3,'1900-01-01')",[job,notice,d.deviceId]);
    await registerDevice(b,token,"android");
    vi.stubEnv("EXPO_ACCESS_TOKEN","synthetic-only");
    const fetcher=vi.fn();vi.stubGlobal("fetch",fetcher);
    expect(await processPushBatch(1)).toBe(1);
    expect(fetcher).not.toHaveBeenCalled();
    expect((await pool.query("SELECT status FROM push_deliveries WHERE id=$1",[job])).rows[0]?.status).toBe("failed");
  }finally{vi.unstubAllGlobals();vi.unstubAllEnvs();await pool.query("DELETE FROM users WHERE id IN ($1,$2)",[a,b]);}
});
