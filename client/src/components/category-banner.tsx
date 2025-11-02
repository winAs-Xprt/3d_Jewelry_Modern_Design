import { Button } from "@/components/ui/button";

const categories = [
  {
    title: "Wedding Rings",
    description: "Celebrate your eternal bond with our exquisite wedding ring collection.",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
  },
  {
    title: "Necklaces", 
    description: "Elegant necklaces that add sophistication to any ensemble.",
    image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
  },
  {
    title: "Pearl Collection",
    description: "Timeless pearls that embody grace and sophistication.",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
  },
  {
    title: "Diamond Rings",
    description: "Brilliant diamonds that capture light and hearts alike.", 
    image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
  }
];

export default function CategoryBanner() {
  return (
    <section className="py-16 bg-light-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-playfair font-bold text-gray-900 mb-4">Our Collections</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our curated selection of fine jewelry, each piece crafted with meticulous attention to detail and timeless design.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {categories.map((category, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
            >
              <div
                className="h-64 bg-cover bg-center"
                style={{ backgroundImage: `url('${category.image}')` }}
              ></div>
              <div className="p-6">
                <h3 className="text-2xl font-playfair font-semibold text-gray-900 mb-2">
                  {category.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {category.description}
                </p>
                <Button 
                  variant="ghost"
                  className="text-gold font-semibold hover:text-yellow-600 transition-colors p-0"
                >
                  Shop Now →
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
