import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import { useParams, Link } from "react-router-dom";

function BlogDetail() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const docRef = doc(db, "blogs", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setBlog({ id: docSnap.id, ...docSnap.data() });
        } else {
          setError("Artikel tidak ditemukan");
        }
      } catch (error) {
        console.error("Error fetching blog:", error);
        setError("Gagal memuat artikel. Silakan coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12">
        <div className="w-full max-w-4xl mx-auto px-5">
          <div className="text-center">
            <p className="text-[#67AE6E] text-lg">Memuat artikel...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen py-12">
        <div className="w-full max-w-4xl mx-auto px-5">
          <div className="text-center">
            <p className="text-red-500 text-lg">{error}</p>
            <Link
              to="/blog"
              className="inline-block mt-4 px-6 py-2 bg-[#328E6E] text-white rounded-lg hover:bg-[#67AE6E] transition-colors duration-200"
            >
              Kembali ke Blog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return null;
  }

  return (
    <div className="bg-[#E1EEBC] min-h-screen">
      {/* Hero Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {blog.title}
          </h1>
          {blog.category && (
            <span className="inline-block bg-white/20 text-white text-sm font-semibold px-3 py-1 rounded-full mb-4">
              {blog.category}
            </span>
          )}
          <p className="text-white/90 text-lg">
            {new Date(blog.createdAt?.toDate()).toLocaleDateString("id-ID", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      <div className="w-full max-w-4xl mx-auto px-5 py-12">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <img
            src={blog.image}
            alt={blog.title}
            className="w-full h-96 object-cover"
          />
          <div className="p-8">
            <div className="prose max-w-none">
              <p className="text-[#67AE6E] text-lg leading-relaxed">
                {blog.description}
              </p>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-200">
              <Link
                to="/blog"
                className="inline-block px-6 py-2 bg-[#328E6E] text-white rounded-lg hover:bg-[#67AE6E] transition-colors duration-200"
              >
                Kembali ke Blog
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogDetail;
