import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import Swal from "sweetalert2";
import useAuth from "../hooks/useAuth";

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const productDoc = await getDoc(doc(db, "products", id));
        if (productDoc.exists()) {
          setProduct({ id: productDoc.id, ...productDoc.data() });
        } else {
          setError("Produk tidak ditemukan");
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError("Gagal memuat detail produk");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleAddToCart = async () => {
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

    if (quantity > product.stock) {
      Swal.fire({
        icon: "error",
        title: "Stok Tidak Mencukupi",
        text: `Stok tersedia hanya ${product.stock} unit`,
        timer: 2000,
        showConfirmButton: false,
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

      const idx = cartItems.findIndex((item) => item.id === product.id);
      if (idx > -1) {
        // Cek apakah penambahan melebihi stok
        if (cartItems[idx].qty + quantity > product.stock) {
          Swal.fire({
            icon: "error",
            title: "Stok Tidak Mencukupi",
            text: "Jumlah produk di keranjang melebihi stok yang tersedia",
            timer: 2000,
            showConfirmButton: false,
          });
          return;
        }
        cartItems[idx].qty += quantity;
      } else {
        const newItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.photo,
          qty: quantity,
        };
        cartItems.push(newItem);
      }

      await setDoc(cartRef, { items: cartItems }, { merge: true });

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `${quantity} ${product.name} ditambahkan ke keranjang.`,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: `Gagal menambahkan produk ke keranjang: ${error.message}`,
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#328E6E] mx-auto mb-4"></div>
          <p className="text-[#67AE6E] text-lg">Memuat detail produk...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-[#E1EEBC] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error || "Produk tidak ditemukan"}
          </div>
          <button
            onClick={() => navigate("/shop")}
            className="bg-[#328E6E] text-white px-6 py-2 rounded-lg hover:bg-[#67AE6E] transition-colors"
          >
            Kembali ke Toko
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#E1EEBC] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-[#67AE6E]">
            <li>
              <button
                onClick={() => navigate("/shop")}
                className="hover:text-[#328E6E] transition-colors"
              >
                Toko
              </button>
            </li>
            <li>
              <span className="mx-2">/</span>
            </li>
            <li>
              <button
                onClick={() => navigate(`/shop?category=${product.category}`)}
                className="hover:text-[#328E6E] transition-colors"
              >
                {product.category}
              </button>
            </li>
            <li>
              <span className="mx-2">/</span>
            </li>
            <li className="text-[#328E6E] font-medium">{product.name}</li>
          </ol>
        </nav>

        {/* Product Detail */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Product Image */}
            <div className="space-y-4">
              <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
                <img
                  src={product.photo}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/placeholder-image.jpg";
                  }}
                />
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-[#328E6E] mb-2">
                  {product.name}
                </h1>
                <p className="text-2xl font-bold text-[#67AE6E]">
                  Rp {product.price.toLocaleString("id-ID")}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#328E6E] mb-2">
                  Deskripsi Produk
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {product.description || "Tidak ada deskripsi produk"}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Kategori:</span>
                  <span className="font-medium text-[#328E6E]">{product.category}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Stok:</span>
                  <span className={`font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.stock > 0 ? `${product.stock} unit tersedia` : 'Stok habis'}
                  </span>
                </div>

                {product.stock > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-600">Jumlah:</span>
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button
                          onClick={() => handleQuantityChange(quantity - 1)}
                          disabled={quantity <= 1}
                          className="px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          -
                        </button>
                        <span className="px-4 py-1 border-x border-gray-300 min-w-[60px] text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Total Harga:</span>
                      <span className="text-xl font-bold text-[#67AE6E]">
                        Rp {(product.price * quantity).toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className="w-full bg-[#328E6E] text-white py-3 px-6 rounded-lg font-semibold hover:bg-[#67AE6E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {product.stock <= 0 ? "Stok Habis" : "Tambah ke Keranjang"}
                </button>
                
                <button
                  onClick={() => navigate("/shop")}
                  className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Kembali ke Toko
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail; 