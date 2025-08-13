import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import useAuth from "../hooks/useAuth";
import { auth, db } from "../utils/firebase";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

function Navbar() {
  const { user, userRole } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <nav className="bg-[#fdfdfd] shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold text-[#328E6E]">
              TaniBersama
            </Link>
          </div>
          {/* Hamburger button for mobile */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-[#328E6E] focus:outline-none"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
          {/* Desktop menu */}
          <div className="hidden md:flex space-x-8">
            <Link
              to="/"
              className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
            >
              Home
            </Link>
            <Link
              to="/about"
              className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
            >
              About
            </Link>
            <Link
              to="/shop"
              className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
            >
              Shop
            </Link>
            <Link
              to="/blog"
              className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
            >
              Blog
            </Link>
            <Link
              to="/contact"
              className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
            >
              Contact
            </Link>
            {user && userRole === "admin" && (
              <>
                <Link
                  to="/admin"
                  className="text-[#328E6E] font-bold hover:underline transition"
                >
                  Dashboard Admin
                </Link>
                <Link
                  to="/transactions"
                  className="text-[#328E6E] font-bold hover:underline transition"
                >
                  Transaksi
                </Link>
              </>
            )}
            {user && userRole === "customer" && (
              <Link
                to="/my-orders"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
              >
                Pesanan Saya
              </Link>
            )}
            {user && (
              <Link
                to="/profile"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
              >
                Profil
              </Link>
            )}
          </div>
          {/* Desktop right menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user && userRole === "customer" && (
              <>
                <Link
                  to="/wishlist"
                  className="px-4 py-2 bg-[#90C67C] text-[#328E6E] rounded hover:bg-[#67AE6E] hover:text-white transition font-semibold"
                  aria-label="Wishlist"
                >
                  Wishlist
                </Link>
                <Link
                  to="/cart"
                  className="px-4 py-2 bg-[#90C67C] text-[#328E6E] rounded hover:bg-[#67AE6E] hover:text-white transition font-semibold"
                  aria-label="Cart"
                >
                  Cart
                </Link>
              </>
            )}
            {!user && (
              <Link
                to="/login"
                className="px-4 py-2 bg-[#328E6E] text-white rounded hover:bg-[#67AE6E] transition font-semibold"
                aria-label="Login"
              >
                Login
              </Link>
            )}
            {user && (
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-[#328E6E] text-white rounded hover:bg-[#67AE6E] transition font-semibold"
                aria-label="Logout"
              >
                Logout
              </button>
            )}
          </div>
        </div>
        {/* Mobile menu overlay */}
        {isMenuOpen && (
          <div className="md:hidden absolute left-0 right-0 bg-[#fdfdfd] shadow-lg rounded-b-lg px-4 py-4 z-40 animate-fade-in">
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/about"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <Link
                to="/shop"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                onClick={() => setIsMenuOpen(false)}
              >
                Shop
              </Link>
              <Link
                to="/blog"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                onClick={() => setIsMenuOpen(false)}
              >
                Blog
              </Link>
              <Link
                to="/contact"
                className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>
              {user && userRole === "admin" && (
                <>
                  <Link
                    to="/admin"
                    className="text-[#328E6E] font-bold hover:underline transition"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard Admin
                  </Link>
                  <Link
                    to="/transactions"
                    className="text-[#328E6E] font-bold hover:underline transition"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Transaksi
                  </Link>
                </>
              )}
              {user && userRole === "customer" && (
                <Link
                  to="/my-orders"
                  className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Pesanan Saya
                </Link>
              )}
              {user && (
                <Link
                  to="/profile"
                  className="text-[#67AE6E] hover:text-[#328E6E] font-medium transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profil
                </Link>
              )}
              {user && userRole === "customer" && (
                <>
                  <Link
                    to="/wishlist"
                    className="px-4 py-2 bg-[#90C67C] text-[#328E6E] rounded hover:bg-[#67AE6E] hover:text-white transition font-semibold"
                    aria-label="Wishlist"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Wishlist
                  </Link>
                  <Link
                    to="/cart"
                    className="px-4 py-2 bg-[#90C67C] text-[#328E6E] rounded hover:bg-[#67AE6E] hover:text-white transition font-semibold"
                    aria-label="Cart"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Cart
                  </Link>
                </>
              )}
              {!user && (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-[#328E6E] text-white rounded hover:bg-[#67AE6E] transition font-semibold"
                  aria-label="Login"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
              )}
              {user && (
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="px-4 py-2 bg-[#328E6E] text-white rounded hover:bg-[#67AE6E] transition font-semibold"
                  aria-label="Logout"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
