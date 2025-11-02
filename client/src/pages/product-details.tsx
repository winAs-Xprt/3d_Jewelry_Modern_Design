import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useRoute, Link } from "wouter";
import { Heart, Star, Minus, Plus, Share2, ShoppingCart, Rotate3D } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CartSidebar from "@/components/cart-sidebar";
import ReviewSystem from "@/components/review-system";
import { mockProducts, type Product } from "@/lib/products";
import { useToast } from "@/hooks/use-toast";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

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

const METAL_MATERIALS = {
  Gold: { color: 0xd4af37, metalness: 0.98, roughness: 0.04 },
  "Yellow Gold": { color: 0xd4af37, metalness: 0.98, roughness: 0.04 },
  "Rose Gold": { color: 0xb76e79, metalness: 0.95, roughness: 0.05 },
  "White Gold": { color: 0xe8e8e8, metalness: 0.92, roughness: 0.03 },
  Platinum: { color: 0xe5e4e2, metalness: 0.95, roughness: 0.03 },
} as const;

type MetalKey = keyof typeof METAL_MATERIALS;
type ViewMode = "image" | "3d";

const Ring3D = ({
  selectedVariant,
  product,
  className,
}: {
  selectedVariant: string;
  product: Product;
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const envTextureRef = useRef<THREE.Texture | null>(null);

  const applyMaterialsToModel = useCallback(
    (model: THREE.Group, variant: string) => {
      const scene = sceneRef.current;
      const metal = METAL_MATERIALS[(variant as MetalKey) || "Yellow Gold"];

      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;

          if (child.name.startsWith("GeoSphere")) {
            const diamondMaterial = new THREE.MeshPhysicalMaterial({
              color: new THREE.Color(0xc8c8c8),
              metalness: 0.5,
              roughness: 0.02,
              transmission: 0.3,
              thickness: 0.8,
              ior: 2.417,
              reflectivity: 0.85,
              transparent: true,
              opacity: 0.96,
              clearcoat: 1.0,
              clearcoatRoughness: 0.01,
              envMap: scene?.environment || null,
              envMapIntensity: 1.5,
              sheen: 0.15,
              sheenRoughness: 0.4,
              sheenColor: new THREE.Color(0xdddddd),
              attenuationColor: new THREE.Color(0xd0d0d0),
              attenuationDistance: 1.2,
              specularIntensity: 1.2,
              specularColor: new THREE.Color(0xffffff),
              iridescence: 0.3,
              iridescenceIOR: 1.3,
              iridescenceThicknessRange: [100, 400],
            });
            child.material = diamondMaterial;
            child.material.needsUpdate = true;
            return;
          }

          const goldMaterial = new THREE.MeshStandardMaterial({
            color: metal.color,
            metalness: metal.metalness,
            roughness: metal.roughness,
            envMap: scene?.environment || null,
            envMapIntensity: 2.6,
          });
          child.material = goldMaterial;
          child.material.needsUpdate = true;
        }
      });
    },
    []
  );

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 2, 5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const environment = new RoomEnvironment();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(environment).texture;
    scene.environment = envTex;
    envTextureRef.current = envTex;
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 10;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 2.8);
    directionalLight1.position.set(5, 8, 5);
    directionalLight1.castShadow = true;
    directionalLight1.shadow.mapSize.width = 2048;
    directionalLight1.shadow.mapSize.height = 2048;
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 1.8);
    directionalLight2.position.set(-5, 5, -5);
    scene.add(directionalLight2);

    const directionalLight3 = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight3.position.set(0, -3, 5);
    scene.add(directionalLight3);

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0xf0f0f0, 1.0);
    scene.add(hemisphereLight);

    const spotLight = new THREE.SpotLight(0xffffff, 1.8);
    spotLight.position.set(3, 6, 3);
    spotLight.angle = Math.PI / 6;
    spotLight.penumbra = 0.5;
    spotLight.castShadow = true;
    scene.add(spotLight);

    const loader = new GLTFLoader();
    const modelPath = product.modelFile;

    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;
        modelRef.current = model;

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        model.position.x = -center.x;
        model.position.y = -center.y;
        model.position.z = -center.z;

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.5 / maxDim;
        model.scale.setScalar(scale);

        applyMaterialsToModel(model, selectedVariant);

        scene.add(model);
      },
      undefined,
      (error) => {
        console.error("Error loading GLB model:", error);
      }
    );

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      controls.update();
      if (modelRef.current) {
        modelRef.current.rotation.y += 0.002;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
      if (controlsRef.current) controlsRef.current.dispose();
      if (rendererRef.current) {
        rendererRef.current.dispose();
        if (container && rendererRef.current.domElement) {
          container.removeChild(rendererRef.current.domElement);
        }
      }
      if (sceneRef.current) {
        sceneRef.current.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry?.dispose();
            if (Array.isArray(object.material)) {
              object.material.forEach((material) => material.dispose());
            } else {
              object.material?.dispose();
            }
          }
        });
      }
      if (envTextureRef.current) {
        envTextureRef.current.dispose();
        envTextureRef.current = null;
      }
      sceneRef.current = null;
      cameraRef.current = null;
      rendererRef.current = null;
      modelRef.current = null;
    };
  }, [product.modelFile, applyMaterialsToModel]);

  useEffect(() => {
    if (modelRef.current) {
      applyMaterialsToModel(modelRef.current, selectedVariant);
    }
  }, [selectedVariant, applyMaterialsToModel]);

  return (
    <div className={`relative ${className}`}>
      <div ref={containerRef} className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: "400px" }} />
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white text-xs px-3 py-2 rounded-lg">🎨 360° 3D View</div>
      <div className="absolute top-4 left-4 bg-white bg-opacity-90 text-gray-800 text-xs px-3 py-2 rounded-lg shadow-lg">💎 {selectedVariant} Ring</div>
      <div className="absolute bottom-4 left-4 bg-white bg-opacity-90 text-gray-600 text-xs px-3 py-1 rounded-lg">🖱️ Drag to rotate • Scroll to zoom</div>
    </div>
  );
};

