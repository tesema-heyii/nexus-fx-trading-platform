/** Hand-maintained until Supabase CLI generation is configured. Keep in sync with migrations. */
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
          display_name: string | null;
          timezone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: { id: string; display_name?: string | null; timezone?: string };
        Update: { display_name?: string | null; timezone?: string };
        Relationships: [];
      };
      roles: {
        Row: { id: number; name: "user" | "admin"; description: string };
        Insert: { name: "user" | "admin"; description: string };
        Update: never;
        Relationships: [];
      };
      profile_roles: {
        Row: {
          profile_id: string;
          role_id: number;
          granted_at: string;
          granted_by: string | null;
        };
        Insert: {
          profile_id: string;
          role_id: number;
          granted_by?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      risk_settings: {
        Row: {
          user_id: string;
          account_currency: string;
          risk_per_trade: number;
          max_open_risk: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          account_currency?: string;
          risk_per_trade?: number;
          max_open_risk?: number;
        };
        Update: {
          account_currency?: string;
          risk_per_trade?: number;
          max_open_risk?: number;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          action: string;
          object_type: string;
          object_id: string | null;
          request_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          actor_id?: string | null;
          action: string;
          object_type: string;
          object_id?: string | null;
          request_id?: string | null;
          metadata?: Json;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type RiskSettings = Database["public"]["Tables"]["risk_settings"]["Row"];
