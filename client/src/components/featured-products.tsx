import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, Star } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import type { Product } from "@shared/schema";

const filters = ["all", "rings", "necklaces", "earrings", "bracelets"];

const variantImages: Record<string, string> = {
  "white-gold": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "yellow-gold": "https://images.unsplash.com/photo-1603561596112-db5b02213fd5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "rose-gold": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "cream": "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "white": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "black": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "platinum": "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "gold": "https://images.unsplash.com/photo-1603561596112-db5b02213fd5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "emerald": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "sapphire": "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
  "silver": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600"
};

const variantColors: Record<string, string> = {
  "white-gold": "#F5F5DC",
  "yellow-gold": "#FFD700", 
  "rose-gold": "#E8B4B8",
  "cream": "#FFF8DC",
  "white": "#F5F5F5",
  "black": "#2F2F2F",
  "platinum": "#C0C0C0",
  "gold": "#FFD700",
  "emerald": "#50C878",
  "sapphire": "#0F52BA",
  "silver": "#C0C0C0"
};

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

function ProductCard({ product, onQuickView }: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0] || "");
  const [currentImage, setCurrentImage] = useState(product.image);
  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();

  const isInWishlist = wishlistItems.some(item => item.productId === product.id);

  const handleVariantChange = (variant: string) => {
    setSelectedVariant(variant);
    const newImage = variantImages[variant] || product.image;
    setCurrentImage(newImage);
  };

  const handleAddToCart = () => {
    addToCart.mutate({
      productId: product.id,
      quantity: 1,
      selectedVariant
    });
  };

  const handleWishlistToggle = () => {
    if (isInWishlist) {
      const wishlistItem = wishlistItems.find(item => item.productId === product.id);
      if (wishlistItem) {
        removeFromWishlist.mutate(wishlistItem.id);
      }
    } else {
      addToWishlist.mutate({ productId: product.id });
    }
  };

  return (
    <div className="product-card bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
      <div className="relative group">
        <Link href={`/product-details/${product.id}`} className="block">
          <img 
            src={currentImage} 
            alt={product.name} 
            className="w-full h-64 object-cover product-main-image transition-all duration-200 group-hover:scale-105"
          />
        </Link>
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleWishlistToggle}
            className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-50"
          >
            <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current text-red-500' : 'text-gray-600'}`} />
          </Button>
        </div>
        <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            onClick={() => onQuickView(product)}
            className="w-full bg-gold text-white py-2 rounded-full font-semibold hover:bg-yellow-600 transition-colors"
          >
            Quick View
          </Button>
        </div>
      </div>
      <div className="p-6">
        <Link href={`/product-details/${product.id}`}>
          <h3 className="text-xl font-playfair font-semibold text-gray-900 mb-2 hover:text-gold transition-colors cursor-pointer">{product.name}</h3>
        </Link>
        <div className="flex items-center mb-3">
          <div className="flex text-yellow-400 text-sm">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`h-4 w-4 ${i < Math.floor(parseFloat(product.rating || "5")) ? 'fill-current' : ''}`} 
              />
            ))}
          </div>
          <span className="text-gray-600 text-sm ml-2">({product.reviewCount})</span>
        </div>
        
        {/* Color Variants */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex space-x-2 mb-4">
            {product.variants.map((variant) => (
              <button
                key={variant}
                onClick={() => handleVariantChange(variant)}
                className={`w-6 h-6 rounded-full border-2 transition-all ${
                  selectedVariant === variant 
                    ? 'border-gold border-[3px]' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                style={{ backgroundColor: variantColors[variant] || '#D1D5DB' }}
                title={variant}
              />
            ))}
          </div>
        )}
        
        <div className="flex justify-between items-center">
          <span className="text-2xl font-bold text-gold">
            ${parseFloat(product.price).toLocaleString()}
          </span>
          <Button
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
            className="bg-gold text-white px-4 py-2 rounded-full font-semibold hover:bg-yellow-600 transition-colors disabled:opacity-50"
          >
            {addToCart.isPending ? "Adding..." : "Add to Cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FeaturedProducts() {
  const [activeFilter, setActiveFilter] = useState("all");
  
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"]
  });

  const filteredProducts = products.filter(product => 
    activeFilter === "all" || product.category === activeFilter
  );

  const handleQuickView = (product: Product) => {
    window.dispatchEvent(new CustomEvent('openQuickView', { detail: product }));
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-playfair font-bold text-gray-900 mb-4">Featured Products</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Handpicked pieces from our exclusive collection, each one a masterpiece of craftsmanship and design.
          </p>
        </div>
        
        {/* Product Filter */}
        <div className="flex justify-center mb-12">
          <div className="bg-light-gray rounded-full p-2 flex space-x-2">
            {filters.map((filter) => (
              <Button
                key={filter}
                variant="ghost"
                onClick={() => setActiveFilter(filter)}
                className={`px-6 py-2 rounded-full font-medium transition-all capitalize ${
                  activeFilter === filter 
                    ? 'bg-gold text-white hover:bg-yellow-600' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onQuickView={handleQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
