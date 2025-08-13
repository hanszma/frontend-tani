import React, { useState, useEffect } from "react";
import { collection, query, orderBy, getDocs, limit } from "firebase/firestore";
import { db } from "../utils/firebase.js"; // Pastikan path ini sesuai

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const q = query(
          collection(db, "blogs"),
          orderBy("createdAt", "desc"),
          limit(3)
        );
        const querySnapshot = await getDocs(q);
        const result = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBlogs(result);
      } catch (error) {
        console.error("Gagal memuat blog:", error);
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <div className="bg-[#E1EEBC] min-h-screen">
      {/* Carousel Section Full Width */}
      <div className="w-full flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] shadow">
        <Carousel />
      </div>

      {/* Fitur Section */}
      <div className="w-full flex justify-center mb-0">
        <section className="relative w-full px-0 py-20 bg-gradient-to-br from-[#E1EEBC] to-[#90C67C]">
          {/* Decorative Elements */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#67AE6E]/30 rounded-full blur-2xl z-0"></div>
          <div className="absolute -bottom-10 -right-10 w-52 h-52 bg-[#328E6E]/20 rounded-full blur-2xl z-0"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#90C67C]/30 rounded-full blur-3xl z-0"></div>

          {/* Section Header */}
          <div className="relative z-10 text-center mb-16">
            <h2 className="text-4xl font-extrabold text-[#328E6E] mb-4 tracking-tight">
              Layanan Kami
            </h2>
            <p className="text-[#67AE6E] max-w-2xl mx-auto text-lg">
              Kami menyediakan berbagai layanan untuk mendukung pertanian
              Indonesia yang lebih baik
            </p>
          </div>

          {/* Features Grid */}
          <div className="w-full max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            <FeatureCard
              title="Temukan Tanaman"
              desc="Berbagai jenis tanaman berkualitas untuk kebutuhan pertanian Anda"
            />
            <FeatureCard
              title="Temukan Informasi"
              desc="Artikel dan panduan lengkap seputar pertanian dan perkebunan"
            />
            <FeatureCard
              title="Temukan Perlengkapan"
              desc="Perlengkapan berkualitas untuk mendukung aktivitas pertanian Anda"
            />
            <FeatureCard
              title="Temukan Nutrisi"
              desc="Nutrisi dan pupuk berkualitas untuk hasil panen yang optimal"
            />
          </div>
        </section>
      </div>

      {/* New Product Carousel Section */}
      <div className="w-full flex justify-center mb-0">
        <section className="relative w-full px-0 py-16 bg-[#E1EEBC]">
          <div className="w-full px-5">
            <h2 className="text-3xl font-extrabold text-[#328E6E] mb-8 text-center tracking-tight max-w-7xl mx-auto">
              Produk Terbaru
            </h2>
            <NewProductCarousel />
          </div>
        </section>
      </div>

      {/* Blog Section */}
      <section className="w-full px-0 py-16 bg-[#67AE6E]">
        <div className="w-full max-w-7xl mx-auto px-5">
          <h2 className="text-3xl font-extrabold text-white mb-8 text-center tracking-tight">
            Artikel Terbaru
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loading ? (
              <p className="text-white text-center col-span-3">
                Memuat artikel...
              </p>
            ) : blogs && blogs.length > 0 ? (
              blogs.map((blog) => (
                <BlogCard
                  key={blog.id}
                  image={blog.image}
                  title={blog.title}
                  desc={blog.description?.slice(0, 100) + "..."}
                  link={`/blog/${blog.id}`}
                />
              ))
            ) : (
              <p className="text-white text-center col-span-3">
                Tidak ada artikel tersedia saat ini.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ title, desc }) {
  return (
    <div className="group bg-white rounded-xl shadow-md p-8 flex flex-col items-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <h3 className="font-bold text-xl mb-3 text-[#328E6E] group-hover:text-[#67AE6E] transition-colors duration-300">
        {title}
      </h3>
      <p className="text-[#67AE6E] text-center text-base leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

function Carousel() {
  const slides = [
    {
      image:
        "https://res.cloudinary.com/drejx00vu/image/upload/v1750086492/Petani-di-Indonesia-Feature_iqs75d.jpg",
      title: "Belanja Produk Pertanian",
      desc: "Temukan produk pertanian terbaik di TaniBersama.",
    },
    {
      image:
        "https://res.cloudinary.com/drejx00vu/image/upload/v1750086478/42902d_c347a460d92a4fd0a7cdaafb6d8a2b3c_mv2_wotgsk.png",
      title: "Tentang TaniBersama",
      desc: "Tentang TaniBersama, platform pertanian terintegrasi.",
    },
    {
      image:
        "https://res.cloudinary.com/drejx00vu/image/upload/v1750086422/Screenshot-2024-10-01-102757-768x512_ukbmlp.png",
      title: "Tips & Edukasi",
      desc: "Dapatkan tips dan edukasi pertanian terbaru.",
    },
  ];
  const [current, setCurrent] = React.useState(0);
  const prevSlide = () =>
    setCurrent((current - 1 + slides.length) % slides.length);
  const nextSlide = () => setCurrent((current + 1) % slides.length);
  React.useEffect(() => {
    const timer = setInterval(nextSlide, 4000);
    return () => clearInterval(timer);
  }, [current]);
  return (
    <div className="relative w-screen h-screen flex flex-col md:flex-row justify-center items-center overflow-hidden">
      {/* Panah kiri */}
      <div className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 bg-[#E1EEBC] hover:bg-[#90C67C] text-[#328E6E] rounded-full p-2 shadow hidden md:block">
        <button
          onClick={prevSlide}
          className="bg-white/80 hover:bg-white text-[#328E6E] rounded-full p-2 shadow"
          aria-label="Sebelumnya"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
      </div>
      {/* Konten Carousel */}
      <div className="absolute inset-0 w-full h-full">
        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full">
          <img
            src={slides[current].image}
            alt={slides[current].title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        {/* Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 md:px-8 text-white">
          <h3 className="text-2xl md:text-4xl font-bold mb-4 text-center">
            {slides[current].title}
          </h3>
          <p className="text-base md:text-lg mb-6 text-center max-w-2xl">
            {slides[current].desc}
          </p>
          <a
            href={current === 0 ? "/shop" : current === 1 ? "/about" : "/blog"}
            className="inline-block px-8 py-3 bg-[#328E6E] text-white rounded-lg font-semibold shadow hover:bg-[#67AE6E] transition-all duration-200"
          >
            {current === 0
              ? "Belanja Sekarang"
              : current === 1
              ? "Tentang TaniBersama"
              : "Baca Artikel"}
          </a>
        </div>
      </div>
      {/* Panah kanan */}
      <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 bg-[#E1EEBC] hover:bg-[#90C67C] text-[#328E6E] rounded-full p-2 shadow hidden md:block">
        <button
          onClick={nextSlide}
          className="bg-white/80 hover:bg-white text-[#328E6E] rounded-full p-2 shadow"
          aria-label="Berikutnya"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
      {/* Indikator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
        {slides.map((_, idx) => (
          <span
            key={idx}
            className={`w-3 h-3 rounded-full ${
              idx === current ? "bg-white" : "bg-white/50"
            }`}
          ></span>
        ))}
      </div>
    </div>
  );
}

function NewProductCarousel() {
  const [products, setProducts] = React.useState([]);
  const [current, setCurrent] = React.useState(0);
  const [visible, setVisible] = React.useState(4);

  // Responsif: update jumlah produk yang tampil sesuai lebar layar
  React.useEffect(() => {
    function handleResize() {
      if (window.innerWidth < 640) {
        setVisible(1);
      } else if (window.innerWidth < 1024) {
        setVisible(2);
      } else {
        setVisible(4);
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(products.length - visible, 0);
  const prev = () => setCurrent((prev) => (prev - 1 < 0 ? maxIndex : prev - 1));
  const next = () => setCurrent((prev) => (prev + 1 > maxIndex ? 0 : prev + 1));

  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const result = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProducts(result);
      } catch (error) {
        console.error("Gagal memuat produk:", error);
      }
    };

    fetchProducts();
  }, []);

  React.useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [current, products.length]);

  return (
    <div className="relative px-2 sm:px-6 md:px-16 lg:px-32">
      {/* Panah kiri */}
      <button
        onClick={prev}
        className="absolute left-2 sm:left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 bg-[#E1EEBC] hover:bg-[#90C67C] text-[#328E6E] rounded-full p-2 shadow hidden sm:block"
        aria-label="Sebelumnya"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      {/* Carousel produk responsif */}
      <div className="overflow-hidden w-full">
        <div
          className="flex min-w-0 transition-transform duration-500 gap-4 sm:gap-6"
          style={{ transform: `translateX(-${current * (100 / visible)}%)` }}
        >
          {products.map((p, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl shadow-md flex flex-col items-center p-4 sm:p-6 border border-[#90C67C] hover:shadow-lg transition-all duration-200 min-w-0 flex-shrink-0"
              style={{
                flex: `0 0 calc(${100 / visible}% - 12px)`,
                width: `calc(${100 / visible}% - 12px)`,
              }}
            >
              <img
                src={p.photo}
                alt={p.name}
                className="w-24 h-24 sm:w-32 sm:h-32 object-cover mb-4 rounded-lg"
              />
              <h3 className="font-semibold text-base sm:text-lg text-[#328E6E] mb-2 text-center line-clamp-2">
                {p.name}
              </h3>
              <p className="text-[#67AE6E] font-bold mb-4">
                Rp {p.price.toLocaleString("id-ID")}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Panah kanan */}
      <button
        onClick={next}
        className="absolute right-2 sm:right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 bg-[#E1EEBC] hover:bg-[#90C67C] text-[#328E6E] rounded-full p-2 shadow hidden sm:block"
        aria-label="Berikutnya"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dot navigation for mobile */}
      {visible === 1 && (
        <div className="flex justify-center mt-4 gap-2 sm:hidden">
          {Array.from({
            length: Math.max(products.length - visible + 1, 1),
          }).map((_, i) => (
            <button
              key={i}
              className={`w-2 h-2 rounded-full ${
                i === current ? "bg-[#328E6E]" : "bg-[#E1EEBC]"
              }`}
              onClick={() => setCurrent(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BlogCard({ image, title, desc, link }) {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col">
      <img src={image} alt={title} className="w-full h-48 object-cover" />
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-semibold text-lg text-[#328E6E] mb-2">{title}</h3>
        <p className="text-[#67AE6E] mb-4 flex-1">{desc}</p>
        <a
          href={link}
          className="inline-block mt-auto px-4 py-2 bg-[#328E6E] text-white rounded-lg font-semibold shadow hover:bg-[#67AE6E] transition-all duration-200 text-center"
        >
          Baca Selengkapnya
        </a>
      </div>
    </div>
  );
}

export default Home;
