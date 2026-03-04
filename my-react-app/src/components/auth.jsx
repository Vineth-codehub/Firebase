import { authFetch } from "../utils/api";
import { useEffect, useState } from "react";
import { auth, googleProvider } from "../Config/firebase-config";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const API_BASE_URL = "http://127.0.0.1:8000";

export const Auth = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  const signUp = async () => {
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      console.log("Signed up:", userCred.user.email);
    } catch (err) {
      console.error(err.code, err.message);
      alert(err.code);
    }
  };

  const signInWithGoogle = async () => {
    try {
      const userCred = await signInWithPopup(auth, googleProvider);
      console.log("Google SignIn:", userCred.user.email);
      console.log("Providers:", userCred.user.providerData);
    } catch (err) {
      console.error(err.code, err.message);
      alert(err.code);
    }
  };

  const callProtected = async () => {
    if (!auth.currentUser) {
      alert("Login first");
      return;
    }

    try {
      const res = await authFetch(`${API_BASE_URL}/protected`, { method: "GET" });
      console.log("Response status:", res.status);

      if (!res.ok) {
        let errorData = {};
        try {
          errorData = await res.json();
        } catch (e) {}
        throw new Error(`API error ${res.status}: ${errorData.detail || "Unknown error"}`);
      }

      const data = await res.json();
      console.log("Protected endpoint response:", data);
      alert("✅ Success!\n\n" + JSON.stringify(data, null, 2));
    } catch (err) {
      console.error("Backend call failed:", err);
      alert("❌ Failed to call backend:\n\n" + err.message);
    }
  };

  const logIn = async () => {
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      console.log("Logged in:", userCred.user.email);
    } catch (err) {
      console.error(err.code, err.message);
      alert(err.code);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      console.log("Logged out");
    } catch (err) {
      console.error(err.code, err.message);
      alert(err.code);
    }
  };

  // Temporary helper: show and copy the current user's ID token
  const showAndCopyIdToken = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert('Login first');
      return;
    }

    try {
      const token = await user.getIdToken();
      console.log('ID Token:', token);
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(token);
        alert('ID token copied to clipboard (don\'t share it)');
      } else {
        alert('ID token (also logged to console)');
      }
    } catch (e) {
      console.error('Failed to get ID token', e);
      alert('Failed to get ID token: ' + e.message);
    }
  };

  return (
    <div>
      <p>{user ? `Logged in: ${user.email}` : "Not logged in"}</p>

      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input
        placeholder="Password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={signUp}>Sign Up</button>
      <button onClick={logIn}>Log In</button>
      <button onClick={signInWithGoogle}>Sign in with Google</button>
      <button onClick={callProtected}>Call FastAPI /protected</button>
      <button onClick={showAndCopyIdToken}>Show/Copy ID Token</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};