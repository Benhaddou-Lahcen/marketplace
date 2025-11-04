export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'BANNED';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  images: string[];
  pricePerDay: number;
  depositAmount: number;
  isActive: boolean;
  createdAt: string;
  ownerId: string;
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  category: Category;
  reviews?: Review[];
  unavailabilities?: Unavailability[];
  _count?: {
    reservations: number;
  };
}

export interface Unavailability {
  id: string;
  startDate: string;
  endDate: string;
}

export interface Reservation {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  depositAmount: number;
  platformFee: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  item: Item;
  renter?: User;
  createdAt: string;
  capturedAt?: string;
  depositReleasedAt?: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
