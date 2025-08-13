import React, { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../utils/firebase";
import { Link } from "react-router-dom";

function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const result = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBlogs(result);
      } catch (error) {
        console.error("Error fetching blogs:", error);
        setError("Gagal memuat artikel. Silakan coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const categories = [
    { id: "all", name: "Semua Kategori" },
    { id: "teknik budidaya", name: "Teknik Budidaya" },
    { id: "penyakit dan hama", name: "Penyakit dan Hama" },
    { id: "musim dan teknologi", name: "Musim dan Teknologi" },
    { id: "kebijakan", name: "kebijakan" },
    { id: "kisah sukses", name: "Kisah Sukses" },
  ];

  const filteredBlogs = blogs.filter((blog) => {
    const matchesCategory =
      selectedCategory === "all" || blog.category === selectedCategory;
    const matchesSearch =
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (blog.description &&
        blog.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-[#E1EEBC] min-h-screen">
      {/* Hero Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Blog Pertanian
          </h1>
          <p className="text-white/90 text-lg md:text-xl max-w-3xl mx-auto">
            Temukan informasi dan tips terbaru seputar pertanian
          </p>
        </div>
      </div>

      {/* Filter Section */}
      <div className="w-full max-w-7xl mx-auto px-5 pt-12">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Cari artikel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border-2 border-[#328E6E] focus:outline-none focus:border-[#67AE6E] bg-white text-[#328E6E] placeholder-[#67AE6E]/50"
            />
          </div>
          <div className="w-full md:w-72">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border-2 border-[#328E6E] focus:outline-none focus:border-[#67AE6E] bg-white text-[#328E6E] cursor-pointer"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-5 py-12">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-[#67AE6E] text-lg">Memuat artikel...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500 text-lg">{error}</p>
          </div>
        ) : filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map((blog) => (
              <Link
                to={`/blog/${blog.id}`}
                key={blog.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden"
              >
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-[#328E6E] mb-2">
                    {blog.title}
                  </h2>
                  <p className="text-[#67AE6E] mb-4">
                    {blog.description?.substring(0, 150)}...
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[#328E6E] text-sm">
                      {new Date(blog.createdAt?.toDate()).toLocaleDateString(
                        "id-ID",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </span>
                    <span className="text-[#67AE6E] text-sm">Baca Selengkapnya</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#67AE6E] text-lg">
              Tidak ada artikel yang cocok dengan pencarian Anda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Blog;