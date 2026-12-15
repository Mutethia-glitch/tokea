/** A confirmed upload is never an unsent draft, even if the server later reports no photo. */
export function avatarSyncAction(uri:string|null,confirmedUri:string|null):"none"|"reconcile"|"upload"{
  if(!uri)return "none";
  return confirmedUri===uri?"reconcile":"upload";
}

/** Drafts can show locally; confirmed photos follow server presence and prefer server bytes. */
export function avatarDisplayOrder(local:string|null,remote:string|null,confirmed:boolean,hasPhoto:boolean):(string|null)[]{
  if(!local)return [remote];
  if(!confirmed)return [local,remote];
  return hasPhoto?[remote,local]:[remote];
}
