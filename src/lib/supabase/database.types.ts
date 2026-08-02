export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "admin" | "member" | "distinguished";
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          role?: "admin" | "member" | "distinguished";
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      community_members: {
        Row: {
          id: string;
          username: string;
          kind: "distinguished" | "member";
          full_name: string;
          bio: string;
          avatar_url: string | null;
          location: string | null;
          active: boolean;
          sort_order: number;
          user_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          kind?: "distinguished" | "member";
          full_name: string;
          bio?: string;
          avatar_url?: string | null;
          location?: string | null;
          active?: boolean;
          sort_order?: number;
          user_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["community_members"]["Insert"]>;
        Relationships: [];
      };
      member_distinctions: {
        Row: {
          id: string;
          member_id: string;
          distinction_type_id: string | null;
          label: string;
          sort_order: number;
          awarded_application_id: string | null;
          awarded_at: string;
          visible: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          member_id: string;
          distinction_type_id?: string | null;
          label: string;
          sort_order?: number;
          awarded_application_id?: string | null;
          awarded_at?: string;
          visible?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["member_distinctions"]["Insert"]>;
        Relationships: [];
      };
      member_testimonials: {
        Row: {
          id: string;
          member_id: string;
          from_member_id: string;
          quote: string;
          sort_order: number;
          visible: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          member_id: string;
          from_member_id: string;
          quote: string;
          sort_order?: number;
          visible?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["member_testimonials"]["Insert"]>;
        Relationships: [];
      };
      distinction_types: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          fee_usd: number;
          reapply_fee_usd: number;
          format: string;
          certificate_url: string;
          badge_url: string;
          criteria: Json;
          rewards: Json;
          active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          slug: string;
          description?: string;
          fee_usd?: number;
          reapply_fee_usd?: number;
          format?: string;
          certificate_url?: string;
          badge_url?: string;
          criteria?: Json;
          rewards?: Json;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["distinction_types"]["Insert"]>;
        Relationships: [];
      };
      distinction_applications: {
        Row: {
          id: string;
          user_id: string | null;
          member_id: string | null;
          distinction_type_id: string;
          full_name: string;
          email: string;
          phone: string;
          address: string | null;
          bio: string | null;
          certificate_name: string | null;
          certificate_issuer: string | null;
          certificate_year: string | null;
          certificate_file_url: string | null;
          status: "draft" | "applied" | "processed" | "certified" | "rejected";
          payment_status: "pending" | "paid" | "failed" | "skipped" | "refunded";
          payment_slip_url: string | null;
          payment_archive_url: string | null;
          payment_verified_at: string | null;
          payment_verified_by: string | null;
          locked_preview: boolean;
          certified_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          member_id?: string | null;
          distinction_type_id: string;
          full_name: string;
          email: string;
          phone?: string;
          address?: string | null;
          bio?: string | null;
          certificate_name?: string | null;
          certificate_issuer?: string | null;
          certificate_year?: string | null;
          certificate_file_url?: string | null;
          status?: "draft" | "applied" | "processed" | "certified" | "rejected";
          payment_status?: "pending" | "paid" | "failed" | "skipped" | "refunded";
          payment_slip_url?: string | null;
          payment_archive_url?: string | null;
          payment_verified_at?: string | null;
          payment_verified_by?: string | null;
          locked_preview?: boolean;
          certified_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["distinction_applications"]["Insert"]>;
        Relationships: [];
      };
      application_images: {
        Row: {
          id: string;
          application_id: string;
          image_url: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          image_url: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["application_images"]["Insert"]>;
        Relationships: [];
      };
      programs: {
        Row: {
          id: string;
          kind: "event" | "course" | "camp" | "session";
          event_category: "exhibition" | "other" | "coastal" | null;
          title: string;
          slug: string;
          description: string;
          image_url: string;
          level: string | null;
          location: string | null;
          starts_at: string | null;
          ends_at: string | null;
          price_inr: number;
          features: Json;
          active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id: string;
          kind: "event" | "course" | "camp" | "session";
          event_category?: "exhibition" | "other" | "coastal" | null;
          title: string;
          slug: string;
          description?: string;
          image_url?: string;
          level?: string | null;
          location?: string | null;
          starts_at?: string | null;
          ends_at?: string | null;
          price_inr?: number;
          features?: Json;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["programs"]["Insert"]>;
        Relationships: [];
      };
      registrations: {
        Row: {
          id: string;
          user_id: string | null;
          member_id: string | null;
          program_id: string;
          full_name: string;
          email: string;
          phone: string;
          notes: string | null;
          status: "pending" | "confirmed" | "cancelled";
          payment_status: "pending" | "paid" | "failed" | "skipped" | "refunded";
          payment_slip_url: string | null;
          payment_archive_url: string | null;
          payment_verified_at: string | null;
          payment_verified_by: string | null;
          amount_inr: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          member_id?: string | null;
          program_id: string;
          full_name: string;
          email: string;
          phone?: string;
          notes?: string | null;
          status?: "pending" | "confirmed" | "cancelled";
          payment_status?: "pending" | "paid" | "failed" | "skipped" | "refunded";
          payment_slip_url?: string | null;
          payment_archive_url?: string | null;
          payment_verified_at?: string | null;
          payment_verified_by?: string | null;
          amount_inr?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["registrations"]["Insert"]>;
        Relationships: [];
      };
      gallery_items: {
        Row: {
          id: string;
          section: "members" | "behind_the_scenes" | "portfolio" | "hero";
          title: string;
          author: string;
          image_url: string;
          type: "wide" | "portrait" | "square";
          published: boolean;
          placements: string[];
          sort_order: number;
          caption: string | null;
          member_id: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          section: "members" | "behind_the_scenes" | "portfolio" | "hero";
          title: string;
          author?: string;
          image_url: string;
          type?: "wide" | "portrait" | "square";
          published?: boolean;
          placements?: string[];
          sort_order?: number;
          caption?: string | null;
          member_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gallery_items"]["Insert"]>;
        Relationships: [];
      };
      gallery_votes: {
        Row: {
          photo_id: string;
          member_id: string;
          value: "up" | "down";
          created_at: string;
        };
        Insert: {
          photo_id: string;
          member_id: string;
          value: "up" | "down";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["gallery_votes"]["Insert"]>;
        Relationships: [];
      };
      faqs: {
        Row: { id: string; question: string; answer: string; sort_order: number };
        Insert: { id: string; question: string; answer?: string; sort_order?: number };
        Update: Partial<Database["public"]["Tables"]["faqs"]["Insert"]>;
        Relationships: [];
      };
      about_items: {
        Row: { id: string; title: string; body: string; sort_order: number };
        Insert: { id: string; title: string; body?: string; sort_order?: number };
        Update: Partial<Database["public"]["Tables"]["about_items"]["Insert"]>;
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          name: string;
          short_name: string;
          email: string;
          phone: string;
          address: string;
          instagram: string;
          facebook: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          short_name?: string;
          email?: string;
          phone?: string;
          address?: string;
          instagram?: string;
          facebook?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_settings"]["Insert"]>;
        Relationships: [];
      };
      member_media_assets: {
        Row: {
          id: string;
          scope: "members" | "bts";
          member_id: string | null;
          storage_path: string;
          public_url: string;
          original_name: string;
          mime_type: string;
          byte_size: number;
          gallery_item_id: string | null;
          uploaded_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          scope: "members" | "bts";
          member_id?: string | null;
          storage_path: string;
          public_url: string;
          original_name?: string;
          mime_type: string;
          byte_size: number;
          gallery_item_id?: string | null;
          uploaded_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["member_media_assets"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_role: { Args: Record<string, never>; Returns: "admin" | "member" | "distinguished" };
      is_admin: { Args: Record<string, never>; Returns: boolean };
      is_signed_in: { Args: Record<string, never>; Returns: boolean };
      has_role: { Args: { required: "admin" | "member" | "distinguished" }; Returns: boolean };
      current_member_id: { Args: Record<string, never>; Returns: string | null };
      current_member_username: { Args: Record<string, never>; Returns: string | null };
      role_rank: { Args: { r: "admin" | "member" | "distinguished" }; Returns: number };
      sync_member_access_state: { Args: { p_member_id: string }; Returns: undefined };
    };
    Enums: {
      user_role: "admin" | "member" | "distinguished";
      payment_status: "pending" | "paid" | "failed" | "skipped" | "refunded";
      application_status: "draft" | "applied" | "processed" | "certified" | "rejected";
      registration_status: "pending" | "confirmed" | "cancelled";
      program_kind: "event" | "course" | "camp" | "session";
      event_category: "exhibition" | "other" | "coastal";
      gallery_section: "members" | "behind_the_scenes" | "portfolio" | "hero";
      member_kind: "distinguished" | "member";
      photo_vote_value: "up" | "down";
      gallery_image_type: "wide" | "portrait" | "square";
      media_scope: "members" | "bts";
    };
    CompositeTypes: Record<string, never>;
  };
};
