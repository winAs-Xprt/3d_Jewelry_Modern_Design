import { useState, useMemo, useEffect, useRef } from "react";
import { useRoute, Link } from "wouter";
import { Heart, Star, Minus, Plus, Share2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import CartSidebar from "@/components/cart-sidebar";
import ReviewSystem from "@/components/review-system";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { getVariantImage, getVariantColor, mockProducts, type Product } from "@/lib/products";
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// ✅ MODIFIED: Metal material presets with glossy/glassy finish (low roughness values)
const METAL_MATERIALS = {
  'Gold': null, // ✅ Gold shows original GLB materials (Normal effect)
  'Rose Gold': { color: 0xb76e79, metalness: 0.95, roughness: 0.05 }, // ✅ Changed from 0.2 to 0.05 for glossy finish
  'White Gold': { color: 0xe8e8e8, metalness: 0.9, roughness: 0.03 }, // ✅ Changed from 0.2 to 0.03 for glassy finish
  'Black Metal': { color: 0x1a1a1a, metalness: 0.85, roughness: 0.08 } // ✅ Changed from 0.2 to 0.08 for glossy finish
};

const Ring3D = ({ selectedVariant, product, className }: { selectedVariant: string; product: Product; className?: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number | null>(null);
  
  // Store original materials from GLB file
  const originalMaterialsRef = useRef<Map<THREE.Mesh, THREE.Material | THREE.Material[]>>(new Map());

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
      alpha: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Create environment for realistic PBR lighting
    const environment = new RoomEnvironment();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(environment).texture;
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 10;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;
    controlsRef.current = controls;

    // PROFESSIONAL LIGHTING SETUP - Enhanced for glossy materials
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 2.5); // ✅ Increased intensity
    directionalLight1.position.set(5, 8, 5);
    directionalLight1.castShadow = true;
    directionalLight1.shadow.mapSize.width = 2048;
    directionalLight1.shadow.mapSize.height = 2048;
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 1.5); // ✅ Increased intensity
    directionalLight2.position.set(-5, 5, -5);
    scene.add(directionalLight2);

    const directionalLight3 = new THREE.DirectionalLight(0xffffff, 1.0); // ✅ Increased intensity
    directionalLight3.position.set(0, -3, 5);
    scene.add(directionalLight3);

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0xf0f0f0, 0.7); // ✅ Increased intensity
    scene.add(hemisphereLight);

    const spotLight = new THREE.SpotLight(0xffffff, 1.5); // ✅ Increased intensity
    spotLight.position.set(3, 6, 3);
    spotLight.angle = Math.PI / 6;
    spotLight.penumbra = 0.5;
    spotLight.castShadow = true;
    scene.add(spotLight);

    const loader = new GLTFLoader();
    const modelPath = '/src/3dmodels/GLBFormat.glb';

    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;
        modelRef.current = model;

        console.log("Loaded model successfully");

        // Store original materials before any modifications
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            console.log("Mesh:", child.name, "| Material:", child.material?.name);
            
            // Clone and store original material(s)
            if (Array.isArray(child.material)) {
              originalMaterialsRef.current.set(child, child.material.map(mat => mat.clone()));
            } else {
              originalMaterialsRef.current.set(child, child.material.clone());
            }
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        model.position.x = -center.x;
        model.position.y = -center.y;
        model.position.z = -center.z;

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.5 / maxDim;
        model.scale.setScalar(scale);

        // Apply materials based on variant
        applyMaterialsToModel(model, selectedVariant);

        scene.add(model);
        console.log('✅ GLB Model loaded successfully!');
      },
      (xhr) => {
        console.log(`Loading: ${((xhr.loaded / xhr.total) * 100).toFixed(2)}%`);
      },
      (error) => {
        console.error('❌ Error loading GLB model:', error);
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

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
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
              object.material.forEach(material => material.dispose());
            } else {
              object.material?.dispose();
            }
          }
        });
      }
      
      originalMaterialsRef.current.clear();
    };
  }, [selectedVariant]);

  // ✅ MODIFIED: Apply glossy materials with enhanced reflections
  const applyMaterialsToModel = (model: THREE.Group, variant: string) => {
    const scene = sceneRef.current;
    const metalMaterial = METAL_MATERIALS[variant as keyof typeof METAL_MATERIALS];

    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        const name = child.name;

    // --- Always ensure diamonds have correct material ---
    if (name.startsWith("GeoSphere")) {
      const diamondMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.0,
        roughness: 0.0,
        transmission: 0.95,
        thickness: 0.5,
        ior: 2.4,
        reflectivity: 1.0,
        transparent: true,
        opacity: 0.95,
        clearcoat: 1.0,
        clearcoatRoughness: 0.0,
        envMap: scene?.environment || null,
        envMapIntensity: 1.2,
      });
      child.material = diamondMaterial;
      child.material.needsUpdate = true;
      return;
    }

    // --- Tube01 → the ring band ---
    if (name === "Tube01") {
      if (variant === "Gold" || metalMaterial === null) {
        // restore original (GLB) band material for Gold
        const originalMaterial = originalMaterialsRef.current.get(child);
        if (originalMaterial) {
          if (Array.isArray(originalMaterial)) {
            child.material = originalMaterial.map((mat) => mat.clone());
          } else {
            child.material = originalMaterial.clone();
          }
          child.material.needsUpdate = true;
        }
      } else {
        // custom metal for other variants
        const ringMaterial = new THREE.MeshStandardMaterial({
          color: metalMaterial.color,
          metalness: metalMaterial.metalness,
          roughness: metalMaterial.roughness,
          envMap: scene?.environment || null,
          envMapIntensity: 1.5,
        });
        child.material = ringMaterial;
        child.material.needsUpdate = true;
      }
 

        // if (variant === 'Gold' || metalMaterial === null) {
        //   // Restore original material
        //   const originalMaterial = originalMaterialsRef.current.get(child);
        //   if (originalMaterial) {
        //     if (Array.isArray(originalMaterial)) {
        //       child.material = originalMaterial.map(mat => mat.clone());
        //     } else {
        //       child.material = originalMaterial.clone();
        //     }
        //     child.material.needsUpdate = true;
        //     console.log(`✅ Restored original material for ${child.name}`);
        //   }
        // } else {
        //   // Tube01 → glossy metal color with high reflectivity
        //   if (child.name === "Tube01") {
        //     const ringMaterial = new THREE.MeshStandardMaterial({
        //       color: metalMaterial.color,
        //       metalness: metalMaterial.metalness,
        //       roughness: metalMaterial.roughness, // ✅ Low roughness = glossy/glassy finish
        //       envMap: scene?.environment || null,
        //       envMapIntensity: 2.0, // ✅ Increased for more reflections
        //     });
        //     child.material = ringMaterial;
        //     console.log(`✅ Applied glossy ${variant} material to ${child.name}`);
        //   } 
        //   // Diamonds → transparent refractive with crystal-clear appearance
        //   else if (child.name.startsWith("GeoSphere")) {
        //     const diamondMaterial = new THREE.MeshPhysicalMaterial({
        //       color: 0xffffff,
        //       metalness: 0.0,
        //       roughness: 0.0, // ✅ Perfect smoothness for glass-like appearance
        //       transmission: 0.98, // ✅ Increased transmission
        //       thickness: 0.5,
        //       ior: 2.42, // ✅ Diamond refractive index
        //       reflectivity: 1.0,
        //       transparent: true,
        //       opacity: 0.95,
        //       clearcoat: 1.0,
        //       clearcoatRoughness: 0.0,
        //       envMap: scene?.environment || null,
        //       envMapIntensity: 2.5, // ✅ Strong reflections for diamonds
        //     });
        //     child.material = diamondMaterial;
        //     console.log(`✅ Applied crystal-clear diamond material to ${child.name}`);
        //   }
          
          child.material.needsUpdate = true;
        }
      }
    });
  };

  return (
    <div className={`relative ${className}`}>
      <div ref={containerRef} className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: '400px' }} />
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white text-xs px-3 py-2 rounded-lg">
        🎨 3D Model Viewer
      </div>
      <div className="absolute top-4 left-4 bg-white bg-opacity-90 text-gray-800 text-xs px-3 py-2 rounded-lg shadow-lg">
        💍 {selectedVariant === 'Gold' ? 'Original Ring Design' : `${selectedVariant} Glossy Ring with Diamond`}
      </div>
      <div className="absolute bottom-4 left-4 bg-white bg-opacity-90 text-gray-600 text-xs px-3 py-1 rounded-lg">
        🖱️ Drag to rotate • Scroll to zoom
      </div>
    </div>
  );
};

