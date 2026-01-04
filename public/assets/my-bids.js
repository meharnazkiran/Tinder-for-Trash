import { auth, db } from "./firebase.js";
import { collection, query, where, getDocs, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

auth.onAuthStateChanged(async (user) => {
    if (!user) return;
    const q = query(collection(db, "bids"), where("bidderId", "==", user.uid));
    const snap = await getDocs(q);
    const list = document.getElementById("list");
    list.innerHTML = "";
    snap.forEach(d => {
        const bid = d.data();
        list.innerHTML += `<div style="background:white; padding:10px; margin:5px; border-radius:10px;">
            <b>${bid.title}</b> | Bid: ₹<input id="in-${d.id}" value="${bid.amount}">
            <button onclick="updateBid('${d.id}')">Update</button>
        </div>`;
    });
});

window.updateBid = async (id) => {
    const val = document.getElementById(`in-${id}`).value;
    await updateDoc(doc(db, "bids", id), { amount: Number(val) });
    alert("Updated!");
};