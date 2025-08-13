import React, { useState, useEffect } from "react";
import { db } from "../utils/firebase";
import {
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  getDoc,
} from "firebase/firestore";
import useAuth from "../hooks/useAuth";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";

function Cart() {
  const [items, setItems] = useState([]);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showSuccess, setShowSuccess] = useState(false);
  const [userData, setUserData] = useState({ name: "", email: "", phone: "", address: "",});

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL; // ganti saat production
  const MIDTRANS_CLIENT_KEY = import.meta.env.VITE_MIDTRANS_CLIENT_KEY; // sandbox

  // Ambil data user dari Firestore
  useEffect(() => {
    if (!user) return;
    const fetchUserData = async () => {
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      } catch (err) {
        console.error("❌ Gagal mengambil data user:", err);
      }
    };
    fetchUserData();
  }, [user]);

  // Ambil data cart
  useEffect(() => {
    if (!user) return;
    const cartRef = doc(db, "carts", user.uid);
    const unsubscribe = onSnapshot(cartRef, (docSnap) => {
      setItems(docSnap.exists() ? docSnap.data().items || [] : []);
    });
    return () => unsubscribe();
  }, [user]);

  const updateCart = async (newCart) => {
    if (!user) return;
    await setDoc(doc(db, "carts", user.uid), { items: newCart });
  };

  const handleRemove = async (id) => {
    const newCart = items.filter((item) => item.id !== id);
    await updateCart(newCart);
  };

  const handleQty = async (id, delta) => {
    const newCart = items
      .map((item) =>
        item.id === id ? { ...item, qty: item.qty + delta } : item
      )
      .filter((item) => item.qty > 0);
    await updateCart(newCart);
  };

  useEffect(() => {
    if (location.state?.success) {
      setShowSuccess(true);
      const timer = setTimeout(() => setShowSuccess(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = async () => {
    if (!user || items.length === 0) return;

    try {
      // Load Snap
      if (!window.snap) {
        const script = document.createElement("script");
        script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
        script.setAttribute("data-client-key", MIDTRANS_CLIENT_KEY);
        document.body.appendChild(script);
        await new Promise((resolve) => (script.onload = resolve));
      }

      // Buat transaksi ke backend
      const res = await axios.post(`${BACKEND_URL}/api/create-transaction`, {
        userId: user.uid,
        name: userData.name || "Pelanggan",
        email: userData.email || user.email,
        phone: userData.phone || "",
        address: userData.address || "",
        cartItems: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.qty,
        })),
        total,
      });

      const { token, orderId } = res.data;

      window.snap.pay(token, {
        onSuccess: async (result) => {
          console.log("✅ Success:", result);

          await axios.post(`${BACKEND_URL}/api/update-transaction-status`, {
            orderId,
            status: "paid",
          });

          await deleteDoc(doc(db, "carts", user.uid));

          navigate("/cart", { state: { success: true } });
        },
        onPending: () => {
          alert("🕒 Transaksi pending. Tunggu konfirmasi.");
        },
        onError: (err) => {
          console.error("❌ Error saat bayar:", err);
          alert("Pembayaran gagal.");
        },
        onClose: () => {
          alert("Popup pembayaran ditutup.");
        },
      });
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Gagal memproses pembayaran.");
    }
  };

  if (!user) {
    return (
      <div className="text-center py-24 text-[#328E6E]">
        Silakan login untuk melihat keranjang belanja Anda.
      </div>
    );
  }

  return (
    <div className="bg-[#E1EEBC] min-h-screen py-12">
      {showSuccess && (
        <div className="max-w-3xl mx-auto mb-6 px-4">
          <div className="bg-[#328E6E] text-green-800 border border-green-300 p-4 rounded-xl shadow text-center">
            🎉 Pembayaran berhasil! Terima kasih telah berbelanja.
          </div>
        </div>
      )}
      <section className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-extrabold text-green-800 mb-10 text-center">
          Keranjang Belanja
        </h1>

        {items.length === 0 ? (
          <div className="text-center text-gray-500">
            Keranjang Anda kosong.
          </div>
        ) : (
          <div className="space-y-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white p-6 rounded-2xl shadow flex flex-col sm:flex-row justify-between items-center"
              >
                <div className="flex gap-6 items-center w-full sm:w-auto">
                  <img
                    src={item.image || "/vite.svg"}
                    alt={item.name}
                    className="w-24 h-24 object-contain border rounded"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-green-800">
                      {item.name}
                    </h2>
                    <p className="text-sm text-gray-600">
                      Rp{item.price.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => handleQty(item.id, -1)}
                        disabled={item.qty === 1}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100 text-green-800 hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        -
                      </button>
                      <span className="min-w-[32px] text-center font-semibold">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => handleQty(item.id, 1)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100 text-green-800 hover:bg-green-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-green-700 font-semibold">
                    Rp{(item.price * item.qty).toLocaleString()}
                  </p>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="mt-2 text-sm text-red-600 hover:text-red-800 transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}

            <div className="flex justify-between p-6 bg-white rounded-2xl shadow-lg mt-8">
              <p className="text-xl font-bold text-green-800">Total</p>
              <p className="text-xl font-bold text-green-700">
                Rp{total.toLocaleString()}
              </p>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-4 bg-[#328E6E] text-white text-lg font-bold rounded-2xl hover:bg-[#67AE6E] transition"
            >
              Checkout
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default Cart;
