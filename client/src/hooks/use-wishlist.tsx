import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { getLocalStorage, setLocalStorage } from "@/lib/localStorage";
import type { WishlistItem } from "@/lib/products";

interface InsertWishlistItem {
  productId: number;
}

const WISHLIST_STORAGE_KEY = 'jewelry_wishlist';

export function useWishlist() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Load wishlist from localStorage on mount
  useEffect(() => {
    const savedWishlist = getLocalStorage<WishlistItem[]>(WISHLIST_STORAGE_KEY, []);
    setWishlistItems(savedWishlist);
  }, []);

  // Save wishlist to localStorage whenever it changes
  useEffect(() => {
    setLocalStorage(WISHLIST_STORAGE_KEY, wishlistItems);
  }, [wishlistItems]);

  const addToWishlist = {
    mutate: (item: InsertWishlistItem) => {
      setIsLoading(true);
      
      setTimeout(() => {
        setWishlistItems(prevItems => {
          const existingItem = prevItems.find(wishlistItem => 
            wishlistItem.productId === item.productId
          );

          if (!existingItem) {
            const newItem: WishlistItem = {
              id: Date.now() + Math.random(),
              productId: item.productId
            };
            const updatedItems = [...prevItems, newItem];
            toast({
              title: "Added to wishlist",
              description: "Product has been added to your wishlist."
            });
            return updatedItems;
          }
          
          return prevItems;
        });

        setIsLoading(false);
      }, 200);
    },
    isPending: isLoading
  };

  const removeFromWishlist = {
    mutate: (id: number) => {
      setWishlistItems(prevItems => prevItems.filter(item => item.id !== id));
      toast({
        title: "Removed from wishlist",
        description: "Product has been removed from your wishlist."
      });
    },
    isPending: false
  };

  const toggleWishlist = (productId: number) => {
    const existingItem = wishlistItems.find(item => item.productId === productId);
    
    if (existingItem) {
      removeFromWishlist.mutate(existingItem.id);
    } else {
      addToWishlist.mutate({ productId });
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlistItems.some(item => item.productId === productId);
  };

  return {
    wishlistItems,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist
  };
}