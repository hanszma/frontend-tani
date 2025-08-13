import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { auth, db } from "../utils/firebase";
import { doc, getDoc, setDoc, collection, getDocs } from "firebase/firestore";

function Wishlist() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState({});

  useEffect(() => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    setItems(wishlist);

    // Fetch products data to get stock information
    const fetchProducts = async () => {
      try {
        const productsSnapshot = await getDocs(collection(db, "products"));
        const productsData = {};
        productsSnapshot.forEach((doc) => {
          productsData[doc.id] = doc.data();
        });
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  const handleRemove = (id) => {
    const newWishlist = items.filter((item) => item.id !== id);
    setItems(newWishlist);
    localStorage.setItem("wishlist", JSON.stringify(newWishlist));
  };

  const handleAddToCart = async (item) => {
    // Cek apakah user sudah login menggunakan Firebase Auth
    const user = auth.currentUser;
    if (!user) {
      Swal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Silakan login terlebih dahulu untuk menambahkan produk ke keranjang",
        confirmButtonColor: "#328E6E",
      });
      return;
    }

    // Get current stock from products collection
    const productData = products[item.id];
    if (!productData) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Data produk tidak ditemukan",
        confirmButtonColor: "#328E6E",
      });
      return;
    }

    // Cek stok produk
    if (productData.stock <= 0) {
      Swal.fire({
        icon: "error",
        title: "Stok Habis",
        text: "Maaf, stok produk ini sedang tidak tersedia",
        confirmButtonColor: "#328E6E",
      });
      return;
    }

    try {
      const cartRef = doc(db, "carts", user.uid);
      const cartDoc = await getDoc(cartRef);
      
      let cartItems = [];
      if (cartDoc.exists()) {
        cartItems = cartDoc.data().items || [];
      }

      const idx = cartItems.findIndex((p) => p.id === item.id);
      if (idx > -1) {
        // Cek apakah penambahan melebihi stok
        if (cartItems[idx].qty + 1 > productData.stock) {
          Swal.fire({
            icon: "error",
            title: "Stok Tidak Mencukupi",
            text: "Jumlah produk di keranjang melebihi stok yang tersedia",
            confirmButtonColor: "#328E6E",
          });
          return;
        }
        cartItems[idx].qty += 1;
      } else {
        const newItem = {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          qty: 1
        };
        cartItems.push(newItem);
      }

      await setDoc(cartRef, { items: cartItems }, { merge: true });
      
      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Produk berhasil ditambahkan ke keranjang",
        confirmButtonColor: "#328E6E",
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Terjadi kesalahan saat menambahkan produk ke keranjang",
        confirmButtonColor: "#328E6E",
      });
    }
  };

  return (
    <div className="bg-[#E1EEBC] min-h-screen py-12">
      <section className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-extrabold text-[#328E6E] mb-10 text-center">Wishlist Saya</h1>
        {items.length === 0 ? (
          <div className="text-center text-[#67AE6E]">Wishlist Anda kosong.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {items.map(item => {
              const productData = products[item.id] || {};
              const stock = productData.stock || 0;
              
              return (
                <div key={item.id} className="bg-white rounded-lg shadow p-6 flex flex-col items-center hover:shadow-lg transition-shadow duration-200">
                  <Link to={`/product/${item.id}`} className="block">
                    <img 
                      src={item.image || "/vite.svg"} 
                      alt={item.name} 
                      className="w-24 h-24 object-contain mb-4 hover:opacity-90 transition-opacity cursor-pointer" 
                    />
                  </Link>
                  <Link to={`/product/${item.id}`} className="block">
                    <h2 className="font-bold text-lg text-[#328E6E] mb-2 text-center hover:text-[#67AE6E] transition-colors cursor-pointer">
                      {item.name}
                    </h2>
                  </Link>
                  <p 
                    className="text-[#67AE6E] mb-4 text-center line-clamp-2 overflow-hidden text-sm"
                    title={productData.description || "Tidak ada deskripsi"}
                  >
                    {productData.description || "Tidak ada deskripsi"}
                  </p>
                  <div className="font-semibold text-[#67AE6E] text-lg mb-4">Rp{item.price.toLocaleString()}</div>
                  <div className="text-sm text-gray-500 mb-4">Stok: {stock}</div>
                  <button 
                    onClick={() => handleAddToCart(item)} 
                    className="px-4 py-2 bg-[#328E6E] text-white rounded hover:bg-[#67AE6E] transition font-semibold w-full mb-2"
                    disabled={stock <= 0}
                  >
                    {stock <= 0 ? "Stok Habis" : "Tambah ke Keranjang"}
                  </button>
                  <Link 
                    to={`/product/${item.id}`}
                    className="px-4 py-2 bg-[#67AE6E] text-white rounded hover:bg-[#328E6E] transition font-semibold w-full mb-2 text-center"
                  >
                    Lihat Detail
                  </Link>
                  <button onClick={() => handleRemove(item.id)} className="px-4 py-2 bg-gray-200 text-[#328E6E] rounded hover:bg-red-100 transition font-semibold w-full">Hapus</button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Wishlist;
