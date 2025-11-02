export interface Review {
  id: string;
  productId: number;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

const REVIEWS_KEY = 'jewelry_reviews';

export function getProductReviews(productId: number): Review[] {
  try {
    const reviews = localStorage.getItem(REVIEWS_KEY);
    if (!reviews) return [];
    
    const allReviews: Review[] = JSON.parse(reviews);
    return allReviews.filter(review => review.productId === productId);
  } catch (error) {
    console.error('Error getting reviews:', error);
    return [];
  }
}

export function addReview(review: Omit<Review, 'id' | 'date'>): Review {
  try {
    const newReview: Review = {
      ...review,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString()
    };

    const existingReviews = getAllReviews();
    const updatedReviews = [...existingReviews, newReview];
    
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(updatedReviews));
    return newReview;
  } catch (error) {
    console.error('Error adding review:', error);
    throw new Error('Failed to add review');
  }
}

export function deleteReview(reviewId: string): boolean {
  try {
    const existingReviews = getAllReviews();
    const updatedReviews = existingReviews.filter(review => review.id !== reviewId);
    
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(updatedReviews));
    return true;
  } catch (error) {
    console.error('Error deleting review:', error);
    return false;
  }
}

export function getAllReviews(): Review[] {
  try {
    const reviews = localStorage.getItem(REVIEWS_KEY);
    return reviews ? JSON.parse(reviews) : [];
  } catch (error) {
    console.error('Error getting all reviews:', error);
    return [];
  }
}

export function getAverageRating(productId: number): number {
  const reviews = getProductReviews(productId);
  if (reviews.length === 0) return 0;
  
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  return totalRating / reviews.length;
}

export function getReviewCount(productId: number): number {
  return getProductReviews(productId).length;
}