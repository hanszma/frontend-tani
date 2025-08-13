import React, { useState } from "react";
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

function BlogCrud() {
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState({
    id: null,
    title: "",
    date: "",
    description: "",
    image: "",
    category: "",
  });
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  // Cloudinary configuration
  const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

  // Fetch blogs from Firestore
  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "blogs"));
      setBlogs(
        querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      );
    } catch (err) {
      setError("Gagal mengambil data blog");
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchBlogs();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Judul blog diperlukan";
    if (!form.date) newErrors.date = "Tanggal diperlukan";
    if (!form.description.trim())
      newErrors.description = "Deskripsi diperlukan";
    if (!form.category.trim()) newErrors.category = "Kategori diperlukan";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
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

  const openModal = (blog = null) => {
    if (blog) {
      setForm({
        title: blog.title,
        date: blog.date,
        description: blog.description || "",
        image: blog.image || "",
        category: blog.category || "",
      });
      setEditId(blog.id);
      setPreviewUrl(blog.image || "");
      setSelectedFile(null);
    } else {
      setForm({
        id: null,
        title: "",
        date: "",
        description: "",
        image: "",
        category: "",
      });
      setEditId(null);
      setPreviewUrl("");
      setSelectedFile(null);
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({
      id: null,
      title: "",
      date: "",
      description: "",
      image: "",
      category: "",
    });
    setEditId(null);
    setErrors({});
    setSelectedFile(null);
    setPreviewUrl("");
    setUploadProgress(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setError("");
    setUploading(true);
    setUploadProgress(0);

    try {
      let imageUrl = form.image;

      // Upload new image if file is selected
      if (selectedFile) {
        setUploadProgress(50); // Simulate progress
        imageUrl = await uploadToCloudinary(selectedFile);
        setUploadProgress(100);
      }

      if (editId) {
        await updateDoc(doc(db, "blogs", editId), {
          title: form.title,
          date: form.date,
          description: form.description,
          image: imageUrl,
          category: form.category,
          updatedAt: serverTimestamp(),
        });
        setEditId(null);
      } else {
        await addDoc(collection(db, "blogs"), {
          title: form.title,
          date: form.date,
          description: form.description,
          image: imageUrl,
          category: form.category,
          createdAt: serverTimestamp(),
        });
      }
      await fetchBlogs();
      closeModal();
    } catch (err) {
      setError(
        "Gagal menyimpan blog: " + (err.message || err.code || err.toString())
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleEdit = (blog) => {
    setForm({
      title: blog.title,
      date: blog.date,
      description: blog.description || "",
      image: blog.image || "",
      category: blog.category || "",
    });
    setEditId(blog.id);
    setPreviewUrl(blog.image || "");
    setSelectedFile(null);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteDoc(doc(db, "blogs", id));
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      if (editId === id) {
        setForm({
          id: null,
          title: "",
          date: "",
          description: "",
          image: "",
          category: "",
        });
        setEditId(null);
      }
      setShowDeleteConfirm(null);
    } catch (err) {
      setError("Gagal menghapus blog");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 max-w-6xl mx-auto transition-all duration-300">
      <h2 className="text-3xl font-bold text-green-700 mb-6 text-center">
        Manajemen Blog
      </h2>
      <button
        onClick={() => openModal()}
        className="mb-6 bg-green-600 text-white rounded-lg px-6 py-2 font-semibold hover:bg-green-700 transition-all duration-200"
      >
        Tambah Blog
      </button>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl relative animate-fadeIn max-h-[90vh] overflow-y-auto">
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-2xl font-bold"
              aria-label="Tutup"
            >
              ×
            </button>
            <h3 className="text-xl font-bold mb-4 text-green-700 text-center">
              {editId ? "Edit Blog" : "Tambah Blog"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Judul Blog"
                className={`border ${
                  errors.title ? "border-red-500" : "border-green-200"
                } rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500`}
                aria-label="Judul Blog"
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}
              <input
                name="date"
                value={form.date}
                onChange={handleChange}
                type="date"
                className={`border ${
                  errors.date ? "border-red-500" : "border-green-200"
                } rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500`}
                aria-label="Tanggal Blog"
              />
              {errors.date && (
                <p className="text-red-500 text-sm mt-1">{errors.date}</p>
              )}
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={`border ${
                  errors.category ? "border-red-500" : "border-green-200"
                } rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500`}
                aria-label="Kategori Blog"
              >
                <option value="">Pilih Kategori</option>
                <option value="teknik budidaya">Teknik Budidaya</option>
                <option value="penyakit dan hama">Penyakit dan Hama</option>
                <option value="musim dan teknologi">Musim dan Teknologi</option>
                <option value="kebijakan">Kebijakan</option>
                <option value="kisah sukses">Kisah Sukses</option>
              </select>
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category}</p>
              )}
              
              {/* File Upload Section */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Foto Blog (Opsional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  aria-label="Upload Foto Blog"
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
              {(previewUrl || form.image) && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Preview Foto
                  </label>
                  <div className="relative">
                    <img
                      src={previewUrl || form.image}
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

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Deskripsi Blog"
                rows={8}
                className={`border ${
                  errors.description ? "border-red-500" : "border-green-200"
                } rounded-lg px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-y min-h-[180px]`}
                aria-label="Deskripsi Blog"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description}
                </p>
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
                  aria-label={editId ? "Update Blog" : "Tambah Blog"}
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
      {/* Tabel Blog */}
      {loading ? (
        <div className="text-center text-gray-500 py-8">
          Memuat data blog...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-t border-green-100">
            <thead>
              <tr className="text-green-800">
                <th className="py-3 px-4">Judul</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Foto</th>
                <th className="py-3 px-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((b) => (
                <tr
                  key={b.id}
                  className="border-t border-green-100 hover:bg-green-50 transition-all duration-200"
                >
                  <td className="py-3 px-4">{b.title}</td>
                  <td className="py-3 px-4">{b.category || "-"}</td>
                  <td className="py-3 px-4">{formatDate(b.date)}</td>
                  <td className="py-3 px-4">
                    {b.image ? (
                      <img
                        src={b.image}
                        alt={b.title}
                        className="h-12 w-12 object-cover rounded shadow"
                      />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      onClick={() => openModal(b)}
                      className="px-4 py-1 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500 transition-all"
                      aria-label={`Edit ${b.title}`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(b.id)}
                      className="px-4 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
                      aria-label={`Hapus ${b.title}`}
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
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <p className="mb-4">Yakin ingin menghapus blog ini?</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Ya, Hapus
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 bg-gray-300 text-black rounded-lg hover:bg-gray-400"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
      {error && <p className="text-red-500 text-center mt-4">{error}</p>}
    </div>
  );
}

export default BlogCrud;
