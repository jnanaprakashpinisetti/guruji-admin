import { createData } from "../../firebase/firebaseDatabase";
export async function createNotification({userId,title,message,type="info",link=null}) {
  return createData(`Notifications/${userId}`,{title,message,type,link,read:false,createdAt:Date.now()});
}
