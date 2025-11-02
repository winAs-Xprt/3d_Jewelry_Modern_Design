import Navbar from "@/components/navbar";
import HeroSlider from "@/components/hero-slider";
import CategoryBanner from "@/components/category-banner";
import FeaturedProducts from "@/components/featured-products";
import Testimonials from "@/components/testimonials";
import Footer from "@/components/footer";
import CartSidebar from "@/components/cart-sidebar";
import QuickViewModal from "@/components/quick-view-modal";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSlider />
      <CategoryBanner />
      {/* <FeaturedProducts /> */}
      <Testimonials />

      <Footer />
      <CartSidebar />
      <QuickViewModal />
    </div>
  );
}
