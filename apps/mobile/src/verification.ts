import { File } from "expo-file-system";
import { api,authenticatedFetch } from "./api";

export type VerificationStatus={
  verified:boolean;
  status:"not_submitted"|"draft"|"pending"|"verified"|"declined"|"expired";
  submittedAt:string|null;expiresAt:string|null;
  reason:string|null;canUpload:boolean;reviewTarget:string;
};
export function getVerificationStatus(){return api<VerificationStatus>("/v1/verification/status");}
/** The file stays on this device until upload completes. Do not store it in AsyncStorage. */
export async function uploadIdentityPhoto(uri:string,kind:"id"|"selfie",mimeType:string){
  const photo=new File(uri);
  if(photo.size>5*1024*1024)throw Error("Photo must be no more than 5 MB.");
  const payload=await photo.arrayBuffer();
  return (await authenticatedFetch(`/v1/verification/photos/${kind}`,"POST",payload,{"Content-Type":["image/jpeg","image/png","image/webp"].includes(mimeType)?mimeType:"image/jpeg","X-Tokea-Privacy-Consent":"true"})).json();
}
export async function submitAgeReview(consent:boolean){
  if(!consent)throw Error("Please read the privacy notice and consent to the temporary ID and selfie review.");
  return api<{status:"pending";message:string}>("/v1/verification/submit","POST",{consent:true});
}
