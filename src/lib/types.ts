export type PublicationStatus = 'draft' | 'published';
export type AdmissionMode = 'walk_in' | 'external' | 'pending';

export type StaffRole =
  | 'super_admin'
  | 'hipro_management'
  | 'hotel_gm'
  | 'hotel_team';

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: 'HIPRO Super Admin / Blueprint Creator',
  hipro_management: 'HIPRO Management',
  hotel_gm: 'Hotel General Manager / Property Admin',
  hotel_team: 'Hotel Department Team',
};

export type ExperiencePillar =
  | 'Raga Teduh'
  | 'Nada, Rupa & Cerita'
  | 'Jejak Kriya';

export type DataClaimType =
  | 'Aktual terverifikasi'
  | 'Perlu validasi'
  | 'Asumsi'
  | 'Target'
  | 'Proyeksi'
  | 'Hipotesis'
  | 'Demo'
  | 'Belum tersedia';

export interface Venue {
  id: string;
  name: string;
  description: string;
  photos: string[]; // JSON array of URLs
}

export interface Performer {
  id: string;
  event_id: string;
  name: string;
  bio: string;
  portrait_url?: string | null;
  sort_order: number;
}

export interface EventGallery {
  id: string;
  event_id: string;
  image_url: string;
  alt_text?: string | null;
  caption?: string | null;
  sort_order: number;
}

export interface ScheduleChange {
  id: string;
  event_id: string;
  old_starts_at: string;
  old_ends_at: string;
  new_starts_at: string;
  new_ends_at: string;
  reason: string;
  admin_id: string;
  created_at: string;
}

export interface ExperienceElement {
  id: string;
  product_id: string;
  pillar: ExperiencePillar;
  role: 'core' | 'complementary';
  description: string;
  sort_order: number;
}

export interface ExperienceProduct {
  id: string;
  sku: string;
  name: string;
  core_pillar: ExperiencePillar;
  description: string;
  duration_minutes: number;
  inclusions: string;
  terms: string;
  commercial_focus: string;
  elements?: ExperienceElement[];
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  venue_id: string;
  venue_name?: string;
  starts_at: string; // ISO string (Asia/Jakarta representation)
  ends_at: string;
  publication_status: PublicationStatus;
  deleted_at?: string | null;
  featured_slot?: number | null; // null | 1 | 2
  cover_url?: string | null;
  cover_alt?: string | null;
  price_idr: number;
  admission_mode: AdmissionMode;
  registration_url?: string | null;
  attendance_note?: string | null;
  is_demo: number; // 0 | 1
  version: number;
  created_at: string;
  updated_at: string;

  // Additive Portal A fields
  product_id?: string | null;
  capacity?: number;
  booked_count?: number;
  product?: ExperienceProduct | null;

  // Joined fields
  performers?: Performer[];
  gallery?: EventGallery[];
  latest_schedule_change?: ScheduleChange | null;
  has_schedule_changed?: boolean;
}

export interface Admin {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: StaffRole;
  assigned_hotel_id?: string | null;
  permissions?: string | null; // comma-separated e.g. 'experience.manage'
  active: number; // 1 | 0
  created_at: string;
}

export interface EventFilter {
  month?: string; // "01" - "12" or undefined/all
  category?: string;
  venue_id?: string;
  pillar?: string;
  price?: 'all' | 'free' | 'paid';
  q?: string;
}

// Portal A Commercial & Loyalty
export interface Customer {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  circle_tier: string;
  circle_status: 'active' | 'expired' | 'proposed';
  consent_marketing: number;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  event_id: string;
  customer_id?: string | null;
  guest_name: string;
  guest_email: string;
  guest_phone?: string | null;
  quantity: number;
  unit_price_idr: number;
  discount_idr: number;
  promo_code?: string | null;
  total_idr: number;
  status: 'hold' | 'confirmed' | 'expired' | 'canceled' | 'refunded';
  payment_status: 'pending' | 'simulated_paid' | 'paid' | 'failed' | 'refunded';
  idempotency_key?: string | null;
  hold_expires_at?: string | null;
  created_at: string;
  updated_at: string;
  event_title?: string;
  event_starts_at?: string;
  event_ends_at?: string;
  venue_name?: string;
  tickets?: Ticket[];
}

export interface Ticket {
  id: string;
  booking_id: string;
  event_id: string;
  ticket_code: string;
  qr_token: string;
  attendee_name: string;
  status: 'valid' | 'used' | 'canceled';
  checked_in_at?: string | null;
  created_at: string;
}

export interface Story {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  cover_url: string;
  author_name: string;
  media_attribution: string;
  is_demo: number;
  published_at: string;
}

// Portal B HIPRO Transformation Hub
export interface Hotel {
  id: string;
  name: string;
  alias?: string | null;
  city: string;
  category: string;
  positioning: string;
  room_count: number;
  is_pilot: number;
  gm_pic?: string | null;
  occupancy_pct?: number | null;
  budget_occupancy_pct?: number | null;
  adr_idr?: number | null;
  revpar_idr?: number | null;
  revenue_idr?: number | null;
  budget_revenue_idr?: number | null;
  gop_idr?: number | null;
  ebitda_idr?: number | null;
  data_coverage_pct: number;
  diagnosis_status: string;
  transformation_status: string;
  segment?: string | null;
  segment_score_perf?: number | null;
  segment_score_pot?: number | null;
  segment_reason?: string | null;
  data_status_label: string;
}

export interface DiagnosisItem {
  id: string;
  hotel_id: string;
  dimension: string;
  question: string;
  actual_value?: string | null;
  benchmark_value?: string | null;
  gap_note?: string | null;
  finding?: string | null;
  hypothesis?: string | null;
  claim_type: DataClaimType;
  status: 'Not Started' | 'In Progress' | 'Data Missing' | 'Pending Review' | 'Validated';
  reviewer_comment?: string | null;
  updated_by?: string | null;
  updated_at: string;
}

export interface EvidenceRecord {
  id: string;
  hotel_id: string;
  period: string;
  category: string;
  title: string;
  metric_value: string;
  unit: string;
  source: string;
  pic: string;
  claim_type: DataClaimType;
  validation_status: 'Draft' | 'Pending Review' | 'Validated' | 'Returned';
  notes?: string | null;
  version: number;
  file_url?: string | null;
  updated_at: string;
}

export interface TransformationPlan {
  id: string;
  hotel_id: string;
  title: string;
  background: string;
  validated_root_cause: string;
  positioning_target: string;
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Approved' | 'In Progress' | 'Completed' | 'Evaluated';
  version: number;
  pic: string;
  reviewer_comment?: string | null;
  updated_at: string;
}
