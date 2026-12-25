import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from './config';

const ORDERS = 'orders';

// Захиалгыг нэвтэрсэн хэрэглэгчийн userId-тай хамт Firestore-ийн "orders" цуглуулгад хадгална.
// Баримтын id = захиалгын дугаар, тиймээс давхар хадгалагдахгүй.
export const saveOrderToCloud = async (order, user) => {
  const payload = {
    ...order,
    userId: user.uid,
    userEmail: user.email,
    savedAt: serverTimestamp(),
  };
  await setDoc(doc(db, ORDERS, order.id), payload);
};

// Зөвхөн тухайн хэрэглэгчийн захиалгуудыг уншина.
// orderBy-г серверт хийвэл composite index хэрэгтэй болдог тул эрэмбийг энд хийнэ.
export const fetchUserOrders = async (uid) => {
  const snapshot = await getDocs(query(collection(db, ORDERS), where('userId', '==', uid)));
  return snapshot.docs
    .map((item) => {
      // savedAt (Firestore Timestamp) нь JSON болж хадгалагдахгүй тул хасна
      const { savedAt, ...order } = item.data();
      return { ...order, id: item.id };
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};
