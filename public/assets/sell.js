import { auth, db } from "./firebase.js";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  onSnapshot,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/* ================================
   DOM ELEMENTS
================================ */
const nextBtn = document.getElementById("nextBtn");
const sellBtn = document.getElementById("sellBtn");
const fileInput = document.getElementById("fileInput");
const imagePreview = document.getElementById("imagePreview");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");

const myListingsDiv = document.getElementById("myListings");

/* ================================
   IMAGE HANDLING
================================ */
let finalImageUrl = "";

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    finalImageUrl = reader.result; // base64 image
    imagePreview.src = finalImageUrl;
    imagePreview.style.display = "block";
  };
  reader.readAsDataURL(file);
});

/* ================================
   STEP 1 → STEP 2 (THIS WAS MISSING)
================================ */
nextBtn.onclick = () => {
  if (!finalImageUrl) {
    alert("Please upload an image first");
    return;
  }
  step1.classList.add("hidden");
  step2.classList.remove("hidden");
};

/* ================================
   SAVE ITEM WITH TIME ALLOCATION
================================ */
sellBtn.onclick = async () => {
  const title = document.getElementById("title").value;
  const price = document.getElementById("price").value;
  const durationHours = Number(document.getElementById("duration").value);

  if (!title || !price || !durationHours) {
    alert("Please fill all fields");
    return;
  }

  const endTime = new Date();
  endTime.setHours(endTime.getHours() + durationHours);

  try {
    await addDoc(collection(db, "items"), {
      title,
      minPrice: Number(price),
      imageUrl: finalImageUrl,
      sellerId: auth.currentUser.uid,
      endTime: endTime.getTime(),
      status: "available",
      createdAt: new Date()
    });

    alert("Item listed successfully!");
    window.location.reload();
  } catch (e) {
    alert(e.message);
  }
};

/* ================================
   LOAD MY ACTIVE LISTINGS
================================ */
auth.onAuthStateChanged((user) => {
  if (!user) return;

  const q = query(
    collection(db, "items"),
    where("sellerId", "==", user.uid)
  );

  onSnapshot(q, (snapshot) => {
    myListingsDiv.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const item = docSnap.data();
      const itemId = docSnap.id;

      const card = document.createElement("div");
      card.className = "listing-card";
      card.innerHTML = `
        <img src="${item.imageUrl}">
        <div class="bid-info">
          <strong>${item.title}</strong>
          <div class="timer" id="timer-${itemId}">Calculating...</div>

          <div style="font-size: 0.85rem; margin-top: 5px;">
            <span>Initial Price: ₹${item.minPrice}</span> |
            <span>Highest Bid:
              <span class="highest-bid-badge" id="highest-${itemId}">
                ₹${item.minPrice}
              </span>
            </span>
          </div>
        </div>
      `;
      myListingsDiv.appendChild(card);

      // 🔹 Highest bid listener
      const bidQuery = query(
        collection(db, "bids"),
        where("itemId", "==", itemId),
        orderBy("amount", "desc"),
        limit(1)
      );

      onSnapshot(bidQuery, (bidSnap) => {
        const badge = document.getElementById(`highest-${itemId}`);
        if (!badge) return;

        if (!bidSnap.empty) {
          const topBid = bidSnap.docs[0].data().amount;
          badge.innerText = `₹${topBid}`;
          badge.style.background = "#c8e6c9";
          badge.style.color = "#2e7d32";
        } else {
          badge.innerText = `₹${item.minPrice}`;
        }
      });
    });
  });
});