export default function ProductDetails() {
  const [, params] = useRoute("/product-details/:id");
  const productId = params?.id ? parseInt(params.id) : null;
  
  const [selectedVariant, setSelectedVariant] = useState<string>("Gold");
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);

  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();

  const product = useMemo(() => 
    mockProducts.find(p => p.id === productId), 
    [productId]
  );

  const isInWishlist = wishlistItems.some(item => item.productId === productId);

  const relatedProducts = useMemo(() => 
    mockProducts.filter(p => 
      p.id !== productId && p.category === product?.category
    ).slice(0, 4),
    [productId, product?.category]
  );

  if (!product) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Product Not Found</h2>
            <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
            <Link href="/shop">
              <Button className="bg-gold text-white hover:bg-yellow-600">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
        <CartSidebar />
      </div>
    );
  }

  const currentImage = selectedVariant 
    ? getVariantImage(selectedVariant, product.image)
    : product.image;

  const productImages = [
    currentImage,
    "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    "https://images.unsplash.com/photo-1611652022419-a9419f74343d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600"
  ];

  const sizes = ["XS", "S", "M", "L", "XL"];

  const colorVariants = [
    { name: 'Gold', displayColor: 'linear-gradient(135deg, #d4af37 0%, #f4e5a1 50%, #d4af37 100%)' },
    { name: 'Rose Gold', displayColor: '#b76e79' },
    { name: 'White Gold', displayColor: '#e8e8e8' },
    { name: 'Black Metal', displayColor: '#1a1a1a' }
  ];

  const handleAddToCart = () => {
    addToCart.mutate({
      productId: product.id,
      quantity,
      selectedVariant: selectedVariant || null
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

  const currentPrice = parseFloat(product.price);
  const originalPrice = currentPrice * 1.2;
  const discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);

  const handleColorChange = (variantName: string) => {
    setSelectedVariant(variantName);
    setSelectedImage(0);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>🏠</span>
            <span>/</span>
            <span className="hover:text-gold cursor-pointer">Shop</span>
            <span>/</span>
            <span className="text-gold font-medium">Product Details</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden">
              {selectedImage === 0 ? (
                <Ring3D selectedVariant={selectedVariant} product={product} className="w-full h-full" />
              ) : (
                <img 
                  src={productImages[selectedImage]} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            
            <div className="grid grid-cols-4 gap-3">
              <button
                onClick={() => setSelectedImage(0)}
                className={`aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg overflow-hidden border-2 transition-colors flex items-center justify-center ${
                  selectedImage === 0 ? 'border-gold' : 'border-transparent hover:border-gray-300'
                }`}
              >
                <div className="text-center">
                  {selectedVariant === 'Gold' ? (
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-gold mx-auto mb-1 relative" 
                      style={{ background: 'linear-gradient(135deg, #d4af37 0%, #f4e5a1 50%, #d4af37 100%)' }}
                    >
                      <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                        ✨
                      </span>
                    </div>
                  ) : (
                    <div 
                      className="w-6 h-6 rounded-full border-2 border-gold mx-auto mb-1" 
                      style={{ backgroundColor: colorVariants.find(v => v.name === selectedVariant)?.displayColor || '#d4af37' }}
                    ></div>
                  )}
                  <span className="text-xs text-gray-600 font-medium">3D</span>
                </div>
              </button>
              
              {productImages.slice(1).map((image, index) => (
                <button
                  key={index + 1}
                  onClick={() => setSelectedImage(index + 1)}
                  className={`aspect-square bg-gray-50 rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === index + 1 ? 'border-gold' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img 
                    src={image} 
                    alt={`${product.name} ${index + 2}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm text-gray-500 mb-2">Best Deal</p>
              <h1 className="text-3xl font-playfair font-bold text-gray-900 mb-4">
                {product.name}
              </h1>
              
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < Math.floor(parseFloat(product.rating || "5")) ? 'fill-current' : ''}`} 
                    />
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
              <span className="text-sm text-green-600 font-medium">✓ IN STOCK</span>
            </div>

            <p className="text-gray-600 leading-relaxed">
              Experience the elegant beauty of this exquisite {selectedVariant === 'Gold' ? 'original design' : selectedVariant} ring{selectedVariant !== 'Gold' ? ' with a stunning crystal-clear diamond' : ''}. 
              {selectedVariant !== 'Gold' && ' Featuring a glossy, mirror-like finish that captures and reflects light beautifully.'} 
              Crafted with intricate detailing and timeless design, this piece captures the essence of fine craftsmanship. 
              The ring features delicate engravings and a comfortable fit, making it perfect for everyday wear or special occasions.
            </p>

            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <span className="text-3xl font-bold text-gold">
                  ${currentPrice.toLocaleString()}
                </span>
                <span className="text-lg text-gray-500 line-through">
                  ${originalPrice.toLocaleString()}
                </span>
                <Badge variant="destructive" className="bg-red-600">
                  -{discount}%
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">Qty:</label>
              <div className="flex items-center space-x-3">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-10 w-10 p-0"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 text-center min-w-[3rem]">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-10 w-10 p-0"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={addToCart.isPending}
                  className="bg-gold text-white hover:bg-yellow-600 px-8"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {addToCart.isPending ? "Adding..." : "Add to cart"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">Size:</label>
              <div className="flex space-x-2">
                {sizes.map((size) => (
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
              <label className="text-sm font-medium text-gray-900">Color:</label>
              <div className="flex space-x-2">
                {colorVariants.map((variant) => (
                  <button
                    key={variant.name}
                    onClick={() => handleColorChange(variant.name)}
                    className={`w-10 h-10 rounded-full border-2 transition-all duration-300 hover:scale-110 relative overflow-hidden ${
                      selectedVariant === variant.name ? 'border-gold border-4 scale-110 shadow-lg' : 'border-gray-300 hover:border-gold'
                    }`}
                    style={{ 
                      background: variant.displayColor 
                    }}
                    title={variant.name}
                  >
                    {variant.name === 'Gold' && (
                      <span className="absolute inset-0 flex items-center justify-center text-white text-lg font-bold drop-shadow-md">
                        ✨
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <Button
                variant="outline"
                onClick={handleWishlistToggle}
                className="flex items-center space-x-2"
              >
                <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current text-red-500' : ''}`} />
                <span>{isInWishlist ? 'Wishlisted' : 'Wishlist'}</span>
              </Button>
              <Button variant="outline" className="flex items-center space-x-2">
                <Share2 className="h-4 w-4" />
                <span>Compare</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="information">Information</TabsTrigger>
              <TabsTrigger value="reviews">Reviews (1)</TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="mt-8">
              <div className="prose max-w-none">
                <p className="text-gray-600 leading-relaxed">
                  This exquisite {selectedVariant === 'Gold' ? 'original design' : selectedVariant} ring {selectedVariant !== 'Gold' ? 'with crystal-clear diamond' : ''} is a masterpiece of jewelry design. 
                  {selectedVariant !== 'Gold' && ' The glossy, mirror-like finish creates stunning light reflections and a premium appearance.'} 
                  Inspired by timeless craftsmanship, it features intricate detailing and elegant aesthetics. 
                  The ring showcases delicate engravings that tell a story of heritage and artistic excellence.
                </p>
                <p className="text-gray-600 leading-relaxed mt-4">
                  Each curve and detail has been carefully crafted to create a piece that's both beautiful and meaningful. 
                  {selectedVariant !== 'Gold' && ' The high-polish glossy finish enhances the metal\'s natural beauty and provides exceptional light play.'} 
                  The design maintains the essence of traditional aesthetics while offering a modern 
                  interpretation that fits seamlessly into contemporary jewelry collections.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="information" className="mt-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Product Information</h4>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Material:</dt>
                      <dd className="text-gray-900">{selectedVariant === 'Gold' ? 'Original Design' : selectedVariant}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Finish:</dt>
                      <dd className="text-gray-900">{selectedVariant === 'Gold' ? 'As Designed' : 'High-Polish Glossy'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Weight:</dt>
                      <dd className="text-gray-900">3.2g</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Gemstone:</dt>
                      <dd className="text-gray-900">{selectedVariant === 'Gold' ? 'As Designed' : 'Crystal-Clear Diamond'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Origin:</dt>
                      <dd className="text-gray-900">Handcrafted</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Care Instructions</h4>
                  <ul className="text-gray-600 space-y-1">
                    <li>• Store in a dry place</li>
                    <li>• Clean with soft cloth for glossy finish</li>
                    <li>• Avoid harsh chemicals</li>
                    <li>• Professional polishing recommended</li>
                    <li>• Handle with care to maintain shine</li>
                  </ul>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-8">
              <ReviewSystem productId={product.id} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="mt-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-playfair font-bold text-gray-900 mb-2">Related Products</h2>
            <p className="text-gray-600">Add related products to weekly lineup</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <Link key={relatedProduct.id} href={`/product-details/${relatedProduct.id}`}>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group hover:shadow-md transition-shadow cursor-pointer">
                  <div className="relative aspect-square">
                    <img 
                      src={relatedProduct.image} 
                      alt={relatedProduct.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute top-2 left-2">
                      <Badge variant="destructive" className="bg-gold text-white">
                        SALE
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-500 mb-1">{relatedProduct.category}</p>
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 group-hover:text-gold transition-colors">{relatedProduct.name}</h3>
                    <div className="flex items-center mb-2">
                      <div className="flex text-yellow-400 text-sm">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-3 w-3 ${i < Math.floor(parseFloat(relatedProduct.rating || "5")) ? 'fill-current' : ''}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-gold">
                          ${parseFloat(relatedProduct.price).toLocaleString()}
                        </span>
                        <span className="text-sm text-gray-500 line-through ml-2">
                          ${(parseFloat(relatedProduct.price) * 1.2).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Footer />
      <CartSidebar />
    </div>
  );
}
