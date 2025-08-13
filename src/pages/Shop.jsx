import React, { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc, setDoc, query, orderBy } from "firebase/firestore";
import { db } from "../utils/firebase";
import Swal from "sweetalert2";
import useAuth from "../hooks/useAuth";
import { Link } from "react-router-dom";

function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [cartMessage, setCartMessage] = useState("");
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [wishlistUpdated, setWishlistUpdated] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const result = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          // Ensure all required fields have default values
          name: doc.data().name || "Produk Tanpa Nama",
          description: doc.data().description || "Tidak ada deskripsi",
          price: doc.data().price || 0,
          photo: doc.data().photo || "/placeholder-image.jpg",
          category: doc.data().category || "uncategorized",
          stock: doc.data().stock || 0
        }));
        setProducts(result);
      } catch (error) {
        console.error("Gagal memuat produk:", error);
        setError("Gagal memuat data produk. Silakan coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    { id: "all", name: "Semua Kategori" },
    { id: "Alat Pertanian", name: "Alat Pertanian" },
    { id: "Benih dan Bibit", name: "Benih dan Bibit" },
    { id: "Pupuk", name: "Pupuk" },
    { id: "Pestisida", name: "Pestisida" },
    { id: "Produk Olahan", name: "Produk Olahan" },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = async (product) => {
    if (!user) {
      Swal.fire({
        icon: "warning",
        title: "Perhatian!",
        text: "Silakan login terlebih dahulu untuk menambahkan produk ke keranjang.",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    // Cek stok produk
    if (product.stock <= 0) {
      Swal.fire({
        icon: "error",
        title: "Stok Habis",
        text: "Maaf, stok produk ini sedang tidak tersedia",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    try {
      console.log("Adding product to cart:", product);
      console.log("User ID:", user.uid);

      const cartRef = doc(db, "carts", user.uid);
      const cartDoc = await getDoc(cartRef);
      
      let cartItems = [];
      if (cartDoc.exists()) {
        cartItems = cartDoc.data().items || [];
        console.log("Existing cart items:", cartItems);
      }

      const idx = cartItems.findIndex((item) => item.id === product.id);
      if (idx > -1) {
        // Cek apakah penambahan melebihi stok
        if (cartItems[idx].qty + 1 > product.stock) {
          Swal.fire({
            icon: "error",
            title: "Stok Tidak Mencukupi",
            text: "Jumlah produk di keranjang melebihi stok yang tersedia",
            timer: 2000,
            showConfirmButton: false,
          });
          return;
        }
        cartItems[idx].qty += 1;
        console.log("Updated existing item quantity");
      } else {
        const newItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.photo,
          qty: 1,
        };
        cartItems.push(newItem);
        console.log("Added new item:", newItem);
      }

      console.log("Saving cart with items:", cartItems);
      await setDoc(cartRef, { items: cartItems }, { merge: true });
      console.log("Cart saved successfully");

      // Pop-up notifikasi
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `${product.name} ditambahkan ke keranjang.`,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      console.error("Error details:", {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: `Gagal menambahkan produk ke keranjang: ${error.message}`,
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  // Cek apakah produk ada di wishlist
  const isInWishlist = (id) => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    return wishlist.some((item) => item.id === id);
  };

  const handleAddToWishlist = (product) => {
    if (!user) {
      Swal.fire({
        icon: "warning",
        title: "Perhatian!",
        text: "Silakan login terlebih dahulu untuk menambahkan produk ke wishlist.",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const idx = wishlist.findIndex((item) => item.id === product.id);
    if (idx === -1) {
      // Tambah ke wishlist
      wishlist.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.photo,
        stock: product.stock
      });
      Swal.fire({
        icon: "success",
        title: "Ditambahkan!",
        text: `${product.name} ditambahkan ke wishlist.`,
        timer: 1500,
        showConfirmButton: false,
      });
    } else {
      // Hapus dari wishlist
      wishlist.splice(idx, 1);
      Swal.fire({
        icon: "info",
        title: "Dihapus!",
        text: `${product.name} dihapus dari wishlist.`,
        timer: 1500,
        showConfirmButton: false,
      });
    }
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    setWishlistUpdated(prev => prev + 1);
  };

  return (
    <div className="bg-[#E1EEBC] min-h-screen">
      {/* Hero Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Toko Pertanian
          </h1>
          <p className="text-white/90 text-lg md:text-xl max-w-3xl mx-auto">
            Temukan berbagai produk pertanian berkualitas untuk kebutuhan Anda
          </p>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="w-full max-w-7xl mx-auto px-5 py-8">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <input
              type="text"
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border-2 border-[#328E6E] focus:outline-none focus:border-[#67AE6E] bg-white text-[#328E6E] placeholder-[#67AE6E]/50"
            />
          </div>
          
          {/* Category Dropdown */}
          <div className="w-full md:w-64">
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

      {/* Error Message */}
      {error && (
        <div className="w-full max-w-7xl mx-auto px-5">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="w-full max-w-7xl mx-auto px-5 py-8">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-[#67AE6E] text-lg">Memuat produk...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col relative"
              >
                {/* Wishlist Button */}
                <button
                  onClick={() => handleAddToWishlist(product)}
                  className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white/80 hover:bg-white transition-all duration-200"
                  title={isInWishlist(product.id) ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 ${
                      isInWishlist(product.id) ? "text-red-500" : "text-gray-400"
                    }`}
                    fill={isInWishlist(product.id) ? "currentColor" : "none"}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>

                <Link to={`/product/${product.id}`} className="block">
                  <img
                    src={product.photo}
                    alt={product.name}
                    className="w-full h-48 object-cover hover:opacity-90 transition-opacity cursor-pointer"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/placeholder-image.jpg";
                    }}
                  />
                </Link>
                <div className="p-6 flex flex-col flex-1">
                  <Link to={`/product/${product.id}`} className="block">
                    <h3 className="font-semibold text-lg text-[#328E6E] mb-2 hover:text-[#67AE6E] transition-colors cursor-pointer">
                      {product.name}
                    </h3>
                  </Link>
                  <p 
                    className="text-[#67AE6E] mb-4 flex-1 line-clamp-3 overflow-hidden"
                    title={product.description}
                  >
                    {product.description}
                  </p>
                  <div className="flex flex-col gap-2">
                    <span className="text-[#328E6E] font-bold text-lg">
                      Rp {product.price.toLocaleString("id-ID")}
                    </span>
                    <div className="text-sm text-gray-500 mb-2">
                      Stok: {product.stock}
                    </div>
                    <Link 
                      to={`/product/${product.id}`}
                      className="w-full px-3 py-1.5 bg-[#67AE6E] text-white text-sm rounded-lg font-medium shadow hover:bg-[#328E6E] transition-all duration-200 text-center"
                    >
                      Lihat Detail
                    </Link>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock <= 0}
                      className="w-full px-3 py-1.5 bg-[#328E6E] text-white text-sm rounded-lg font-medium shadow hover:bg-[#67AE6E] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {product.stock <= 0 ? "Stok Habis" : "Tambah ke Keranjang"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#67AE6E] text-lg">
              Tidak ada produk yang tersedia dalam kategori ini.
            </p>
          </div>
        )}
      </div>

      {/* CTA Section */}
      <section className="py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h2 className="text-3xl font-bold text-[#328E6E] mb-6">
            Butuh Bantuan?
          </h2>
          <p className="text-[#67AE6E] text-lg mb-8 max-w-2xl mx-auto">
            Tim kami siap membantu Anda menemukan produk yang tepat untuk kebutuhan pertanian Anda
          </p>
          <a
            href="/contact"
            className="inline-block px-8 py-3 bg-[#328E6E] text-white rounded-lg font-semibold shadow hover:bg-[#67AE6E] transition-all duration-200"
          >
            Hubungi Kami
          </a>
        </div>
      </section>
    </div>
  );
}

export default Shop;
