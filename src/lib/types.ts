export interface Profile {
  id: string
  full_name: string | null
  email: string
  created_at: string
}

export interface Property {
  id: string
  user_id: string
  address: string
  property_type: 'house' | 'apartment' | 'townhouse' | 'land' | 'commercial'
  bedrooms: number | null
  bathrooms: number | null
  car_spaces: number | null
  land_size: number | null
  floor_area: number | null
  purchase_price: number | null
  purchase_date: string | null
  notes: string | null
  image_url: string | null
  created_at: string
}
