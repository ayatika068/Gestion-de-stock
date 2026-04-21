import { rdb } from '../services/FirebaseConfig';
import { ref, push, onValue, update, remove, set } from "firebase/database";

const clientsRef = ref(rdb, 'clients');

export const getClientsRealtime = (callback) => {
  return onValue(
    clientsRef,
    (snapshot) => {
      const data = snapshot.val();
      const clients = data
        ? Object.keys(data).map((key) => ({
            id_client: key,
            ...data[key],
          }))
        : [];

      callback(clients, null);
    },
    (error) => {
      callback(null, error);
    }
  );
};

export const addClient = async (clientData) => {
  const newClientRef = push(clientsRef);

  await set(newClientRef, {
    ...clientData,
    createdAt: new Date().toISOString(),
  });

  return newClientRef.key;
};

export const updateClient = async (id, data) => {
  const clientRef = ref(rdb, `clients/${id}`);
  await update(clientRef, data);
};

export const deleteClient = async (id) => {
  const clientRef = ref(rdb, `clients/${id}`);
  await remove(clientRef);
};