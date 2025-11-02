import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { getLocalStorage, setLocalStorage } from "@/lib/localStorage";
import type { CartItem } from "@/lib/products";

interface InsertCartItem {
  productId: number;
  quantity: number;
  selectedVariant: string | null;
}

const CART_STORAGE_KEY = 'jewelry_cart';

export function useCart() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = getLocalStorage<CartItem[]>(CART_STORAGE_KEY, []);
    setCartItems(savedCart);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    setLocalStorage(CART_STORAGE_KEY, cartItems);
  }, [cartItems]);

  // Listen for cart toggle events
  useEffect(() => {
    const handleToggleCart = () => setIsOpen(prev => !prev);
    window.addEventListener('toggleCart', handleToggleCart);
    return () => window.removeEventListener('toggleCart', handleToggleCart);
  }, []);

  const addToCart = {
    mutate: (item: InsertCartItem) => {
      setIsLoading(true);
      
      setTimeout(() => {
        setCartItems(prevItems => {
          const existingItem = prevItems.find(cartItem => 
            cartItem.productId === item.productId && 
            cartItem.selectedVariant === item.selectedVariant
          );

          if (existingItem) {
            // Update quantity if item already exists
            return prevItems.map(cartItem =>
              cartItem.id === existingItem.id
                ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
                : cartItem
            );
          } else {
            // Add new item
            const newItem: CartItem = {
              id: Date.now() + Math.random(),
              productId: item.productId,
              quantity: item.quantity,
              selectedVariant: item.selectedVariant
            };
            return [...prevItems, newItem];
          }
        });

        setIsLoading(false);
        toast({
          title: "Added to cart",
          description: "Product has been added to your cart."
        });
      }, 200);
    },
    isPending: isLoading
  };

  const updateCartItem = {
    mutate: ({ id, quantity }: { id: number; quantity: number }) => {
      if (quantity <= 0) {
        removeFromCart.mutate(id);
        return;
      }
      
      setCartItems(prevItems =>
        prevItems.map(item =>
          item.id === id ? { ...item, quantity } : item
        )
      );
    },
    isPending: false
  };

  const removeFromCart = {
    mutate: (id: number) => {
      setCartItems(prevItems => prevItems.filter(item => item.id !== id));
      toast({
        title: "Removed from cart",
        description: "Product has been removed from your cart."
      });
    },
    isPending: false
  };

  const clearCart = {
    mutate: () => {
      setCartItems([]);
      toast({
        title: "Cart cleared",
        description: "All items have been removed from your cart."
      });
    },
    isPending: false
  };

  const toggleCart = () => {
    window.dispatchEvent(new CustomEvent('toggleCart'));
  };

  return {
    cartItems,
    isOpen,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    toggleCart
  };
}