import React, { useState } from "react";
import { auth } from "../utils/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { db } from "../utils/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import useAuth from "../hooks/useAuth";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  // Jika sudah login, redirect ke dashboard admin
  if (user) {
    navigate("/admin");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError("Semua field wajib diisi.");
      setSuccess("");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password tidak cocok.");
      setSuccess("");
      return;
    }
    setError("");
    setSuccess("");
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name,
        email,
        roles: "customer",
        createdAt: serverTimestamp(),
      });
      setSuccess("Registrasi berhasil! Silakan login.");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.message);
      setSuccess("");
    }
  };

  return (
    <div className="bg-[#E1EEBC] min-h-screen flex items-center justify-center py-12">
      <div className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur rounded-2xl shadow-xl p-10 w-full">
          <h1 className="text-4xl font-extrabold text-[#328E6E] mb-6 text-center drop-shadow-lg">Daftar Akun</h1>
          {error && <div className="mb-4 text-red-600 text-center">{error}</div>}
          {success && <div className="mb-4 text-green-700 text-center">{success}</div>}
          <div className="mb-4">
            <label className="block text-[#328E6E] font-semibold mb-1">Nama</label>
            <input type="text" className="w-full border border-[#328E6E] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#67AE6E] bg-[#E1EEBC]/30" value={name} onChange={e => setName(e.target.value)} placeholder="Nama Lengkap" required />
          </div>
          <div className="mb-4">
            <label className="block text-[#328E6E] font-semibold mb-1">Email</label>
            <input type="email" className="w-full border border-[#328E6E] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#67AE6E] bg-[#E1EEBC]/30" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Anda" required />
          </div>
          <div className="mb-4">
            <label className="block text-[#328E6E] font-semibold mb-1">Password</label>
            <input type="password" className="w-full border border-[#328E6E] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#67AE6E] bg-[#E1EEBC]/30" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
          </div>
          <div className="mb-6">
            <label className="block text-[#328E6E] font-semibold mb-1">Konfirmasi Password</label>
            <input type="password" className="w-full border border-[#328E6E] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#67AE6E] bg-[#E1EEBC]/30" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Konfirmasi Password" required />
          </div>
          <button type="submit" className="w-full bg-[#328E6E] text-white font-semibold py-2 rounded-lg hover:bg-[#67AE6E] transition text-lg shadow">Daftar</button>
          <div className="mt-6 text-center text-[#67AE6E]">
            Sudah punya akun? <a href="/login" className="text-[#328E6E] hover:underline font-semibold">Masuk</a>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
