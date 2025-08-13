import React, { useState, useEffect } from "react";
import { db } from "../utils/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

function ProductCrud() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    price: "",
    category: "",
    stock: "",
    photo: "",
    description: "",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  // Cloudinary configuration
  const CLOUDINARY_UPLOAD_PRESET = "tanibersama_upload";
  const CLOUDINARY_CLOUD_NAME = "drejx00vu";

  // Fetch products from Firestore
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      setProducts(
        querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      );
    } catch (err) {
      setError("Gagal mengambil data produk");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validasi tipe file
      if (!file.type.startsWith('image/')) {
        setError("File harus berupa gambar (JPG, PNG, GIF)");
        return;
      }

      // Validasi ukuran file (5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB dalam bytes
      if (file.size > maxSize) {
        setError("Ukuran file maksimal 5MB");
        return;
      }

      setSelectedFile(file);
      setError(""); // Clear previous errors
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedImage = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setError("");
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error("Upload error:", error);
      throw new Error("Gagal mengupload gambar");
    }
  };

  const openModal = (product = null) => {
    if (product) {
      setForm({
        name: product.name,
        price: product.price,
        category: product.category || "",
        stock: product.stock || "",
        photo: product.photo || "",
        description: product.description || "",
      });
      setEditId(product.id);
      setPreviewUrl(product.photo || "");
      setSelectedFile(null);
    } else {
      setForm({ name: "", price: "", category: "", stock: "", photo: "", description: "" });
      setEditId(null);
      setPreviewUrl("");
      setSelectedFile(null);
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ name: "", price: "", category: "", stock: "", photo: "", description: "" });
    setEditId(null);
    setError("");
    setSelectedFile(null);
    setPreviewUrl("");
    setUploadProgress(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category || !form.stock || !form.description) {
      setError("Nama, harga, kategori, stok, dan deskripsi produk wajib diisi");
      return;
    }

    setError("");
    setUploading(true);
    setUploadProgress(0);

    try {
      let photoUrl = form.photo;

      // Upload new image if file is selected
      if (selectedFile) {
        setUploadProgress(50); // Simulate progress
        photoUrl = await uploadToCloudinary(selectedFile);
        setUploadProgress(100);
      }

      if (editId) {
        await updateDoc(doc(db, "products", editId), {
          name: form.name,
          price: Number(form.price),
          category: form.category,
          stock: Number(form.stock),
          photo: photoUrl,
          description: form.description,
          updatedAt: serverTimestamp(),
        });
        setEditId(null);
      } else {
        await addDoc(collection(db, "products"), {
          name: form.name,
          price: Number(form.price),
          category: form.category,
          stock: Number(form.stock),
          photo: photoUrl,
          description: form.description,
          createdAt: serverTimestamp(),
        });
      }
      await fetchProducts();
      closeModal();
    } catch (err) {
      setError(
        "Gagal menyimpan produk: " + (err.message || err.code || err.toString())
      );
      console.error("Firestore error:", err);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      price: product.price,
      category: product.category || "",
      stock: product.stock || "",
      photo: product.photo || "",
      description: product.description || "",
    });
    setEditId(product.id);
    setPreviewUrl(product.photo || "");
    setSelectedFile(null);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteDoc(doc(db, "products", id));
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (editId === id) {
        setForm({ id: null, name: "", price: "", category: "", stock: "", description: "" });
        setEditId(null);
      }
    } catch (err) {
      setError("Gagal menghapus produk");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 max-w-6xl mx-auto transition-all duration-300">
      <h2 className="text-3xl font-bold text-green-700 mb-6 text-center">
        Manajemen Produk
      </h2>
      <button
        onClick={() => openModal()}
        className="mb-6 bg-green-600 text-white rounded-lg px-6 py-2 font-semibold hover:bg-green-700 transition-all duration-200"
      >
        Tambah Produk
      </button>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl relative animate-fadeIn max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-2xl font-bold"
              aria-label="Tutup"
            >
              &times;
            </button>
            <h3 className="text-xl font-bold mb-4 text-green-700 text-center">
              {editId ? "Edit Produk" : "Tambah Produk"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama Produk"
                className="border border-green-200 rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Nama Produk"
              />
              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                type="number"
                placeholder="Harga"
                className="border border-green-200 rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Harga"
              />
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="border border-green-200 rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Kategori"
              >
                <option value="">Pilih Kategori</option>
                <option value="Alat Pertanian">Alat Pertanian</option>
                <option value="Benih dan Bibit">Benih dan Bibit</option>
                <option value="Pupuk">Pupuk</option>
                <option value="Pestisida">Pestisida</option>
                <option value="Produk Olahan">Produk Olahan</option>
              </select>
              <input
                name="stock"
                value={form.stock}
                onChange={handleChange}
                type="number"
                placeholder="Stok"
                className="border border-green-200 rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                aria-label="Stok"
              />
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Deskripsi Produk"
                rows={4}
                className="border border-green-200 rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-y min-h-[120px]"
                aria-label="Deskripsi Produk"
              />
              
              {/* File Upload Section */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Foto Produk
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  aria-label="Upload Foto Produk"
                />
                <p className="text-xs text-gray-500">
                  Format: JPG, PNG, GIF. Maksimal 5MB
                </p>
                {selectedFile && (
                  <div className="text-xs text-green-600 bg-green-50 p-2 rounded">
                    File dipilih: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                )}
              </div>

              {/* Preview Image */}
              {(previewUrl || form.photo) && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Preview Foto
                  </label>
                  <div className="relative">
                    <img
                      src={previewUrl || form.photo}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg border"
                    />
                    {selectedFile && (
                      <button
                        type="button"
                        onClick={removeSelectedImage}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors"
                        title="Hapus gambar"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              )}

              {error && <div className="text-red-600 text-center">{error}</div>}
              
              {/* Upload Progress */}
              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Mengupload gambar...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
              
              <div className="flex justify-center gap-4 mt-2">
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-green-600 text-white rounded-lg px-8 py-3 text-lg font-semibold hover:bg-green-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label={editId ? "Update Produk" : "Tambah Produk"}
                >
                  {uploading ? "Menyimpan..." : (editId ? "Update" : "Tambah")}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={uploading}
                  className="bg-gray-300 text-gray-700 rounded-lg px-8 py-3 text-lg font-semibold hover:bg-gray-400 transition-all duration-200 disabled:opacity-50"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Tabel Produk */}
      {error && !showModal && (
        <div className="mb-4 text-red-600 text-center">{error}</div>
      )}
      {loading ? (
        <div className="text-center text-gray-500 py-8">
          Memuat data produk...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-t border-green-100">
            <thead>
              <tr className="text-green-800">
                <th className="py-3 px-4">Nama</th>
                <th className="py-3 px-4">Harga</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Stok</th>
                <th className="py-3 px-4">Deskripsi</th>
                <th className="py-3 px-4">Foto</th>
                <th className="py-3 px-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-green-100 hover:bg-green-50 transition-all duration-200"
                >
                  <td className="py-3 px-4">{p.name}</td>
                  <td className="py-3 px-4">
                    Rp{p.price?.toLocaleString("id-ID")}
                  </td>
                  <td className="py-3 px-4">{p.category}</td>
                  <td className="py-3 px-4">{p.stock}</td>
                  <td className="py-3 px-4 max-w-xs truncate" title={p.description}>
                    {p.description || "-"}
                  </td>
                  <td className="py-3 px-4">
                    {p.photo ? (
                      <img
                        src={p.photo}
                        alt={p.name}
                        className="h-12 w-12 object-contain rounded shadow"
                      />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      onClick={() => openModal(p)}
                      className="px-4 py-1 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500 transition-all"
                      aria-label={`Edit ${p.name}`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="px-4 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                      aria-label={`Hapus ${p.name}`}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ProductCrud;
