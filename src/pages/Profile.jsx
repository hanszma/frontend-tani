import React, { useState, useEffect } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import useAuth from "../hooks/useAuth";
import Swal from "sweetalert2";

function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    address: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setProfile({
            name: userData.name || "",
            email: userData.email || "",
            address: userData.address || "",
            phone: userData.phone || "",
          });
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Gagal memuat data profil.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        name: profile.name,
        address: profile.address,
        phone: profile.phone,
        updatedAt: new Date()
      });

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Profil berhasil diperbarui.",
        timer: 2000,
        showConfirmButton: false,
      });

      setIsEditing(false);
    } catch (err) {
      console.error("Error updating profile:", err);
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "Gagal memperbarui profil. Silakan coba lagi.",
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to original values
    if (user) {
      const fetchProfile = async () => {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setProfile({
            name: userData.name || "",
            email: userData.email || "",
            address: userData.address || "",
            phone: userData.phone || "",
          });
        }
      };
      fetchProfile();
    }
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12 flex justify-center">
        <p className="text-[#67AE6E] text-lg">Memuat profil...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12 text-center">
        <p className="text-red-500 text-lg">
          Silakan login untuk melihat profil Anda.
        </p>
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
      {/* Hero Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Profil Saya
          </h1>
          <p className="text-white/90 text-lg md:text-xl max-w-3xl mx-auto">
            Kelola informasi profil Anda
          </p>
        </div>
      </div>

      <div className="w-full max-w-4xl mx-auto px-5 py-12">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[#328E6E] mb-2">
              Informasi Profil
            </h2>
            <p className="text-gray-600">
              Perbarui informasi profil Anda di sini
            </p>
          </div>

          <div className="space-y-6">
            {/* Nama */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Lengkap
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:outline-none focus:border-[#328E6E] text-gray-700"
                  placeholder="Masukkan nama lengkap"
                />
              ) : (
                <div className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-gray-700">
                  {profile.name || "Belum diisi"}
                </div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-gray-500">
                {profile.email}
                <span className="ml-2 text-xs text-gray-400">(Tidak dapat diubah)</span>
              </div>
            </div>

            {/* Nomor Telepon */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nomor Telepon
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:outline-none focus:border-[#328E6E] text-gray-700"
                  placeholder="Masukkan nomor telepon"
                />
              ) : (
                <div className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-gray-700">
                  {profile.phone || "Belum diisi"}
                </div>
              )}
            </div>

            {/* Alamat */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alamat
              </label>
              {isEditing ? (
                <textarea
                  name="address"
                  value={profile.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:outline-none focus:border-[#328E6E] text-gray-700 resize-none"
                  placeholder="Masukkan alamat lengkap"
                />
              ) : (
                <div className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-gray-700 min-h-[60px]">
                  {profile.address || "Belum diisi"}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 px-6 py-3 bg-[#328E6E] text-white rounded-lg font-semibold hover:bg-[#67AE6E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Batal
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex-1 px-6 py-3 bg-[#328E6E] text-white rounded-lg font-semibold hover:bg-[#67AE6E] transition-colors"
                >
                  Edit Profil
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile; 