// const brands = [
//   { name: "Tiffany & Co", logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=100" },
//   { name: "Cartier", logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=100" },
//   { name: "Harry Winston", logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=100" },
//   { name: "Van Cleef & Arpels", logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=100" },
//   { name: "Bulgari", logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=100" },
//   { name: "Graff", logo: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=100" }
// ];

// export default function BrandLogos() {
//   return (
//     <section className="py-16 bg-white">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="text-center mb-12">
//           <h2 className="text-3xl font-playfair font-bold text-gray-900 mb-4">Trusted by Leading Brands</h2>
//           <p className="text-lg text-gray-600">We partner with renowned jewelry houses and luxury brands worldwide</p>
//         </div>
        
//         <div className="brand-slider overflow-hidden">
//           <div className="brand-track flex items-center space-x-12 animate-scroll">
//             {/* Duplicate brands for seamless loop */}
//             {[...brands, ...brands].map((brand, index) => (
//               <div key={index} className="flex-shrink-0">
//                 <img 
//                   src={brand.logo} 
//                   alt={brand.name}
//                   className="h-12 object-contain opacity-60 hover:opacity-100 transition-opacity"
//                 />
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
