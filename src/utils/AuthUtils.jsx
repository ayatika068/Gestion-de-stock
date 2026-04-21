import { child, get, ref } from "firebase/database";
import { rdb } from "../services/FirebaseConfig.js";
import { JsonApiInstance } from "../services/JsonApiInstance.jsx";

export const getUserData= async(uid)=>{
  var userDataObejct = {
    userName: null,
    uid: null,
    email: null,
    tel: null,
    adress: null,
    role: null,
  }
      const dbRef = ref(rdb);
        await get(child(dbRef, `users/${uid}`)).then((snapshot) => {
          if (snapshot.exists()) {
            const userData = snapshot.val();

            userDataObejct = {
              userName: userData.userName,
                uid: userData.uid,
                email: userData.email,
                tel: userData.tel,
                adress: userData.adress,
                role: userData.role,
            }
          } else {
            console.log("No data available");
          }
        }).catch((error) => {
          console.error(error);
        });

        return userDataObejct;
    }


    export const getPremissionsData=async(uid)=>{
      const response = await JsonApiInstance.get(`/permissions?uid=${uid}`);
      return response?.data[0];
    }