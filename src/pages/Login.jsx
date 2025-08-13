import React, { useState } from "react";
import { auth } from "../utils/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  // Jika sudah login, redirect ke dashboard admin
  if (user) {
    navigate("/admin");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("Login berhasil!");
      // Redirect jika perlu
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="bg-[#E1EEBC] min-h-screen flex items-center justify-center py-12">
      <div className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur rounded-2xl shadow-xl p-10 w-full">
          <h1 className="text-4xl font-extrabold text-[#328E6E] mb-6 text-center drop-shadow-lg">Masuk ke Akun</h1>
          {error && <div className="mb-4 text-red-600 text-center">{error}</div>}
          <div className="mb-4">
            <label className="block text-[#328E6E] font-semibold mb-1">Email</label>
            <input type="email" className="w-full border border-[#328E6E] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#67AE6E] bg-[#E1EEBC]/30" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Anda" required />
          </div>
          <div className="mb-6">
            <label className="block text-[#328E6E] font-semibold mb-1">Password</label>
            <input type="password" className="w-full border border-[#328E6E] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#67AE6E] bg-[#E1EEBC]/30" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
          </div>
          <button type="submit" className="w-full bg-[#328E6E] text-white font-semibold py-2 rounded-lg hover:bg-[#67AE6E] transition text-lg shadow">Login</button>
          <div className="mt-6 text-center text-[#67AE6E]">
            Belum punya akun? <a href="/register" className="text-[#328E6E] hover:underline font-semibold">Daftar</a>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
