import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    name: "Sarah Johnson",
    location: "New York, NY",
    image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
    rating: 5,
    text: "The diamond ring I purchased exceeded all my expectations. The craftsmanship is exceptional, and the customer service was outstanding. I couldn't be happier with my purchase!"
  },
  {
    name: "Michael Chen", 
    location: "San Francisco, CA",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
    rating: 5,
    text: "I bought an engagement ring here, and it was perfect. The staff helped me choose the ideal design, and my fiancée absolutely loves it. The quality is unmatched!"
  },
  {
    name: "Emily Rodriguez",
    location: "Miami, FL", 
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
    rating: 5,
    text: "The pearl necklace I ordered is absolutely stunning. The shipping was fast, packaging was beautiful, and the quality is exactly what I was hoping for. Highly recommended!"
  },
  {
    name: "David Thompson",
    location: "Chicago, IL",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
    rating: 5,
    text: "Exceptional service and beautiful jewelry. I've purchased several pieces for my wife, and each one has been flawless. The attention to detail is remarkable."
  }
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const testimonialsPerView = 3;
  const maxIndex = Math.max(0, testimonials.length - testimonialsPerView);

  const nextTestimonial = () => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  };

  const previousTestimonial = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  return (
    <section className="py-16 bg-light-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-playfair font-bold text-gray-900 mb-4">What Our Customers Say</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Read testimonials from our satisfied customers who have experienced the exceptional quality and beauty of our jewelry.
          </p>
        </div>
        
        <div className="relative">
          <div className="testimonial-slider overflow-hidden">
            <div 
              className="testimonial-track flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * (100 / testimonialsPerView)}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="testimonial-slide flex-shrink-0 w-full md:w-1/3 px-4">
                  <div className="bg-white rounded-2xl p-8 shadow-lg h-full">
                    <div className="flex items-center mb-6">
                      <img 
                        src={testimonial.image} 
                        alt={testimonial.name}
                        className="w-16 h-16 rounded-full object-cover mr-4"
                      />
                      <div>
                        <h4 className="font-playfair font-semibold text-lg text-gray-900">
                          {testimonial.name}
                        </h4>
                        <p className="text-gray-600">{testimonial.location}</p>
                      </div>
                    </div>
                    <div className="flex text-yellow-400 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-current" />
                      ))}
                    </div>
                    <p className="text-gray-700 leading-relaxed">{testimonial.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Navigation Arrows */}
          <Button
            variant="ghost"
            size="lg"
            onClick={previousTestimonial}
            disabled={currentIndex === 0}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white shadow-lg rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={nextTestimonial}
            disabled={currentIndex >= maxIndex}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white shadow-lg rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </Button>
        </div>
      </div>
    </section>
  );
}
