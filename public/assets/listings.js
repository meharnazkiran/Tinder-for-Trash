import { auth, db } from "./firebase.js";
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const container = document.getElementById("swipeContainer");
const acceptBtn = document.getElementById("acceptBtn");
const rejectBtn = document.getElementById("rejectBtn");

let items = [];
let currentIndex = 0;

/* ================================
   1. AUTH CHECK
================================ */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  await loadAvailableItems();
});

/* ================================
   2. LOAD ITEMS FROM FIRESTORE
================================ */
async function loadAvailableItems() {
  try {
    const now = Date.now();

    // IMPORTANT: make sure seller uses SAME collection name
    const q = query(
      collection(db, "items"),
      where("status", "==", "available")
    );

    const snap = await getDocs(q);
    console.log("Items fetched from DB:", snap.size);

    items = [];
    currentIndex = 0;

    snap.forEach((docSnap) => {
      const data = docSnap.data();

      // 🔥 FIX: Firestore Timestamp handling
      if (data.endTime && data.endTime.toMillis) {
        if (data.endTime.toMillis() > now) {
          items.push({ id: docSnap.id, ...data });
        }
      } else {
        // If endTime missing, still allow swipe (hack safety)
        items.push({ id: docSnap.id, ...data });
      }
    });

    console.log("Items usable for swipe:", items.length);
    renderCard();

  } catch (err) {
    console.error("Error loading items:", err);
    container.innerHTML =
      "<div class='swipe-card'><p>Error loading items</p></div>";
  }
}

/* ================================
   3. RENDER CURRENT CARD
================================ */
function renderCard() {
  if (currentIndex >= items.length) {
    container.innerHTML = `
      <div class="swipe-card">
        <h3>No more items to swipe!</h3>
        <p>Check back later for fresh e-waste.</p>
      </div>
    `;
    return;
  }

  const item = items[currentIndex];

  container.innerHTML = `
    <div class="swipe-card" id="activeCard">
      <img src="${item.imageUrl || "https://via.placeholder.com/300"}" />
      <div class="card-info">
        <h3>${item.title}</h3>
        <p><b>Base Price:</b> ₹${item.minPrice}</p>
        <p><b>Est. CO₂ Offset:</b> ${item.co2Offset || 0} kg</p>
      </div>
    </div>
  `;
}

/* ================================
   4. SWIPE HANDLER
================================ */
async function swipe(direction) {
  if (currentIndex >= items.length) return;

  const card = document.getElementById("activeCard");
  if (!card) return;

  const currentItem = items[currentIndex];

  if (direction === "right") {
    card.style.transform = "translateX(220px) rotate(18deg)";
    card.style.opacity = "0";

    try {
      await addDoc(collection(db, "bids"), {
        itemId: currentItem.id,
        title: currentItem.title,
        bidderId: auth.currentUser.uid,
        bidderEmail: auth.currentUser.email,
        amount: Number(currentItem.minPrice),
        status: "active",
        createdAt: serverTimestamp()
      });
      console.log("Bid created for:", currentItem.title);
    } catch (err) {
      console.error("Bid error:", err);
    }
  } else {
    card.style.transform = "translateX(-220px) rotate(-18deg)";
    card.style.opacity = "0";
  }

  setTimeout(() => {
    currentIndex++;
    renderCard();
  }, 400);
}

/* ================================
   5. BUTTON EVENTS
================================ */
acceptBtn.addEventListener("click", () => swipe("right"));
rejectBtn.addEventListener("click", () => swipe("left"));

/* ================================
   6. EXPOSE FOR HTML SAFETY
================================ */
window.swipe = swipe;
