import { useEffect, useState } from "react";
import { X, Star, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import type { Product } from "@shared/schema";

export default function QuickViewModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState("");
  
  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();

  const isInWishlist = product && wishlistItems.some(item => item.productId === product.id);

  useEffect(() => {
    const handleOpenQuickView = (event: CustomEvent) => {
      setProduct(event.detail);
      setSelectedVariant(event.detail.variants?.[0] || "");
      setIsOpen(true);
      document.body.style.overflow = 'hidden';
    };

    window.addEventListener('openQuickView', handleOpenQuickView as EventListener);
    return () => {
      window.removeEventListener('openQuickView', handleOpenQuickView as EventListener);
      document.body.style.overflow = '';
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    setProduct(null);
    document.body.style.overflow = '';
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart.mutate({
        productId: product.id,
        quantity: 1,
        selectedVariant
      });
    }
  };

  const handleWishlistToggle = () => {
    if (!product) return;
    
    if (isInWishlist) {
      const wishlistItem = wishlistItems.find(item => item.productId === product.id);
      if (wishlistItem) {
        removeFromWishlist.mutate(wishlistItem.id);
      }
    } else {
      addToWishlist.mutate({ productId: product.id });
    }
  };

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl max-w-4xl w-full mx-4 max-h-90vh overflow-y-auto">
        <div className="p-6 border-b border-border-gray flex justify-between items-center">
          <h3 className="text-2xl font-playfair font-semibold">Quick View</h3>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-96 object-cover rounded-xl"
              />
            </div>
            <div>
              <h2 className="text-3xl font-playfair font-bold mb-4">{product.name}</h2>
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400 text-sm mr-2">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < Math.floor(parseFloat(product.rating || "5")) ? 'fill-current' : ''}`} 
                    />
                  ))}
                </div>
                <span className="text-gray-600">({product.reviewCount} reviews)</span>
              </div>
              <p className="text-4xl font-bold text-gold mb-6">
                ${parseFloat(product.price).toLocaleString()}
              </p>
              <p className="text-gray-600 mb-6">
                Experience the exceptional craftsmanship and timeless elegance of this exquisite piece. 
                Each item is carefully handcrafted using the finest materials and attention to detail.
              </p>
              
              {/* Variant Selection */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold mb-2">Available Options:</h4>
                  <div className="flex space-x-2">
                    {product.variants.map((variant) => (
                      <Button
                        key={variant}
                        variant={selectedVariant === variant ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedVariant(variant)}
                        className="capitalize"
                      >
                        {variant.replace('-', ' ')}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-4">
                <Button 
                  onClick={handleAddToCart}
                  disabled={addToCart.isPending}
                  className="w-full bg-gold text-white hover:bg-yellow-600 transition-colors"
                >
                  {addToCart.isPending ? "Adding to Cart..." : "Add to Cart"}
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleWishlistToggle}
                  className="w-full border-gold text-gold hover:bg-gold hover:text-white transition-colors"
                >
                  <Heart className={`h-4 w-4 mr-2 ${isInWishlist ? 'fill-current' : ''}`} />
                  {isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
