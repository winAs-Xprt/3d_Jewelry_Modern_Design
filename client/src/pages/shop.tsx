import { useState, useMemo, useEffect } from "react";
import { Heart, Star, Filter, Grid, List, X } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CartSidebar from "@/components/cart-sidebar";
import QuickViewModal from "@/components/quick-view-modal";
import { mockProducts } from "@/lib/products";
import { useToast } from "@/hooks/use-toast";

// Wishlist Item Type
interface WishlistItem {
  id: number;
  productId: number;
  addedAt: number;
}

// Cart Item Type
interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  selectedVariant: string | null;
  addedAt: number;
}

// LocalStorage Keys
const WISHLIST_KEY = "jewelry-wishlist";
const CART_KEY = "jewelry-cart";

// Wishlist LocalStorage Functions
const getWishlistFromStorage = (): WishlistItem[] => {
  try {
    const stored = localStorage.getItem(WISHLIST_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading wishlist:", error);
    return [];
  }
};

const saveWishlistToStorage = (wishlist: WishlistItem[]): void => {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    window.dispatchEvent(new Event('wishlistUpdated'));
  } catch (error) {
    console.error("Error saving wishlist:", error);
  }
};

// Cart LocalStorage Functions
const getCartFromStorage = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading cart:", error);
    return [];
  }
};

const saveCartToStorage = (cart: CartItem[]): void => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
  } catch (error) {
    console.error("Error saving cart:", error);
  }
};

const categories = [
  { name: "Fashion Jewelry", count: 120 },
  { name: "Fine Jewelry", count: 89 },
  { name: "Handmade", count: 156 },
  { name: "Bracelets", count: 2 },
  { name: "Earrings", count: 2 },
  { name: "Necklaces", count: 2 },
  { name: "Rings", count: 3 },
  { name: "Bangles", count: 1 },
];

const brands = [
  { name: "Gussets", count: 15 },
  { name: "Cartier", count: 23 },
  { name: "Bulgari", count: 18 },
  { name: "Chanel", count: 12 },
  { name: "Luxe brand", count: 34 },
];

const colors = [
  { name: "Rose Gold", color: "#b76e79", count: 10 },
  { name: "White", color: "#F5F5F5", count: 45 },
  { name: "Brown", color: "#8B4513", count: 18 },
  { name: "Silver", color: "#C0C0C0", count: 32 },
  { name: "Gold", color: "#D4AF37", count: 10 },
  { name: "Yellow Gold", color: "#D4AF37", count: 10 },
  { name: "White Gold", color: "#e8e8e8", count: 10 },
  { name: "Platinum", color: "#E5E4E2", count: 10 },
];

const sizes = [
  { name: "XS", count: 3 },
  { name: "S", count: 5 },
  { name: "M", count: 5 },
  { name: "L", count: 4 },
  { name: "XL", count: 2 },
  { name: "Small", count: 1 },
  { name: "Medium", count: 1 },
  { name: "Large", count: 1 },
  { name: "One Size", count: 1 },
  { name: "Adjustable", count: 1 },
];

