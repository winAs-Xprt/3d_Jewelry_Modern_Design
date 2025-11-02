import { useState, useEffect } from "react";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CartSidebar from "@/components/cart-sidebar";
import { mockProducts } from "@/lib/products";
import { useToast } from "@/hooks/use-toast";

// Cart Item Type
interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  selectedVariant: string | null;
  addedAt: number;
}

// LocalStorage Key
const CART_KEY = "jewelry-cart";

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

const saveCartToStorage = (cart: CartItem[]): void => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
  } catch (error) {
    console.error("Error saving cart:", error);
  }
};

export default function Cart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Load cart on mount
  useEffect(() => {
    const items = getCartFromStorage();
    setCartItems(items);
    setIsLoading(false);
  }, []);

  // Get cart items with product details
  const cartItemsWithProducts = cartItems.map(cartItem => {
    const product = mockProducts.find(p => p.id === cartItem.productId);
    return { ...cartItem, product };
  }).filter(item => item.product);

  // Calculate totals
  const subtotal = cartItemsWithProducts.reduce((sum, item) => {
    return sum + (parseFloat(item.product!.price) * item.quantity);
  }, 0);

  const discount = appliedCoupon === "SAVE10" ? subtotal * 0.1 : 
                   appliedCoupon === "SAVE20" ? subtotal * 0.2 : 0;
  
  const shipping = subtotal > 50000 ? 0 : 500;
  const tax = (subtotal - discount) * 0.18; // 18% GST
  const total = subtotal - discount + shipping + tax;

  // Update quantity handler
  const handleUpdateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(id);
      return;
    }

    const updatedCart = cartItems.map(item =>
      item.id === id ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedCart);
    saveCartToStorage(updatedCart);

    toast({
      title: "Cart Updated",
      description: "Item quantity updated successfully.",
    });
  };

  // Remove item handler
  const handleRemoveItem = (id: number) => {
    const item = cartItemsWithProducts.find(i => i.id === id);
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    saveCartToStorage(updatedCart);

    toast({
      title: "Item Removed",
      description: `${item?.product?.name} has been removed from cart.`,
    });
  };

  // Clear cart handler
  const handleClearCart = () => {
    setCartItems([]);
    saveCartToStorage([]);
    setAppliedCoupon(null);

    toast({
      title: "Cart Cleared",
      description: "All items have been removed from cart.",
    });
  };

  // Apply coupon handler
  const handleApplyCoupon = () => {
    const validCoupons = ["SAVE10", "SAVE20"];
    if (validCoupons.includes(couponCode.toUpperCase())) {
      setAppliedCoupon(couponCode.toUpperCase());
      toast({
        title: "Coupon Applied",
        description: `${couponCode.toUpperCase()} discount applied successfully!`,
      });
    } else {
      toast({
        title: "Invalid Coupon",
        description: "Please enter a valid coupon code.",
        variant: "destructive"
      });
    }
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
            <span className="text-gold font-medium">Shopping Cart</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {cartItemsWithProducts.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 text-center py-12 sm:py-16 px-4">
            <div className="max-w-md mx-auto">
              <div className="bg-gray-100 rounded-full w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <ShoppingBag className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
              </div>
              <h2 className="text-xl sm:text-2xl font-playfair font-bold text-gray-900 mb-2 sm:mb-3">
                Your Cart is Empty
              </h2>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                Looks like you haven't added anything to your cart yet
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/shop">
                  <Button className="bg-gold text-white hover:bg-yellow-600 w-full sm:w-auto text-sm sm:text-base">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Continue Shopping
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-playfair font-bold text-gray-900">
                    Shopping Cart ({cartItemsWithProducts.length} {cartItemsWithProducts.length === 1 ? 'item' : 'items'})
                  </h2>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearCart}
                    className="text-red-600 hover:bg-red-50 hover:border-red-200 text-xs sm:text-sm w-full sm:w-auto"
                  >
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Clear Cart
                  </Button>
                </div>

                <div className="divide-y divide-gray-200">
                  {cartItemsWithProducts.map((item) => {
                    const currentPrice = parseFloat(item.product!.price);
                    const itemTotal = currentPrice * item.quantity;

                    return (
                      <div key={item.id} className="p-3 sm:p-4 md:p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex space-x-3 sm:space-x-4">
                          <Link href={`/product-details/${item.product!.id}`}>
                            <img 
                              src={item.product!.images?.[0]?.imageURL || item.product!.image}
                              alt={item.product!.name}
                              className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 object-cover rounded-lg cursor-pointer hover:opacity-75 transition-opacity flex-shrink-0"
                            />
                          </Link>

                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1 sm:mb-2">
                              <Link href={`/product-details/${item.product!.id}`}>
                                <h3 className="font-semibold text-gray-900 hover:text-gold transition-colors cursor-pointer text-sm sm:text-base line-clamp-2">
                                  {item.product!.name}
                                </h3>
                              </Link>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveItem(item.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-2 p-1 sm:p-2 flex-shrink-0"
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                            
                            <p className="text-xs sm:text-sm text-gray-500 mb-1 sm:mb-2">{item.product!.category}</p>
                            
                            {item.selectedVariant && (
                              <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2">
                                <span className="font-medium">Color:</span> {item.selectedVariant}
                              </p>
                            )}
                            
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 mt-2">
                              <p className="text-base sm:text-lg font-bold text-gold">
                                ₹{currentPrice.toLocaleString()}
                              </p>

                              <div className="flex items-center justify-between sm:justify-end space-x-4">
                                <div className="flex items-center space-x-1 sm:space-x-2 bg-gray-100 rounded-lg p-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                    className="w-6 h-6 sm:w-8 sm:h-8 p-0 hover:bg-white"
                                  >
                                    <Minus className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                                  </Button>
                                  <span className="px-2 sm:px-3 font-medium text-gray-900 text-sm sm:text-base min-w-[2rem] text-center">
                                    {item.quantity}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                    className="w-6 h-6 sm:w-8 sm:h-8 p-0 hover:bg-white"
                                  >
                                    <Plus className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                                  </Button>
                                </div>

                                <p className="text-base sm:text-lg font-bold text-gray-900">
                                  ₹{itemTotal.toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 sm:p-6 border-t border-gray-200">
                  <Link href="/shop">
                    <Button variant="outline" className="w-full sm:w-auto text-sm sm:text-base">
                      <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Order Summary - Sticky on desktop, normal on mobile */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 lg:sticky lg:top-4">
                <div className="p-4 sm:p-6 border-b border-gray-200">
                  <h3 className="text-lg sm:text-xl font-playfair font-bold text-gray-900">Order Summary</h3>
                </div>

                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <div className="flex justify-between text-gray-600 text-sm sm:text-base">
                    <span>Subtotal</span>
                    <span className="font-medium">₹{subtotal.toLocaleString()}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600 text-sm sm:text-base">
                      <span>Discount ({appliedCoupon})</span>
                      <span className="font-medium">-₹{discount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600 text-sm sm:text-base">
                    <span>Shipping</span>
                    <span className="font-medium">
                      {shipping === 0 ? (
                        <span className="text-green-600">FREE</span>
                      ) : (
                        `₹${shipping.toLocaleString()}`
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-600 text-sm sm:text-base">
                    <span>Tax (18% GST)</span>
                    <span className="font-medium">₹{tax.toLocaleString()}</span>
                  </div>

                  <div className="border-t border-gray-200 pt-3 sm:pt-4">
                    <div className="flex justify-between text-base sm:text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span className="text-gold">₹{total.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Coupon Code */}
                  <div className="pt-3 sm:pt-4 border-t border-gray-200">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                      Have a coupon code?
                    </label>
                    <div className="flex space-x-2">
                      <Input
                        type="text"
                        placeholder="Enter code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        disabled={!!appliedCoupon}
                        className="flex-1 text-sm sm:text-base h-9 sm:h-10"
                      />
                      {appliedCoupon ? (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponCode("");
                          }}
                          className="text-red-600 text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-4"
                        >
                          Remove
                        </Button>
                      ) : (
                        <Button
                          onClick={handleApplyCoupon}
                          className="bg-gold text-white hover:bg-yellow-600 text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-4"
                        >
                          Apply
                        </Button>
                      )}
                    </div>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-2">
                      Try: SAVE10 or SAVE20
                    </p>
                  </div>

                  {/* Checkout Button */}
                  <Button className="w-full bg-gold text-white hover:bg-yellow-600 text-sm sm:text-base md:text-lg py-4 sm:py-5 md:py-6 mt-3 sm:mt-4">
                    Proceed to Checkout
                  </Button>

                  {/* Free Shipping Info */}
                  {subtotal < 50000 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 sm:p-3 text-xs sm:text-sm text-blue-800">
                      Add ₹{(50000 - subtotal).toLocaleString()} more for FREE shipping!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
      <CartSidebar />
    </div>
  );
}
