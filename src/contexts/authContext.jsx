import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { createContext, use, useEffect, useState } from 'react';
import { getPremissionsData, getUserData } from '../utils/AuthUtils';
import { rdb } from '../services/FirebaseConfig';
import { get, ref, set } from 'firebase/database';


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const auth = getAuth();

  const [user, setUser] = useState({
    userName: null,
    uid: null,
    email: null,
    tel: null,
    adress: null,
    role: null,
  });
  const [permissions, setPermissions] = useState({});
  const [isOpen,setIsOpen] = useState(false);
  const [convId,setConvId] = useState(null);
  

  async function getOrCreateConversation(userId) {
    if (isOpen) {
      return
    }

  const generatedConvId = `chat_${userId}_admin`;

  console.log(generatedConvId)

  const snapshot = await get(ref(rdb, `conversations/${generatedConvId}`));

  if (snapshot.exists()) {
    console.log("Conversation exists ✅");
    return generatedConvId;
  } else {
    console.log("Creating new conversation 🚀");

    await set(ref(rdb, `conversations/${generatedConvId}`), {
      participants: {
        [userId]: true,
        admin: true
      },
      createdAt: Date.now()
    });

    // link to user
    //await set(ref(rdb, `userConversations/${userId}/${convId}`), true);
    return generatedConvId;
  }
}

 const openMessageBox=async(agent)=>{
    setConvId(await getOrCreateConversation(agent.uid));
    setIsOpen(true)
  }

  useEffect(()=>{
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      const uid = firebaseUser.uid;

      await getUserData(uid).then(async(userResult)=>{

        setUser(userResult);  

        if (userResult.role === "Admin") {
        setPermissions({
              canCreateProducts: true,
              canReadProducts: true,
              canUpdateProducts: true,
              canDeleteProducts: true,
              canCreateCategories: true,
              canReadCategories: true,
              canUpdateCategories: true,
              canDeleteCategories: true,
              canCreateInvoices: true,
              canReadInvoices: true,
              canUpdateInvoices: true,
              canDeleteInvoices: true,
              canCreateClients: true,
              canReadClients: true,
              canUpdateClients: true,
              canDeleteClients: true,
              
        });
      }else{
        const permissionsData = await getPremissionsData(uid);
        setPermissions(permissionsData?.permissions);
      }

      });
          
    } else {
      setUser({
        userName: null,
        uid: null,
        email: null,
        tel: null,
        adress: null,
        role: null,
      });
      console.log("User is signed out");
    }
  });

  return () => unsubscribe();

  },[auth]);

  return (
    <AuthContext.Provider value={{ user, setUser, permissions,openMessageBox,isOpen,setIsOpen,getOrCreateConversation,convId,setConvId }}>
      {children}
    </AuthContext.Provider>
  );
};