export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  role: 'USER' | 'ADMIN'
  is_verified: boolean
  created_at: string
}

export interface Profile {
  id: number
  user: User
  city: string
  university: string
  age: number
  gender: 'M' | 'F'
  smoker: boolean
  bio: string
  budget: number
  avatar: string
}

export interface Housing {
  id: number
  title: string
  description: string
  city: string
  address: string
  price: number
  rooms: number
  type: string
  available: boolean
  owner: User
  images: HousingImage[]
  created_at: string
  is_favorited: boolean
}

export interface HousingImage {
  id: number
  image_url: string
  is_primary: boolean
}

export interface RoommatePost {
  id: number
  title: string
  description: string
  city: string
  budget: number
  gender_preference: string
  smoker_preference: boolean
  is_active: boolean
  owner: User
  created_at: string
  is_favorited: boolean
}
export interface Conversation {
  id: number
  participant_one: User
  participant_two: User
  last_message: Message | null
  unread_count: number
  created_at: string
}

export interface Message {
  id: number
  conversation: number
  sender: User
  content: string
  is_read: boolean
  created_at: string
}

export interface Notification {
  id: number
  type: string
  title: string
  body: string
  is_read: boolean
  created_at: string
}

export interface AuthResponse {
  user: User
  access: string
  refresh: string
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface RoommateRequest {
  id: number
  post: number
  post_title: string
  sender: User
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
  updated_at: string
}
export interface Favorite {
  id: number
  housing: number | null
  housing_title: string | null
  housing_price: number | null
  housing_city: string | null
  roommate_post: number | null
  roommate_post_title: string | null
  roommate_post_budget: number | null
  roommate_post_city: string | null
  created_at: string
}