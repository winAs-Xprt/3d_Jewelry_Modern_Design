import { useState, useEffect } from "react";
import { Search, Heart, ShoppingCart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "wouter";

// LocalStorage Keys
const CART_KEY = "jewelry-cart";
const WISHLIST_KEY = "jewelry-wishlist";

// Cart Item Type
interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  selectedVariant: string | null;
  addedAt: number;
}

// Wishlist Item Type
interface WishlistItem {
  id: number;
  productId: number;
  addedAt: number;
}

// LocalStorage Helper Functions
const getCartFromStorage = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading cart:", error);
    return [];
  }
};

const getWishlistFromStorage = (): WishlistItem[] => {
  try {
    const stored = localStorage.getItem(WISHLIST_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading wishlist:", error);
    return [];
  }
};

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [location, setLocation] = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Load cart and wishlist counts
  useEffect(() => {
    const loadCounts = () => {
      const cart = getCartFromStorage();
      const wishlist = getWishlistFromStorage();
      
      const totalCartItems = cart.reduce((total, item) => total + item.quantity, 0);
      setCartCount(totalCartItems);
      setWishlistCount(wishlist.length);
    };

    loadCounts();

    // Listen for cart/wishlist updates
    window.addEventListener('cartUpdated', loadCounts);
    window.addEventListener('wishlistUpdated', loadCounts);

    return () => {
      window.removeEventListener('cartUpdated', loadCounts);
      window.removeEventListener('wishlistUpdated', loadCounts);
    };
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
  ];

  // ✅ Search functionality - filter products as user types
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      import("@/lib/products").then(({ mockProducts }) => {
        const filtered = mockProducts.filter(product => 
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered.slice(0, 5));
        setShowSearchDropdown(true);
      });
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  }, [searchQuery]);

  // ✅ Handle search submission
  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (searchQuery.trim()) {
      setLocation(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setShowSearchDropdown(false);
      setMobileMenuOpen(false);
    }
  };

  // ✅ Handle clicking on a search result
  const handleResultClick = (productId: number) => {
    setLocation(`/product-details/${productId}`);
    setSearchQuery("");
    setShowSearchDropdown(false);
    setMobileMenuOpen(false);
  };

  // ✅ Toggle cart sidebar
  const toggleCart = () => {
    window.dispatchEvent(new Event('toggleCart'));
  };

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.search-container')) {
        setShowSearchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/">
                <h1 className="text-2xl font-playfair font-bold text-gold cursor-pointer hover:text-yellow-600 transition-colors">
                  Patsoft Diamonds
                </h1>
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                  >
                    <span
                      className={`${
                        location === link.href 
                          ? "text-gold font-semibold" 
                          : "text-gray-700 hover:text-gold"
                      } transition-colors font-medium cursor-pointer`}
                    >
                      {link.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            
            {/* Search and Cart */}
            <div className="flex items-center space-x-4">
              {/* ✅ Desktop Search with Dropdown */}
              <div className="hidden md:block relative search-container">
                <form onSubmit={handleSearch}>
                  <Input
                    type="text"
                    placeholder="Search jewelry..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64 pr-10 rounded-full border-gray-300 focus:ring-2 focus:ring-gold focus:border-transparent"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-3 text-gray-400 hover:text-gold transition-colors"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>

                {/* ✅ Search Results Dropdown */}
                {showSearchDropdown && searchResults.length > 0 && (
                  <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 max-h-96 overflow-y-auto z-50">
                    {searchResults.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => handleResultClick(product.id)}
                        className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                      >
                        <img
                          src={product.images?.[0]?.imageURL || product.image}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div className="ml-3 flex-1">
                          <p className="text-sm font-medium text-gray-900 line-clamp-1">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500">{product.category}</p>
                        </div>
                        <p className="text-sm font-bold text-gold">
                          ₹{parseFloat(product.price).toLocaleString()}
                        </p>
                      </div>
                    ))}
                    <button
                      onClick={handleSearch}
                      className="w-full p-3 text-center text-sm text-gold hover:bg-gray-50 font-medium"
                    >
                      View all results for "{searchQuery}"
                    </button>
                  </div>
                )}

                {/* ✅ No Results Message */}
                {showSearchDropdown && searchQuery.trim() && searchResults.length === 0 && (
                  <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50">
                    <p className="text-sm text-gray-500 text-center">
                      No products found for "{searchQuery}"
                    </p>
                  </div>
                )}
              </div>
              
              <Link href="/wishlist">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-700 hover:text-gold transition-colors relative"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-gold text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                      {wishlistCount}
                    </span>
                  )}
                </Button>
              </Link>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleCart}
                className="text-gray-700 hover:text-gold transition-colors relative"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gold text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                    {cartCount}
                  </span>
                )}
              </Button>
              
              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden text-gray-700 hover:text-gold"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Navigation - FIXED OVERFLOW */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 absolute left-0 right-0 top-full shadow-lg">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 max-w-7xl mx-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                >
                  <span
                    className={`block px-3 py-2 font-medium transition-colors cursor-pointer ${
                      location === link.href 
                        ? "text-gold font-semibold" 
                        : "text-gray-700 hover:text-gold"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </span>
                </Link>
              ))}
              
              {/* ✅ Mobile Search */}
              <div className="px-3 py-2">
                <form onSubmit={handleSearch} className="relative">
                  <Input
                    type="text"
                    placeholder="Search jewelry..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-10 rounded-full border-gray-300 focus:ring-2 focus:ring-gold"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-3 text-gray-400 hover:text-gold"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>

                {/* ✅ Mobile Search Results */}
                {showSearchDropdown && searchResults.length > 0 && (
                  <div className="mt-2 bg-gray-50 rounded-lg max-h-64 overflow-y-auto">
                    {searchResults.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => handleResultClick(product.id)}
                        className="flex items-center p-2 hover:bg-white cursor-pointer border-b border-gray-200 last:border-b-0"
                      >
                        <img
                          src={product.images?.[0]?.imageURL || product.image}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded"
                        />
                        <div className="ml-2 flex-1">
                          <p className="text-xs font-medium text-gray-900 line-clamp-1">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-500">{product.category}</p>
                        </div>
                        <p className="text-xs font-bold text-gold">
                          ₹{parseFloat(product.price).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
