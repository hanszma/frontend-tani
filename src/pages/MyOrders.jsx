import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../utils/firebase";
import useAuth from "../hooks/useAuth";
import { Link } from "react-router-dom";

function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const q = query(
          collection(db, "transactions"),
          where("userId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        const userOrders = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Sort on the client-side to avoid composite index
        userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setOrders(userOrders);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("Gagal memuat riwayat pesanan.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (loading) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12 flex justify-center">
        <p className="text-[#67AE6E] text-lg">Memuat pesanan...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12 text-center">
        <p className="text-red-500 text-lg">
          Silakan login untuk melihat riwayat pesanan Anda.
        </p>
        <Link
          to="/login"
          className="inline-block mt-4 px-6 py-2 bg-[#328E6E] text-white rounded-lg hover:bg-[#67AE6E] transition-colors"
        >
          Login
        </Link>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12 text-center">
        <p className="text-red-500 text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-[#E1EEBC] min-h-screen">
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Pesanan Saya
          </h1>
          <p className="text-white/90 text-lg md:text-xl max-w-3xl mx-auto">
            Lihat riwayat semua transaksi yang pernah Anda lakukan.
          </p>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-5 py-12">
        {orders.length > 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-base font-semibold text-[#328E6E]">ID Pesanan</th>
                    <th className="px-6 py-4 text-base font-semibold text-[#328E6E]">Tanggal</th>
                    <th className="px-6 py-4 text-base font-semibold text-[#328E6E]">Barang</th>
                    <th className="px-6 py-4 text-base font-semibold text-[#328E6E]">Total</th>
                    <th className="px-6 py-4 text-base font-semibold text-[#328E6E]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <span className="font-mono text-sm">{order.id}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="space-y-2">
                          {order.cartItems && order.cartItems.map((item, index) => (
                            <div key={index} className="border-l-3 border-[#328E6E] pl-3">
                              <div className="font-medium text-gray-800 text-base">{item.name}</div>
                              <div className="text-sm text-gray-500">
                                Rp {item.price.toLocaleString("id-ID")} × {item.quantity}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-800 font-medium">
                        Rp {order.total.toLocaleString("id-ID")}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-2 text-sm font-semibold rounded-full ${
                            order.status === "paid"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {order.status === "paid" ? "Lunas" : "Tertunda"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#67AE6E] text-lg">
              Anda belum memiliki riwayat pesanan.
            </p>
            <Link
              to="/shop"
              className="inline-block mt-4 px-6 py-2 bg-[#328E6E] text-white rounded-lg hover:bg-[#67AE6E] transition-colors"
            >
              Mulai Belanja
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders; 