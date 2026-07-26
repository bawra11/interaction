export type UserRole = "admin" | "member" | "certified";

export type PaymentStatus = "pending" | "paid" | "failed" | "skipped" | "refunded";
export type ApplicationStatus = "draft" | "submitted" | "paid" | "under_review" | "verified" | "rejected";
export type RegistrationStatus = "pending" | "confirmed" | "cancelled";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  created_at: string;
}

export interface DistinctionType {
  id: string;
  name: string;
  slug: string;
  description: string;
  fee_usd: number;
  criteria: string[];
  rewards: string[];
  active: boolean;
}

export interface DistinctionApplication {
  id: string;
  user_id?: string;
  distinction_type_id: string;
  full_name: string;
  email: string;
  phone: string;
  address?: string;
  bio?: string;
  certificate_name?: string;
  certificate_issuer?: string;
  certificate_year?: string;
  certificate_file_url?: string;
  image_urls: string[];
  status: ApplicationStatus;
  payment_status: PaymentStatus;
  stripe_session_id?: string;
  locked_preview: boolean;
  verified_at?: string;
  created_at: string;
}

export interface Program {
  id: string;
  kind: "event" | "course" | "camp";
  title: string;
  slug: string;
  description: string;
  image_url: string;
  level?: string;
  location?: string;
  starts_at?: string;
  ends_at?: string;
  price_inr: number;
  features: string[];
  active: boolean;
}

export interface Registration {
  id: string;
  user_id?: string;
  program_id: string;
  full_name: string;
  email: string;
  phone: string;
  notes?: string;
  status: RegistrationStatus;
  payment_status: PaymentStatus;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  amount_inr: number;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  section: "members" | "behind_the_scenes" | "portfolio" | "hero";
  title: string;
  author: string;
  image_url: string;
  type: "wide" | "portrait" | "square";
  published: boolean;
  sort_order: number;
}

export interface SiteContent {
  key: string;
  title: string;
  body: string;
  meta?: Record<string, string>;
}
