import React, { useEffect, useState } from "react";
import ProductCrud from "../components/ProductCrud";
import BlogCrud from "../components/BlogCrud";
import useAuth from "../hooks/useAuth";
import { useNavigate, Link } from "react-router-dom";
import { db } from "../utils/firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";

function AdminDashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [totalProduk, setTotalProduk] = useState(0);
  const [totalUser, setTotalUser] = useState(0);
  const [totalBlog, setTotalBlog] = useState(0);
  const [statLoading, setStatLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setStatLoading(true); 
      try {
        const produkSnap = await getDocs(collection(db, "products"));
        setTotalProduk(produkSnap.size);
        const userSnap = await getDocs(collection(db, "users"));
        setTotalUser(userSnap.size);
        const blogSnap = await getDocs(collection(db, "blogs"));
        setTotalBlog(blogSnap.size);
      } catch (err) {
        // Optional: handle error
      }
      setStatLoading(false);
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) {
        setIsAdmin(false);
        setRoleLoading(false);
        return;
      }
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const userData = userDoc.data();
        if (userData && (
          (Array.isArray(userData.roles) && userData.roles.includes("admin")) ||
          (typeof userData.roles === "string" && userData.roles === "admin")
        )) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        setIsAdmin(false);
      }
      setRoleLoading(false);
    };
    if (!loading && user) checkAdminRole();
    if (!loading && !user) setRoleLoading(false);
  }, [user, loading]);

  if (!loading && !user) {
    navigate("/login");
    return null;
  }
  if (!roleLoading && isAdmin === false) {
    navigate("/");
    return null;
  }
  if (roleLoading) {
    return <div className="min-h-screen flex items-center justify-center text-[#328E6E] text-xl font-bold">Memeriksa akses admin...</div>;
  }

  return (
    <div className="bg-[#E1EEBC] min-h-screen py-12">
      <section className="max-w-6xl mx-auto px-4">
        <h1 className="text-4xl font-extrabold text-[#328E6E] mb-8 text-center">Dashboard Admin</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Card Statistik */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-[#328E6E] rounded-full mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-[#328E6E]">Total Produk</h2>
            </div>
            <p className="text-3xl font-bold text-[#67AE6E]">{statLoading ? '-' : totalProduk}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-[#328E6E] rounded-full mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-[#328E6E]">Total User</h2>
            </div>
            <p className="text-3xl font-bold text-[#67AE6E]">{statLoading ? '-' : totalUser}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-[#328E6E] rounded-full mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-[#328E6E]">Total Blog</h2>
            </div>
            <p className="text-3xl font-bold text-[#67AE6E]">{statLoading ? '-' : totalBlog}</p>
          </div>
        </div>
        
        <div id="product-crud">
          <ProductCrud />
        </div>
        <div id="blog-crud">
          <BlogCrud />
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