export default function ProductDetails() {
  const [, params] = useRoute("/product-details/:id");
  const productId = params?.id ? parseInt(params.id) : null;

  const [selectedVariant, setSelectedVariant] = useState<string>("Yellow Gold");
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("image");
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const { toast } = useToast();

  const product = useMemo(() => mockProducts.find((p) => p.id === productId), [productId]);

  const isInWishlist = wishlistItems.some((item) => item.productId === productId);

  const relatedProducts = useMemo(
    () => mockProducts.filter((p) => p.id !== productId && p.category === product?.category).slice(0, 4),
    [productId, product?.category]
  );

  const has3DModel = product?.modelFile && product.modelFile.trim() !== "";

  // Load wishlist on mount
  useEffect(() => {
    const items = getWishlistFromStorage();
    setWishlistItems(items);
  }, []);

  useEffect(() => {
    if (product?.prodColor && product.prodColor.length > 0) {
      setSelectedVariant(product.prodColor[0]);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Product Not Found</h2>
            <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
            <Link href="/shop">
              <Button className="bg-gold text-white hover:bg-yellow-600">Browse Products</Button>
            </Link>
          </div>
        </div>
        <Footer />
        <CartSidebar />
      </div>
    );
  }

  const productImages = product.images?.map(img => img.imageURL) || [product.image];

  const colorVariants = (product.prodColor || ["Yellow Gold", "Rose Gold", "White Gold", "Platinum"])
    .filter(color => !color.toLowerCase().includes("black"))
    .map(color => {
      const colorMap: Record<string, string> = {
        "Yellow Gold": "#D4AF37",
        "Gold": "#D4AF37",
        "Rose Gold": "#b76e79",
        "White Gold": "#e8e8e8",
        "Platinum": "#E5E4E2"
      };
      return {
        name: color,
        displayColor: colorMap[color] || "#D1D5DB"
      };
    });

  const handleAddToCart = () => {
    setIsAddingToCart(true);
    const cart = getCartFromStorage();
    
    const existingItem = cart.find((item) => 
      item.productId === product.id && item.selectedVariant === selectedVariant
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      saveCartToStorage(cart);
    } else {
      const newItem: CartItem = {
        id: Date.now(),
        productId: product.id,
        quantity: quantity,
        selectedVariant: selectedVariant || null,
        addedAt: Date.now(),
      };
      saveCartToStorage([...cart, newItem]);
    }
    
    setTimeout(() => {
      setIsAddingToCart(false);
      toast({
        title: "Added to Cart",
        description: `${product.name} has been added to your cart.`,
      });
    }, 500);
  };

  const handleWishlistToggle = () => {
    if (isInWishlist) {
      const wishlistItem = wishlistItems.find((item) => item.productId === product.id);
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

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: product.description || `Check out ${product.name}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied",
          description: "Product link copied to clipboard!",
        });
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const currentPrice = parseFloat(product.price);
  const originalPrice = product.originalPrice ? parseFloat(product.originalPrice) : currentPrice * 1.2;
  const discount = product.discountPercent || Math.round(((originalPrice - currentPrice) / originalPrice) * 100);

  const handleColorChange = (variantName: string) => {
    if (!has3DModel) return;
    setSelectedVariant(variantName);
    if (viewMode === "image") {
      setSelectedImage(0);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/">
              <span className="hover:text-gold cursor-pointer transition-colors font-medium">Home</span>
            </Link>
            <span>/</span>
            <Link href="/shop">
              <span className="hover:text-gold cursor-pointer transition-colors">Shop</span>
            </Link>
            <span>/</span>
            <span className="text-gold font-medium">Product Details</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden">
              {viewMode === "3d" && has3DModel ? (
                <Ring3D selectedVariant={selectedVariant} product={product} className="w-full h-full" />
              ) : (
                <img src={productImages[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
              )}
            </div>

            <div className="grid grid-cols-5 gap-3">
              <button
                onClick={() => has3DModel && setViewMode("3d")}
                disabled={!has3DModel}
                className={`aspect-square bg-gradient-to-br from-gold/10 to-gold/20 rounded-lg overflow-hidden border-2 transition-all duration-300 flex flex-col items-center justify-center ${
                  !has3DModel 
                    ? "opacity-50 cursor-not-allowed border-gray-300" 
                    : viewMode === "3d" 
                    ? "border-gold shadow-lg scale-105" 
                    : "border-gray-300 hover:border-gold hover:scale-105"
                }`}
              >
                <Rotate3D className={`h-6 w-6 mb-1 ${has3DModel ? "text-gold" : "text-gray-400"}`} />
                <span className={`text-[10px] font-semibold ${has3DModel ? "text-gold" : "text-gray-400"}`}>
                  {has3DModel ? "360° View" : "No 3D"}
                </span>
              </button>

              {productImages.slice(0, 4).map((img, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedImage(index);
                    setViewMode("image");
                  }}
                  className={`aspect-square bg-gray-50 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                    viewMode === "image" && selectedImage === index
                      ? "border-gold shadow-lg scale-105"
                      : "border-gray-300 hover:border-gold hover:scale-105"
                  }`}
                >
                  <img src={img} alt={`View ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-500 mb-2">Best Deal</p>
              <h1 className="text-3xl font-playfair font-bold text-gray-900 mb-4">{product.name}</h1>

              <div className="flex items-center space-x-2 mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < Math.floor(parseFloat(product.rating || "5")) ? "fill-current" : ""}`} />
                  ))}
                </div>
                <span className="text-sm text-gray-500">({product.reviewCount} reviews)</span>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600 font-medium mb-2">Hurry up! offer ends in:</p>
              <div className="flex space-x-4">
                <div className="text-center">
                  <div className="bg-red-600 text-white rounded-lg px-3 py-2 text-lg font-bold">06</div>
                  <p className="text-xs text-red-600 mt-1">DAYS</p>
                </div>
                <div className="text-center">
                  <div className="bg-red-600 text-white rounded-lg px-3 py-2 text-lg font-bold">00</div>
                  <p className="text-xs text-red-600 mt-1">HOURS</p>
                </div>
                <div className="text-center">
                  <div className="bg-red-600 text-white rounded-lg px-3 py-2 text-lg font-bold">35</div>
                  <p className="text-xs text-red-600 mt-1">MINS</p>
                </div>
                <div className="text-center">
                  <div className="bg-red-600 text-white rounded-lg px-3 py-2 text-lg font-bold">09</div>
                  <p className="text-xs text-red-600 mt-1">SECS</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-green-600 font-medium">✓ {product.inStock ? "IN STOCK" : "OUT OF STOCK"}</span>
            </div>

            <p className="text-gray-600 leading-relaxed">{product.description}</p>

            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <span className="text-3xl font-bold text-gold">₹{currentPrice.toLocaleString()}</span>
                <span className="text-lg text-gray-500 line-through">₹{originalPrice.toLocaleString()}</span>
                <Badge variant="destructive" className="bg-red-600">-{discount}%</Badge>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">Qty:</label>
              <div className="flex items-center space-x-3">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <Button variant="ghost" size="sm" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="h-10 w-10 p-0">
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 text-center min-w-[3rem]">{quantity}</span>
                  <Button variant="ghost" size="sm" onClick={() => setQuantity(quantity + 1)} className="h-10 w-10 p-0">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button onClick={handleAddToCart} disabled={isAddingToCart} className="bg-gold text-white hover:bg-yellow-600 px-8">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {isAddingToCart ? "Adding..." : "Add to cart"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">Size:</label>
              <div className="flex space-x-2">
                {(product.prodSize || ["XS", "S", "M", "L"]).map((size) => (
                  <Button 
                    key={size} 
                    variant={selectedSize === size ? "default" : "outline"} 
                    size="sm" 
                    onClick={() => setSelectedSize(size)} 
                    className={selectedSize === size ? "bg-gold text-white" : ""}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">
                Color: {!has3DModel && <span className="text-xs text-gray-500 italic">(Preview only - no 3D model)</span>}
              </label>
              <div className="flex space-x-2">
                {colorVariants.map((variant) => (
                  <div key={variant.name} className="relative">
                    <button
                      onClick={() => handleColorChange(variant.name)}
                      disabled={!has3DModel}
                      className={`w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                        !has3DModel
                          ? "opacity-70 cursor-not-allowed"
                          : "hover:scale-110"
                      } ${
                        selectedVariant === variant.name && has3DModel 
                          ? "border-gold border-4 scale-110 shadow-lg" 
                          : "border-gray-300 hover:border-gold"
                      }`}
                      style={{ backgroundColor: variant.displayColor }}
                      title={variant.name}
                    />
                    {!has3DModel && (
                      <div 
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: 'linear-gradient(to bottom right, transparent calc(50% - 1px), #ef4444 calc(50% - 1px), #ef4444 calc(50% + 1px), transparent calc(50% + 1px))',
                          borderRadius: '50%'
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <Button 
                variant="outline" 
                onClick={handleWishlistToggle}
                className="flex items-center space-x-2"
              >
                <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current text-red-500" : ""}`} />
                <span>{isInWishlist ? "Wishlisted" : "Add to Wishlist"}</span>
              </Button>
              <Button variant="outline" onClick={handleShare} className="flex items-center space-x-2">
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="information">Information</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-8">
              <div className="prose max-w-none">
                <p className="text-gray-600 leading-relaxed">{product.description}</p>
                <p className="text-gray-600 leading-relaxed mt-4">
                  Each curve and detail has been carefully crafted to create a piece that's both beautiful and meaningful.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="information" className="mt-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Product Information</h4>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Category:</dt>
                      <dd className="text-gray-900">{product.category}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Material:</dt>
                      <dd className="text-gray-900">{selectedVariant}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">3D Model:</dt>
                      <dd className="text-gray-900">{has3DModel ? "Available" : "Not Available"}</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Care Instructions</h4>
                  <ul className="text-gray-600 space-y-1">
                    <li>• Store in a dry place</li>
                    <li>• Clean with soft cloth</li>
                    <li>• Avoid harsh chemicals</li>
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-8">
              <ReviewSystem productId={product.id} />
            </TabsContent>
          </Tabs>
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-playfair font-bold text-gray-900 mb-2">Related Products</h2>
              <p className="text-gray-600">You might also like these products</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => {
                const relatedPrice = parseFloat(relatedProduct.price);
                const relatedOriginalPrice = relatedProduct.originalPrice 
                  ? parseFloat(relatedProduct.originalPrice) 
                  : relatedPrice * 1.2;
                
                return (
                  <Link key={relatedProduct.id} href={`/product-details/${relatedProduct.id}`}>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group hover:shadow-md transition-shadow cursor-pointer">
                      <div className="relative aspect-square">
                        <img 
                          src={relatedProduct.images?.[0]?.imageURL || relatedProduct.image} 
                          alt={relatedProduct.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                        />
                        <div className="absolute top-2 left-2">
                          <Badge variant="destructive" className="bg-red-600 text-white">
                            -{relatedProduct.discountPercent || 15}% OFF
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4">
                        <p className="text-xs text-gray-500 mb-1">{relatedProduct.category}</p>
                        <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 group-hover:text-gold transition-colors">
                          {relatedProduct.name}
                        </h3>
                        <div className="flex items-center mb-2">
                          <div className="flex text-yellow-400 text-sm">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-3 w-3 ${i < Math.floor(parseFloat(relatedProduct.rating || "5")) ? "fill-current" : ""}`} 
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500 ml-1">({relatedProduct.reviewCount})</span>
                        </div>
                        <div>
                          <span className="text-lg font-bold text-gold">
                            ₹{relatedPrice.toLocaleString()}
                          </span>
                          <span className="text-sm text-gray-500 line-through ml-2">
                            ₹{relatedOriginalPrice.toLocaleString()}
                          </span>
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
