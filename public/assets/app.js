import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const emailBox = document.getElementById("email");
const passBox = document.getElementById("password");
const roleBox = document.getElementById("role");
const msg = document.getElementById("msg");

document.getElementById("signupBtn").onclick = async () => {
    try {
        const res = await createUserWithEmailAndPassword(auth, emailBox.value, passBox.value);
        // Save the role to Firestore immediately after creating the account
        await setDoc(doc(db, "users", res.user.uid), { 
            email: emailBox.value,
            role: roleBox.value // This captures "user" or "authorized_recycler"
        });
        
        alert("Account Created! You can now Login.");
    } catch (e) { 
        msg.innerText = e.message; 
    }
};

document.getElementById("loginBtn").onclick = async () => {
    try {
        const res = await signInWithEmailAndPassword(auth, emailBox.value, passBox.value);
    
        const userDoc = await getDoc(doc(db, "users", res.user.uid));
        
        if (userDoc.exists()) {
            const role = userDoc.data().role;
            console.log("User role found:", role);

            if (role === "user") {
                window.location.href = "./sell.html"; 
            } else if (role === "authorized_recycler") {
                window.location.href = "./listings.html"; 
            }
        } else {
            msg.innerText = "Error: User role not found in database.";
        }
    } catch (e) { 
        msg.innerText = e.message; 
    }
};