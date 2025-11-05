export interface Trip {
  id: string;
  title: string;
  description: string;
  price: number;
  rating: number;
  nrOfRatings: number;
  verticalType: string;
  tags: string[];
  co2: number;
  thumbnailUrl: string;
  imageUrl: string;
  creationDate: string; // ISO date string
}

export type TripSortField = 'title' | 'price' | 'rating' | 'creationDate';
export type TripSortOrder = 'ASC' | 'DESC';

export interface TripQueryParams {
  sortBy?: TripSortField;
  sortOrder?: TripSortOrder;
  titleFilter?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  tags?: string[];
  page?: number; // 1-indexed
  limit?: number;
}
