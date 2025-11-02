export interface ProductImage {
  imageURL: string;
  imgType: string;
  isPrimary: boolean;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  description?: string;
  variants?: string[];
  prodColor?: string[];
  prodSize?: string[];
  rating?: string;
  reviewCount?: number;
  inStock?: boolean;
  modelFile: string;
  originalPrice?: string;
  discountPercent?: number;
  images?: ProductImage[];
}

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  selectedVariant: string | null;
}

export interface WishlistItem {
  id: number;
  productId: number;
}

export const productVariants = {
  gold: '#D4AF37',
  'yellow gold': '#D4AF37',
  silver: '#C0C0C0',
  'rose-gold': '#E8B4B8',
  'rose gold': '#b76e79',
  'white-gold': '#F5F5DC',
  'white gold': '#e8e8e8',
  platinum: '#E5E4E2'
};

export function getVariantImage(variant: string, defaultImage: string): string {
  return defaultImage;
}

export function getVariantColor(variant: string): string {
  const lowerVariant = variant.toLowerCase().replace(/\s+/g, '-');
  return productVariants[lowerVariant as keyof typeof productVariants] || '#D1D5DB';
}

// ✅ 10 Products - 5 with 3D models, 5 without
export const mockProducts: Product[] = [
  // ===========================================
  // PRODUCTS WITH 3D MODELS (5 Products)
  // ===========================================
  
  {
    id: 1,
    name: "Classic Diamond Solitaire Ring",
    price: "85000",
    originalPrice: "100000",
    discountPercent: 15,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
    category: "Rings",
    description: "Timeless elegance meets modern craftsmanship in this stunning diamond solitaire ring. Features a brilliant-cut diamond in a classic prong setting with rich gold band.",
    variants: ["Yellow Gold", "Rose Gold", "White Gold", "Platinum"],
    prodColor: ["Yellow Gold", "Rose Gold", "White Gold", "Platinum"],
    prodSize: ["XS", "S", "M", "L"],
    rating: "4.8",
    reviewCount: 127,
    inStock: true,
    modelFile: "/src/3dmodels/GLBFormat.glb",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1544376664-80b17f09d399?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 2,
    name: "Diamond Eternity Wedding Band",
    price: "120000",
    originalPrice: "145000",
    discountPercent: 17,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop",
    category: "Rings",
    description: "Stunning diamond eternity band with diamonds that go all the way around. Perfect for weddings and anniversaries. Symbolizes eternal love and commitment.",
    variants: ["Yellow Gold", "White Gold", "Rose Gold", "Platinum"],
    prodColor: ["Yellow Gold", "White Gold", "Rose Gold", "Platinum"],
    prodSize: ["XS", "S", "M", "L", "XL"],
    rating: "4.9",
    reviewCount: 112,
    inStock: true,
    modelFile: "/src/3dmodels/NewRing.glb",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1544376664-80b17f09d399?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 3,
    name: "Gold Bangle with Diamond Accents",
    price: "95000",
    originalPrice: "115000",
    discountPercent: 18,
    image: "https://images.unsplash.com/photo-1611651338412-8403fa6479c3?w=400&h=400&fit=crop",
    category: "Bangles",
    description: "Exquisite gold bangle featuring perfectly matched diamonds in a classic design. Elegant and timeless piece that adds sophistication to any outfit.",
    variants: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodColor: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodSize: ["S", "M", "L"],
    rating: "4.8",
    reviewCount: 89,
    inStock: true,
    modelFile: "/src/3dmodels/BanglesNew.glb",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1611651338412-8403fa6479c3?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 4,
    name: "Diamond Stud Earrings",
    price: "68000",
    originalPrice: "82000",
    discountPercent: 17,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop",
    category: "Earrings",
    description: "Brilliant diamond stud earrings that add sparkle to any outfit. Crafted with precision in gold with secure settings for everyday elegance.",
    variants: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodColor: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodSize: ["One Size"],
    rating: "4.9",
    reviewCount: 156,
    inStock: true,
    modelFile: "/src/3dmodels/EarRing.glb",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1588444992612-eb55d7a42c4b?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1596944924591-b7f1b9cf8c4e?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 5,
    name: "Vintage Ruby Engagement Ring",
    price: "110000",
    originalPrice: "135000",
    discountPercent: 19,
    image: "https://images.unsplash.com/photo-1544376664-80b17f09d399?w=400&h=400&fit=crop",
    category: "Rings",
    description: "A magnificent vintage-inspired ruby ring featuring a center ruby surrounded by diamonds in an ornate gold setting. Perfect for engagements.",
    variants: ["Yellow Gold", "Rose Gold", "White Gold", "Platinum"],
    prodColor: ["Yellow Gold", "Rose Gold", "White Gold", "Platinum"],
    prodSize: ["XS", "S", "M", "L"],
    rating: "4.7",
    reviewCount: 73,
    inStock: true,
    modelFile: "/src/3dmodels/GLBFormat.glb",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1544376664-80b17f09d399?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },

  // ===========================================
  // PRODUCTS WITHOUT 3D MODELS (5 Products)
  // ===========================================
  
  {
    id: 6,
    name: "Pearl Drop Necklace",
    price: "55000",
    originalPrice: "68000",
    discountPercent: 19,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
    category: "Necklaces",
    description: "Elegant pearl drop necklace with lustrous pearls perfectly arranged on a delicate gold chain. A timeless piece for any occasion.",
    variants: ["Yellow Gold", "White Gold"],
    prodColor: ["Yellow Gold", "White Gold"],
    prodSize: ["16 inch", "18 inch", "20 inch"],
    rating: "4.6",
    reviewCount: 94,
    inStock: true,
    modelFile: "",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 7,
    name: "Sapphire Tennis Bracelet",
    price: "78000",
    originalPrice: "95000",
    discountPercent: 18,
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop",
    category: "Bracelets",
    description: "Stunning tennis bracelet featuring brilliant blue sapphires set in a flexible gold setting. Perfect for formal occasions and everyday elegance.",
    variants: ["Yellow Gold", "White Gold", "Platinum"],
    prodColor: ["Yellow Gold", "White Gold", "Platinum"],
    prodSize: ["6.5 inch", "7 inch", "7.5 inch"],
    rating: "4.7",
    reviewCount: 68,
    inStock: true,
    modelFile: "",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1611651338412-8403fa6479c3?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 8,
    name: "Emerald Pendant Necklace",
    price: "92000",
    originalPrice: "112000",
    discountPercent: 18,
    image: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&h=400&fit=crop",
    category: "Necklaces",
    description: "Exquisite emerald pendant suspended on a delicate gold chain. The vibrant green emerald is surrounded by a halo of diamonds.",
    variants: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodColor: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodSize: ["16 inch", "18 inch"],
    rating: "4.8",
    reviewCount: 81,
    inStock: true,
    modelFile: "",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 9,
    name: "Gold Hoop Earrings",
    price: "42000",
    originalPrice: "52000",
    discountPercent: 19,
    image: "https://images.unsplash.com/photo-1588444992612-eb55d7a42c4b?w=400&h=400&fit=crop",
    category: "Earrings",
    description: "Classic gold hoop earrings with a modern twist. Perfect size for everyday wear with a polished finish that catches the light beautifully.",
    variants: ["Yellow Gold", "Rose Gold", "White Gold"],
    prodColor: ["Yellow Gold", "Rose Gold", "White Gold"],
    prodSize: ["Small", "Medium", "Large"],
    rating: "4.5",
    reviewCount: 102,
    inStock: true,
    modelFile: "",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1588444992612-eb55d7a42c4b?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1596944924591-b7f1b9cf8c4e?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  },
  {
    id: 10,
    name: "Diamond Chain Bracelet",
    price: "65000",
    originalPrice: "80000",
    discountPercent: 19,
    image: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400&h=400&fit=crop",
    category: "Bracelets",
    description: "Delicate diamond chain bracelet featuring alternating gold links and diamond stations. Adjustable length for perfect fit.",
    variants: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodColor: ["Yellow Gold", "White Gold", "Rose Gold"],
    prodSize: ["Adjustable"],
    rating: "4.6",
    reviewCount: 77,
    inStock: true,
    modelFile: "",
    images: [
      {
        imageURL: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: true
      },
      {
        imageURL: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      },
      {
        imageURL: "https://images.unsplash.com/photo-1611651338412-8403fa6479c3?w=400&h=400&fit=crop",
        imgType: "static",
        isPrimary: false
      }
    ]
  }
];