export default function Shop() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 150000]);
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isAddingToCart, setIsAddingToCart] = useState<number | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const productsPerPage = 12;

  const { toast } = useToast();

  // Load wishlist on mount
  useEffect(() => {
    const items = getWishlistFromStorage();
    setWishlistItems(items);
  }, []);

  // Prevent body scroll when mobile filters are open
  useEffect(() => {
    if (showMobileFilters) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showMobileFilters]);

  const products = mockProducts;

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const price = parseFloat(product.price);
      const withinPriceRange = price >= priceRange[0] && price <= priceRange[1];
      
      const categoryMatch = selectedCategories.length === 0 || 
        selectedCategories.some(cat => product.category.toLowerCase().includes(cat.toLowerCase()));
      
      const colorMatch = selectedColors.length === 0 ||
        selectedColors.some(color => 
          product.variants?.some(v => v.toLowerCase().includes(color.toLowerCase()))
        );

      const sizeMatch = selectedSizes.length === 0 ||
        selectedSizes.some(size => product.prodSize?.includes(size));
      
      return withinPriceRange && categoryMatch && colorMatch && sizeMatch;
    });
  }, [products, priceRange, selectedCategories, selectedColors, selectedSizes]);

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return parseFloat(a.price) - parseFloat(b.price);
      case "price-high":
        return parseFloat(b.price) - parseFloat(a.price);
      case "name":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + productsPerPage);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
    setCurrentPage(1);
  };

  const handleQuickView = (product: typeof mockProducts[0]) => {
    window.dispatchEvent(new CustomEvent('openQuickView', { detail: product }));
  };

  const handleAddToCart = (product: typeof mockProducts[0]) => {
    setIsAddingToCart(product.id);
    
    const cart = getCartFromStorage();
    const existingItem = cart.find((item) => 
      item.productId === product.id && item.selectedVariant === (product.variants?.[0] || null)
    );

    if (existingItem) {
      existingItem.quantity += 1;
      saveCartToStorage(cart);
    } else {
      const newItem: CartItem = {
        id: Date.now(),
        productId: product.id,
        quantity: 1,
        selectedVariant: product.variants?.[0] || null,
        addedAt: Date.now(),
      };
      saveCartToStorage([...cart, newItem]);
    }
    
    setTimeout(() => {
      setIsAddingToCart(null);
      toast({
        title: "Added to Cart",
        description: `${product.name} has been added to your cart.`,
      });
    }, 500);
  };

  const handleWishlistToggle = (product: typeof mockProducts[0]) => {
    const isInWishlist = wishlistItems.some(item => item.productId === product.id);
    
    if (isInWishlist) {
      const wishlistItem = wishlistItems.find(item => item.productId === product.id);
      if (wishlistItem) {
        const updatedWishlist = wishlistItems.filter(item => item.id !== wishlistItem.id);
        setWishlistItems(updatedWishlist);
        saveWishlistToStorage(updatedWishlist);
        
        toast({
          title: "Removed from Wishlist",
          description: `${product.name} has been removed from your wishlist.`,
        });
      }
    } else {
      const newItem: WishlistItem = {
        id: Date.now(),
        productId: product.id,
        addedAt: Date.now(),
      };
      const updatedWishlist = [...wishlistItems, newItem];
      setWishlistItems(updatedWishlist);
      saveWishlistToStorage(updatedWishlist);
      
      toast({
        title: "Added to Wishlist",
        description: `${product.name} has been added to your wishlist.`,
      });
    }
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setPriceRange([0, 150000]);
  };

  // Filter Sidebar Component (Reusable for desktop and mobile)
  const FilterSidebar = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base sm:text-lg font-semibold flex items-center">
          <Filter className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
          Filters
        </h3>
        {showMobileFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMobileFilters(false)}
            className="lg:hidden"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Categories</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {categories.map((category) => (
            <label key={category.name} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.name)}
                onChange={() => handleCategoryToggle(category.name)}
                className="rounded border-gray-300 text-gold focus:ring-gold"
              />
              <span className="ml-2 text-xs sm:text-sm text-gray-700">{category.name}</span>
              <span className="ml-auto text-xs text-gray-500">({category.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Price (₹)</h4>
        <div className="space-y-3">
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            max={150000}
            step={1000}
            className="w-full"
          />
          <div className="flex items-center space-x-2">
            <Input
              type="number"
              value={priceRange[0]}
              onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
              className="w-20 sm:w-24 h-8 text-xs"
              placeholder="Min"
            />
            <span className="text-xs sm:text-sm">-</span>
            <Input
              type="number"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 150000])}
              className="w-20 sm:w-24 h-8 text-xs"
              placeholder="Max"
            />
          </div>
          <Button 
            size="sm" 
            className="w-full bg-gold text-white hover:bg-yellow-600 text-xs sm:text-sm"
            onClick={() => setCurrentPage(1)}
          >
            FILTER
          </Button>
        </div>
      </div>

      {/* Brand */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Brand</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {brands.map((brand) => (
            <label key={brand.name} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.name)}
                onChange={() => setSelectedBrands(prev => 
                  prev.includes(brand.name) 
                    ? prev.filter(b => b !== brand.name)
                    : [...prev, brand.name]
                )}
                className="rounded border-gray-300 text-gold focus:ring-gold"
              />
              <span className="ml-2 text-xs sm:text-sm text-gray-700">{brand.name}</span>
              <span className="ml-auto text-xs text-gray-500">({brand.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Color</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {colors.map((color) => (
            <label key={color.name} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={selectedColors.includes(color.name)}
                onChange={() => {
                  setSelectedColors(prev => 
                    prev.includes(color.name) 
                      ? prev.filter(c => c !== color.name)
                      : [...prev, color.name]
                  );
                  setCurrentPage(1);
                }}
                className="rounded border-gray-300 text-gold focus:ring-gold"
              />
              <div 
                className="ml-2 w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: color.color }}
              ></div>
              <span className="ml-2 text-xs sm:text-sm text-gray-700">{color.name}</span>
              <span className="ml-auto text-xs text-gray-500">({color.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Size */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Size</h4>
        <div className="grid grid-cols-3 gap-2">
          {sizes.map((size) => (
            <Button
              key={size.name}
              variant={selectedSizes.includes(size.name) ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setSelectedSizes(prev => 
                  prev.includes(size.name) 
                    ? prev.filter(s => s !== size.name)
                    : [...prev, size.name]
                );
                setCurrentPage(1);
              }}
              className={`h-7 sm:h-8 text-[10px] sm:text-xs ${selectedSizes.includes(size.name) ? 'bg-gold text-white' : ''}`}
            >
              {size.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Clear Filters */}
      <Button
        variant="outline"
        size="sm"
        onClick={clearAllFilters}
        className="w-full mb-4 text-xs sm:text-sm"
      >
        Clear All Filters
      </Button>

      {/* Promo Banner - Hidden on mobile modal */}
      <div className="bg-gradient-to-br from-rose-100 to-amber-50 rounded-lg p-3 sm:p-4 text-center hidden lg:block">
        <h4 className="font-playfair font-bold text-gray-900 mb-2 text-sm sm:text-base">Jewelry Collection</h4>
        <p className="text-xs sm:text-sm text-gray-600 mb-3">Discover our finest pieces</p>
        <Button size="sm" className="bg-gold text-white hover:bg-yellow-600 text-xs">
          Shop Now
        </Button>
        <div className="mt-3">
          <img 
            src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" 
            alt="Jewelry Collection" 
            className="w-full h-20 sm:h-24 object-cover rounded"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white w-full overflow-x-hidden">
      <Navbar />
      
      {/* Breadcrumb */}
      <div className="bg-gray-50 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
            <Link href="/">
              <span className="hover:text-gold cursor-pointer transition-colors font-medium">Home</span>
            </Link>
            <span>/</span>
            <span className="text-gold font-medium">Shop</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {/* Desktop Filters Sidebar */}
          <div className="hidden lg:block lg:col-span-1">
            <FilterSidebar />
          </div>

          {/* Products Section */}
          <div className="lg:col-span-3">
            {/* Mobile Filter Button & Controls */}
            <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6">
              <div className="flex items-center justify-between sm:justify-start space-x-2 sm:space-x-4">
                {/* Mobile Filter Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowMobileFilters(true)}
                  className="lg:hidden flex items-center space-x-2 text-xs sm:text-sm"
                >
                  <Filter className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>Filters</span>
                </Button>
                
                <span className="text-xs sm:text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(startIndex + productsPerPage, sortedProducts.length)} of {sortedProducts.length}
                </span>
              </div>
              
              <div className="flex items-center justify-between sm:justify-end space-x-2 sm:space-x-4">
                {/* Sort Dropdown */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs sm:text-sm text-gray-600 hidden sm:inline">Sort by:</span>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-32 sm:w-40 h-8 sm:h-10 text-xs sm:text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Relevance</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="name">Name A-Z</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {/* View Mode Toggle - Hidden on mobile */}
                <div className="hidden sm:flex border border-gray-300 rounded">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="rounded-r-none h-8 w-8 p-0"
                  >
                    <Grid className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-l-none h-8 w-8 p-0"
                  >
                    <List className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* No Products Found */}
            {paginatedProducts.length === 0 ? (
              <div className="text-center py-12 sm:py-16">
                <p className="text-gray-500 text-base sm:text-lg mb-4">No products found matching your filters.</p>
                <Button 
                  className="bg-gold text-white hover:bg-yellow-600 text-sm sm:text-base"
                  onClick={clearAllFilters}
                >
                  Clear All Filters
                </Button>
              </div>
            ) : (
              /* Products Grid */
              <div className={`grid gap-3 sm:gap-4 md:gap-6 ${
                viewMode === "grid" 
                  ? "grid-cols-2 md:grid-cols-2 lg:grid-cols-3" 
                  : "grid-cols-1"
              }`}>
                {paginatedProducts.map((product) => {
                  const isInWishlist = wishlistItems.some(item => item.productId === product.id);
                  return (
                    <div 
                      key={product.id} 
                      className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group ${
                        viewMode === "list" ? "flex flex-col sm:flex-row" : ""
                      }`}
                    >
                      <div className={`relative ${viewMode === "list" ? "sm:w-48 flex-shrink-0" : ""}`}>
                        <Link href={`/product-details/${product.id}`} className="block">
                          <img 
                            src={product.images?.[0]?.imageURL || product.image}
                            alt={product.name}
                            className={`w-full object-cover transition-transform group-hover:scale-105 ${
                              viewMode === "list" ? "h-48 sm:h-full" : "h-40 sm:h-48 md:h-56 lg:h-64"
                            }`}
                          />
                        </Link>
                        
                        <div className="absolute top-1.5 sm:top-2 left-1.5 sm:left-2">
                          <span className="bg-red-600 text-white text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                            -{product.discountPercent || 15}% OFF
                          </span>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleWishlistToggle(product)}
                          className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 bg-white/80 backdrop-blur-sm p-1 sm:p-2 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                        >
                          <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isInWishlist ? 'fill-current text-red-500' : 'text-gray-600'}`} />
                        </Button>

                        <Button
                          onClick={() => handleQuickView(product)}
                          className="absolute bottom-1.5 sm:bottom-2 left-1.5 sm:left-2 right-1.5 sm:right-2 bg-gold text-white opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex"
                          size="sm"
                        >
                          Quick View
                        </Button>
                      </div>

                      <div className={`p-2 sm:p-3 md:p-4 ${viewMode === "list" ? "flex-1" : ""}`}>
                        <Link href={`/product-details/${product.id}`}>
                          <h3 className="font-medium text-gray-900 mb-1 sm:mb-2 line-clamp-2 hover:text-gold transition-colors cursor-pointer text-xs sm:text-sm md:text-base">
                            {product.name}
                          </h3>
                        </Link>
                        
                        <div className="flex items-center mb-1 sm:mb-2">
                          <div className="flex text-yellow-400 text-xs sm:text-sm">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${i < Math.floor(parseFloat(product.rating || "5")) ? 'fill-current' : ''}`} 
                              />
                            ))}
                          </div>
                          <span className="text-[10px] sm:text-xs text-gray-500 ml-1">({product.reviewCount})</span>
                        </div>

                        <div className="flex items-center justify-between mb-2 sm:mb-3">
                          <div>
                            <span className="text-sm sm:text-base md:text-lg font-bold text-gold">
                              ₹{parseFloat(product.price).toLocaleString()}
                            </span>
                            {product.originalPrice && (
                              <span className="text-[10px] sm:text-xs md:text-sm text-gray-500 line-through ml-1 sm:ml-2">
                                ₹{parseFloat(product.originalPrice).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>

                        {product.prodColor && product.prodColor.length > 0 && (
                          <div className="flex space-x-1 mb-2 sm:mb-3">
                            {product.prodColor.slice(0, 4).map((variant, index) => {
                              const variantColor = colors.find(c => 
                                c.name.toLowerCase() === variant.toLowerCase()
                              );
                              return (
                                <div
                                  key={index}
                                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-gray-300"
                                  style={{ 
                                    backgroundColor: variantColor?.color || '#D1D5DB' 
                                  }}
                                  title={variant}
                                />
                              );
                            })}
                            {product.prodColor.length > 4 && (
                              <span className="text-[10px] sm:text-xs text-gray-500">+{product.prodColor.length - 4}</span>
                            )}
                          </div>
                        )}

                        <Button
                          onClick={() => handleAddToCart(product)}
                          disabled={isAddingToCart === product.id}
                          className="w-full bg-gold text-white hover:bg-yellow-600 transition-colors text-xs sm:text-sm h-7 sm:h-9"
                        >
                          {isAddingToCart === product.id ? "Adding..." : "Add to Cart"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-1 sm:space-x-2 mt-6 sm:mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="h-7 w-7 sm:h-9 sm:w-9 p-0 text-xs sm:text-sm"
                >
                  ‹
                </Button>
                {[...Array(Math.min(5, totalPages))].map((_, index) => {
                  const pageNum = index + 1;
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-7 w-7 sm:h-9 sm:w-9 p-0 text-xs sm:text-sm ${currentPage === pageNum ? "bg-gold text-white" : ""}`}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="h-7 w-7 sm:h-9 sm:w-9 p-0 text-xs sm:text-sm"
                >
                  ›
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {showMobileFilters && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="fixed inset-y-0 left-0 w-full sm:w-80 bg-white z-50 overflow-y-auto lg:hidden">
            <div className="p-4">
              <FilterSidebar />
              <Button
                onClick={() => setShowMobileFilters(false)}
                className="w-full bg-gold text-white hover:bg-yellow-600 mt-4"
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}

      <Footer />
      <CartSidebar />
      <QuickViewModal />
    </div>
  );
}
