import React, { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../utils/firebase";
import useAuth from "../hooks/useAuth";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { user } = useAuth();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const q = query(
          collection(db, "transactions"),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const result = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTransactions(result);
      } catch (error) {
        console.error("Error fetching transactions:", error);
        setError("Gagal memuat data transaksi. Silakan coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      paid: { color: "bg-green-100 text-green-800", text: "Dibayar" },
      pending: { color: "bg-yellow-100 text-yellow-800", text: "Menunggu" },
      cancelled: { color: "bg-red-100 text-red-800", text: "Dibatalkan" },
      failed: { color: "bg-red-100 text-red-800", text: "Gagal" },
    };

    const config = statusConfig[status] || {
      color: "bg-gray-100 text-gray-800",
      text: status,
    };

    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.text}
      </span>
    );
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesStatus =
      statusFilter === "all" || transaction.status === statusFilter;

    return matchesStatus;
  });

  if (loading) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12">
        <div className="w-full max-w-7xl mx-auto px-5">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-[#67AE6E] text-lg mt-4">
              Memuat data transaksi...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#E1EEBC] min-h-screen py-12">
      <div className="w-full max-w-[1400px] mx-auto px-5">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#328E6E] mb-4">
            Data Transaksi
          </h1>
          <p className="text-[#67AE6E] text-lg">
            Kelola dan pantau semua transaksi pelanggan
          </p>
        </div>

        {/* Filters */}
        <div className="p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="md:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">Semua Status</option>
                <option value="paid">Dibayar</option>
                <option value="pending">Menunggu</option>
                <option value="cancelled">Dibatalkan</option>
                <option value="failed">Gagal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Transactions List */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                Tidak ada transaksi ditemukan
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px]">
                <thead className="bg-green-50">
                  <tr>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-48">
                      ID Transaksi
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-32">
                      Pelanggan
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-48">
                      Email
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-48">
                      Telepon
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-64">
                      Alamat
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-80">
                      Items
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-32">
                      Total
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-24">
                      Status
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-40">
                      Tanggal Dibuat
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-medium text-green-700 uppercase tracking-wider w-40">
                      Tanggal Update
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium text-gray-900 break-all">
                          {transaction.id}
                        </div>
                        <div className="text-xs text-gray-500 break-all">
                          User ID: {transaction.userId}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {transaction.name || "N/A"}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900 break-all">
                          {transaction.email || "N/A"}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900">
                          {transaction.phone || "N/A"}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900 break-words whitespace-pre-wrap">
                          {transaction.address || "N/A"}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900">
                          {transaction.cartItems &&
                          transaction.cartItems.length > 0 ? (
                            <div className="space-y-2">
                              {transaction.cartItems.map((item, index) => (
                                <div
                                  key={index}
                                  className="flex justify-between items-start gap-2"
                                >
                                  <span className="text-sm flex-1">
                                    {item.name} (x{item.quantity})
                                  </span>
                                  {/* <span className="text-sm font-medium text-right min-w-[80px]">
                                    {formatCurrency(item.price * item.quantity)}
                                  </span> */}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-500">
                              Tidak ada items
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-bold text-green-600">
                          {formatCurrency(transaction.total || 0)}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {getStatusBadge(transaction.status)}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatDate(transaction.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatDate(transaction.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary */}
        {filteredTransactions.length > 0 && (
          <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {filteredTransactions.length}
                </div>
                <div className="text-sm text-gray-600">Total Transaksi</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(
                    filteredTransactions.reduce(
                      (sum, t) => sum + (t.total || 0),
                      0
                    )
                  )}
                </div>
                <div className="text-sm text-gray-600">Total Pendapatan</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {
                    filteredTransactions.filter((t) => t.status === "paid")
                      .length
                  }
                </div>
                <div className="text-sm text-gray-600">Transaksi Berhasil</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Transactions;
