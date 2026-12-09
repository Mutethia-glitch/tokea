import { pool } from "./db.js";

type Claim={id:string;notification_id:string;device_id:string;attempts:number};
type Delivery={token:string;enabled:boolean;title:string;body:string;kind:string;app_route:string};
type ExpoTicket={status?:"ok"|"error";id?:string;details?:{error?:string}};

/** Hold the individual queue/device locks until provider response. This prevents
 * another worker reclaiming a slow batch or a token rebind while sending.
 * Network failure after provider acceptance can still cause at-least-once delivery.
 */
export async function processPushBatch(max=20):Promise<number>{
  if(!process.env.EXPO_ACCESS_TOKEN)throw Error("EXPO_ACCESS_TOKEN is required for push worker.");
  let count=0;
  for(let i=0;i<Math.min(20,Math.max(0,max));i++){
    const db=await pool.connect();
    try{
      await db.query("BEGIN");
      const job=(await db.query<Claim>(`SELECT id,notification_id,device_id,attempts FROM push_deliveries
        WHERE (status='pending' OR (status='processing' AND locked_until<NOW()))
          AND run_after<=NOW() ORDER BY run_after,id LIMIT 1 FOR UPDATE SKIP LOCKED`)).rows[0];
      if(!job){await db.query("COMMIT");break;}
      count++;
      if(job.attempts>=5){
        await db.query("UPDATE push_deliveries SET status='failed',locked_until=NULL,last_error='Retry limit reached',updated_at=NOW() WHERE id=$1",[job.id]);
        await db.query("COMMIT");continue;
      }
      // Device IDs survive account rebinding. Never send a previous account's
      // queued notice to the current owner of that device.
      const item=(await db.query<Delivery>(`SELECT p.expo_push_token AS token,p.enabled,n.title,n.body,n.kind,n.app_route
        FROM push_devices p JOIN notifications n ON n.id=$1 AND n.recipient_user_id=p.user_id
        JOIN users u ON u.id=p.user_id AND u.is_active WHERE p.id=$2 FOR UPDATE OF p`,[job.notification_id,job.device_id])).rows[0];
      if(!item?.enabled){
        await db.query("UPDATE push_deliveries SET status='failed',locked_until=NULL,last_error='Device unavailable or changed account',updated_at=NOW() WHERE id=$1",[job.id]);
        await db.query("COMMIT");continue;
      }
      const attempts=job.attempts+1;
      let ticket:ExpoTicket|undefined,reason="Push provider request failed";
      try{
        const response=await fetch("https://exp.host/--/api/v2/push/send",{
          method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+process.env.EXPO_ACCESS_TOKEN},
          body:JSON.stringify({to:item.token,title:item.title,body:item.body,sound:"default",channelId:"tokea_updates",data:{route:item.app_route,kind:item.kind},priority:"high"}),
          signal:AbortSignal.timeout(15_000),
        });
        if(response.ok){
          const raw=await response.json() as {data?:ExpoTicket|ExpoTicket[]};
          ticket=Array.isArray(raw.data)?raw.data[0]:raw.data;
          reason="Push provider rejected notification";
        }else reason="Push provider HTTP "+response.status;
      }catch{/* Never log provider payloads or tokens. */}
      if(ticket?.status==="ok"&&ticket.id){
        await db.query("UPDATE push_deliveries SET status='sent',attempts=$2,ticket_id=$3,locked_until=NULL,last_error=NULL,updated_at=NOW() WHERE id=$1",[job.id,attempts,ticket.id]);
      }else if(ticket?.details?.error==="DeviceNotRegistered"){
        await db.query("UPDATE push_devices SET enabled=false,updated_at=NOW() WHERE id=$1",[job.device_id]);
        await db.query("UPDATE push_deliveries SET status='failed',attempts=$2,locked_until=NULL,last_error='DeviceNotRegistered',updated_at=NOW() WHERE id=$1",[job.id,attempts]);
      }else{
        await db.query(`UPDATE push_deliveries SET status=$2,attempts=$3,last_error=$4,locked_until=NULL,
          run_after=NOW()+($5*INTERVAL '1 minute'),updated_at=NOW() WHERE id=$1`,
          [job.id,attempts>=5?"failed":"pending",attempts,reason,Math.min(2**attempts,60)]);
      }
      await db.query("COMMIT");
    }catch(e){await db.query("ROLLBACK").catch(()=>{});throw e;}finally{db.release();}
  }
  return count;
}
