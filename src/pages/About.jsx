import React from "react";

function About() {
  return (
    <div className="bg-[#E1EEBC] min-h-screen">
      {/* Hero Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] flex justify-center bg-gradient-to-br from-[#328E6E] to-[#67AE6E] py-20">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Tentang TaniBersama
          </h1>
          <p className="text-white/90 text-lg md:text-xl max-w-3xl mx-auto">
            Platform pertanian modern yang menghubungkan petani, pembeli, dan penggemar pertanian di seluruh Indonesia
          </p>
        </div>
      </div>

      {/* Visi Misi Section */}
      <section className="py-16">
        <div className="w-full max-w-7xl mx-auto px-5">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-[#328E6E] mb-6">Visi Kami</h2>
              <p className="text-[#67AE6E] text-lg leading-relaxed">
                Menjadi platform terdepan yang mendukung kemajuan pertanian Indonesia melalui teknologi dan inovasi, 
                menghubungkan petani dengan pasar yang lebih luas, dan berkontribusi pada ketahanan pangan nasional.
              </p>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-[#328E6E] mb-6">Misi Kami</h2>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <span className="text-[#90C67C] mr-3">•</span>
                  <p className="text-[#67AE6E] text-lg">Memberdayakan petani dengan akses ke teknologi dan informasi modern</p>
                </li>
                <li className="flex items-start">
                  <span className="text-[#90C67C] mr-3">•</span>
                  <p className="text-[#67AE6E] text-lg">Menciptakan ekosistem pertanian yang berkelanjutan dan ramah lingkungan</p>
                </li>
                <li className="flex items-start">
                  <span className="text-[#90C67C] mr-3">•</span>
                  <p className="text-[#67AE6E] text-lg">Membangun jaringan yang kuat antara petani, pembeli, dan stakeholder pertanian</p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Nilai-Nilai Section */}
      <section className="py-16 bg-gradient-to-br from-[#E1EEBC] to-[#90C67C]">
        <div className="w-full max-w-7xl mx-auto px-5">
          <h2 className="text-3xl font-bold text-[#328E6E] mb-12 text-center">Nilai-Nilai Kami</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-[#328E6E] mb-4">Inovasi</h3>
              <p className="text-[#67AE6E]">
                Terus berinovasi dalam teknologi dan metode pertanian untuk meningkatkan efisiensi dan hasil panen
              </p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-[#328E6E] mb-4">Keberlanjutan</h3>
              <p className="text-[#67AE6E]">
                Mendorong praktik pertanian yang berkelanjutan dan ramah lingkungan untuk masa depan yang lebih baik
              </p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-[#328E6E] mb-4">Kolaborasi</h3>
              <p className="text-[#67AE6E]">
                Membangun kerjasama yang kuat antara semua pihak dalam ekosistem pertanian
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="w-full max-w-7xl mx-auto px-5 text-center">
          <h2 className="text-3xl font-bold text-[#328E6E] mb-6">Bergabung Bersama Kami</h2>
          <p className="text-[#67AE6E] text-lg mb-8 max-w-2xl mx-auto">
            Mari bersama-sama membangun masa depan pertanian Indonesia yang lebih baik
          </p>
          <div className="flex justify-center gap-4">
            <a
              href="/register"
              className="px-8 py-3 bg-[#328E6E] text-white rounded-lg font-semibold shadow hover:bg-[#67AE6E] transition-all duration-200"
            >
              Daftar Sekarang
            </a>
            <a
              href="/contact"
              className="px-8 py-3 bg-[#67AE6E] text-white rounded-lg font-semibold shadow hover:bg-[#90C67C] transition-all duration-200"
            >
              Hubungi Kami
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProfileCard({ name, role, img }) {
  return (
    <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center hover:shadow-lg transition-shadow duration-200">
      <img
        src={img}
        alt={name}
        className="w-20 h-20 rounded-full object-cover mb-4 border-4 border-green-200"
      />
      <h3 className="font-semibold text-lg text-green-800 mb-1">{name}</h3>
      <p className="text-gray-600 text-sm">{role}</p>
    </div>
  );
}

export default About;
