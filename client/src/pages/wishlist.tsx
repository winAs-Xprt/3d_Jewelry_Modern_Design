import { useState, useEffect } from "react";
import { Heart, Star, ShoppingCart, Trash2, X } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CartSidebar from "@/components/cart-sidebar";
import { mockProducts, type Product } from "@/lib/products";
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

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState<number | null>(null);
  const { toast } = useToast();

  // Load wishlist from localStorage on mount
  useEffect(() => {
    const loadWishlist = () => {
      const items = getWishlistFromStorage();
      setWishlistItems(items);
      setIsLoading(false);
    };
    loadWishlist();
  }, []);

  // Get products that are in wishlist
  const wishlistProducts = mockProducts.filter(product => 
    wishlistItems.some(item => item.productId === product.id)
  );

  // Add to Cart Handler
  const handleAddToCart = (product: Product) => {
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

  // Remove from Wishlist Handler
  const handleRemoveFromWishlist = (product: Product) => {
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
  };

  // Add All to Cart Handler
  const handleAddAllToCart = () => {
    setIsAddingToCart(-1);
    
    const cart = getCartFromStorage();
    
    wishlistProducts.forEach(product => {
      const existingItem = cart.find((item) => 
        item.productId === product.id && item.selectedVariant === (product.variants?.[0] || null)
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        const newItem: CartItem = {
          id: Date.now() + product.id,
          productId: product.id,
          quantity: 1,
          selectedVariant: product.variants?.[0] || null,
          addedAt: Date.now(),
        };
        cart.push(newItem);
      }
    });
    
    saveCartToStorage(cart);
    
    setTimeout(() => {
      setIsAddingToCart(null);
      toast({
        title: "All Items Added",
        description: `${wishlistProducts.length} items added to cart.`,
      });
    }, 500);
  };

  // Clear Wishlist Handler
  const handleClearWishlist = () => {
    setWishlistItems([]);
    saveWishlistToStorage([]);
    
    toast({
      title: "Wishlist Cleared",
      description: "All items removed from wishlist.",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 w-full overflow-x-hidden">
      <Navbar />
      
      {/* Breadcrumb */}
      <div className="bg-white border-b py-3 sm:py-4">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
            <Link href="/">
              <span className="hover:text-gold cursor-pointer transition-colors font-medium">Home</span>
            </Link>
            <span>/</span>
            <span className="text-gold font-medium">Wishlist</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-playfair font-bold text-gray-900 mb-1 sm:mb-2">
              My Wishlist
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              {wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'} saved for later
            </p>
          </div>
          {wishlistProducts.length > 0 && (
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
              <Button
                onClick={handleAddAllToCart}
                disabled={isAddingToCart === -1}
                className="bg-gold text-white hover:bg-yellow-600 text-sm sm:text-base w-full sm:w-auto"
              >
                <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                {isAddingToCart === -1 ? "Adding..." : "Add All to Cart"}
              </Button>
              <Button
                variant="outline"
                onClick={handleClearWishlist}
                className="hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-sm sm:text-base w-full sm:w-auto"
              >
                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                Clear All
              </Button>
            </div>
          )}
        </div>

        {wishlistProducts.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 text-center py-12 sm:py-16 px-4">
            <div className="max-w-md mx-auto">
              <div className="bg-gray-100 rounded-full w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Heart className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
              </div>
              <h2 className="text-xl sm:text-2xl font-playfair font-bold text-gray-900 mb-2 sm:mb-3">
                Your Wishlist is Empty
              </h2>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                Explore our collection and save your favorite items to view them here later
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/shop">
                  <Button className="bg-gold text-white hover:bg-yellow-600 w-full sm:w-auto text-sm sm:text-base">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Start Shopping
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full sm:w-auto text-sm sm:text-base">
                    Browse Collection
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* Wishlist Grid */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {wishlistProducts.map((product) => {
              const currentPrice = parseFloat(product.price);
              const originalPrice = product.originalPrice 
                ? parseFloat(product.originalPrice) 
                : currentPrice * 1.2;
              const discount = product.discountPercent || 
                Math.round(((originalPrice - currentPrice) / originalPrice) * 100);

              return (
                <div 
                  key={product.id} 
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 group"
                >
                  <div className="relative">
                    <Link href={`/product-details/${product.id}`} className="block">
                      <div className="aspect-square overflow-hidden bg-gray-50">
                        <img 
                          src={product.images?.[0]?.imageURL || product.image}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    </Link>
                    
                    {/* Sale Badge */}
                    {discount > 0 && (
                      <div className="absolute top-1.5 sm:top-2 left-1.5 sm:left-2">
                        <Badge variant="destructive" className="bg-red-600 text-white font-semibold text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5">
                          -{discount}% OFF
                        </Badge>
                      </div>
                    )}

                    {/* Stock Status */}
                    {!product.inStock && (
                      <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2">
                        <Badge className="bg-gray-500 text-white text-[10px] sm:text-xs">
                          Out of Stock
                        </Badge>
                      </div>
                    )}

                    {/* Remove Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFromWishlist(product)}
                      className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 bg-white/90 backdrop-blur-sm p-1 sm:p-2 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-lg hover:bg-white"
                      title="Remove from wishlist"
                    >
                      <X className="h-3 w-3 sm:h-4 sm:w-4 text-red-500" />
                    </Button>
                  </div>

                  <div className="p-2 sm:p-3 md:p-4 space-y-1.5 sm:space-y-2 md:space-y-3">
                    {/* Category */}
                    <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide">
                      {product.category}
                    </p>

                    {/* Product Name */}
                    <Link href={`/product-details/${product.id}`}>
                      <h3 className="font-medium text-gray-900 line-clamp-2 hover:text-gold transition-colors cursor-pointer text-xs sm:text-sm md:text-base min-h-[2rem] sm:min-h-[2.5rem]">
                        {product.name}
                      </h3>
                    </Link>
                    
                    {/* Rating */}
                    <div className="flex items-center">
                      <div className="flex text-yellow-400 text-xs sm:text-sm">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-2 w-2 sm:h-3 sm:w-3 ${
                              i < Math.floor(parseFloat(product.rating || "5")) 
                                ? 'fill-current' 
                                : ''
                            }`} 
                          />
                        ))}
                      </div>
                      <span className="text-[10px] sm:text-xs text-gray-500 ml-1">
                        ({product.reviewCount})
                      </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <span className="text-sm sm:text-base md:text-xl font-bold text-gold">
                        ₹{currentPrice.toLocaleString()}
                      </span>
                      {originalPrice > currentPrice && (
                        <span className="text-[10px] sm:text-xs md:text-sm text-gray-500 line-through">
                          ₹{originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Color Variants */}
                    {product.prodColor && product.prodColor.length > 0 && (
                      <div className="flex items-center space-x-1">
                        <span className="text-[10px] sm:text-xs text-gray-600 mr-1">Colors:</span>
                        {product.prodColor.slice(0, 4).map((color, index) => {
                          const colorMap: Record<string, string> = {
                            "Yellow Gold": "#D4AF37",
                            "Gold": "#D4AF37",
                            "Rose Gold": "#b76e79",
                            "White Gold": "#e8e8e8",
                            "Platinum": "#E5E4E2",
                            "Silver": "#C0C0C0"
                          };
                          return (
                            <div
                              key={index}
                              className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border border-gray-300"
                              style={{ 
                                backgroundColor: colorMap[color] || '#D1D5DB'
                              }}
                              title={color}
                            />
                          );
                        })}
                        {product.prodColor.length > 4 && (
                          <span className="text-[10px] sm:text-xs text-gray-500">
                            +{product.prodColor.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex space-x-1.5 sm:space-x-2 pt-1 sm:pt-2">
                      <Button
                        onClick={() => handleAddToCart(product)}
                        disabled={isAddingToCart === product.id || !product.inStock}
                        className="flex-1 bg-gold text-white hover:bg-yellow-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed text-[10px] sm:text-xs md:text-sm h-7 sm:h-8 md:h-9"
                      >
                        <ShoppingCart className="h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-4 md:w-4 mr-1" />
                        {isAddingToCart === product.id ? "Adding..." : product.inStock ? "Add" : "Out"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveFromWishlist(product)}
                        className="p-1 sm:p-2 hover:bg-red-50 hover:border-red-200 h-7 sm:h-8 md:h-9 w-7 sm:w-8 md:w-9"
                        title="Remove from wishlist"
                      >
                        <Heart className="h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-4 md:w-4 fill-current text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Recommended Products Section */}
        {wishlistProducts.length > 0 && (
          <div className="mt-12 sm:mt-16">
            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-playfair font-bold text-gray-900 mb-1 sm:mb-2">
                You Might Also Like
              </h2>
              <p className="text-sm sm:text-base text-gray-600">Based on your wishlist</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {mockProducts
                .filter(p => !wishlistProducts.some(wp => wp.id === p.id))
                .slice(0, 5)
                .map((product) => {
                  const currentPrice = parseFloat(product.price);
                  const discount = product.discountPercent || 15;
                  
                  return (
                    <Link key={product.id} href={`/product-details/${product.id}`}>
                      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group">
                        <div className="aspect-square overflow-hidden bg-gray-50 relative">
                          <img 
                            src={product.images?.[0]?.imageURL || product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          {discount > 0 && (
                            <div className="absolute top-1.5 sm:top-2 left-1.5 sm:left-2">
                              <Badge variant="destructive" className="bg-red-600 text-white text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5">
                                -{discount}%
                              </Badge>
                            </div>
                          )}
                        </div>
                        <div className="p-2 sm:p-3">
                          <h4 className="text-xs sm:text-sm font-medium text-gray-900 line-clamp-2 mb-1 group-hover:text-gold transition-colors">
                            {product.name}
                          </h4>
                          <div className="flex items-center justify-between">
                            <p className="text-gold font-bold text-xs sm:text-sm">
                              ₹{currentPrice.toLocaleString()}
                            </p>
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-2 w-2 ${i < 4 ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      <Footer />
      <CartSidebar />
    </div>
  );
}
