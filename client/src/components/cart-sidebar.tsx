import { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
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
  } catch (error) {
    console.error("Error saving cart:", error);
  }
};

export default function CartSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const { toast } = useToast();

  // Load cart on mount and when cart changes
  useEffect(() => {
    const loadCart = () => {
      const items = getCartFromStorage();
      setCartItems(items);
    };
    loadCart();

    // Listen for cart updates from other components
    window.addEventListener('cartUpdated', loadCart);
    return () => window.removeEventListener('cartUpdated', loadCart);
  }, []);

  const cartItemsWithProducts = cartItems.map(cartItem => {
    const product = mockProducts.find(p => p.id === cartItem.productId);
    return { ...cartItem, product };
  }).filter(item => item.product);

  const total = cartItemsWithProducts.reduce((sum, item) => {
    return sum + (parseFloat(item.product!.price) * item.quantity);
  }, 0);

  useEffect(() => {
    const handleToggleCart = () => setIsOpen(prev => !prev);
    window.addEventListener('toggleCart', handleToggleCart);
    return () => window.removeEventListener('toggleCart', handleToggleCart);
  }, []);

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
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleRemoveItem = (id: number) => {
    const item = cartItemsWithProducts.find(i => i.id === id);
    const updatedCart = cartItems.filter(item => item.id !== id);
    setCartItems(updatedCart);
    saveCartToStorage(updatedCart);
    window.dispatchEvent(new Event('cartUpdated'));

    toast({
      title: "Item Removed",
      description: `${item?.product?.name} removed from cart.`,
    });
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 z-50 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-xl font-playfair font-semibold">Shopping Cart</h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6">
            {cartItemsWithProducts.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Your cart is empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cartItemsWithProducts.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 py-4 border-b border-gray-200">
                    <img 
                      src={item.product!.images?.[0]?.imageURL || item.product!.image}
                      alt={item.product!.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm line-clamp-2">{item.product!.name}</h4>
                      <p className="text-gold font-bold">₹{parseFloat(item.product!.price).toLocaleString()}</p>
                      {item.selectedVariant && (
                        <p className="text-xs text-gray-500 capitalize">{item.selectedVariant}</p>
                      )}
                      <div className="flex items-center space-x-2 mt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 p-0"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="px-2 text-sm">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {cartItemsWithProducts.length > 0 && (
            <div className="border-t border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-gold">₹{total.toLocaleString()}</span>
              </div>
              <Link href="/cart">
                <Button 
                  className="w-full bg-gold text-white hover:bg-yellow-600 transition-colors mb-2"
                  onClick={() => setIsOpen(false)}
                >
                  View Cart
                </Button>
              </Link>
              <Button 
                className="w-full bg-gray-900 text-white hover:bg-gray-800 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Checkout
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
