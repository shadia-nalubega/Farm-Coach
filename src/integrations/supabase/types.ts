export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      business_records: {
        Row: {
          amount: number
          created_at: string
          details: Json
          id: string
          kind: string
          name: string
          status: string
        }
        Insert: {
          amount?: number
          created_at?: string
          details?: Json
          id?: string
          kind: string
          name: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          details?: Json
          id?: string
          kind?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      market_observations: {
        Row: {
          buyer: string | null
          commodity: string
          confidence: string
          detail: string
          district: string
          enterprise_id: string
          experience: string | null
          id: string
          kind: string
          land_acres: number | null
          market: string
          observation_date: string
          price: number | null
          production_months: number | null
          quantity: number | null
          region: string
          retrieved_at: string
          source_name: string
          source_url: string
          startup_cost: number | null
          unit: string
          verified: boolean
        }
        Insert: {
          buyer?: string | null
          commodity: string
          confidence: string
          detail: string
          district: string
          enterprise_id: string
          experience?: string | null
          id?: string
          kind: string
          land_acres?: number | null
          market: string
          observation_date: string
          price?: number | null
          production_months?: number | null
          quantity?: number | null
          region: string
          retrieved_at?: string
          source_name: string
          source_url: string
          startup_cost?: number | null
          unit: string
          verified?: boolean
        }
        Update: {
          buyer?: string | null
          commodity?: string
          confidence?: string
          detail?: string
          district?: string
          enterprise_id?: string
          experience?: string | null
          id?: string
          kind?: string
          land_acres?: number | null
          market?: string
          observation_date?: string
          price?: number | null
          production_months?: number | null
          quantity?: number | null
          region?: string
          retrieved_at?: string
          source_name?: string
          source_url?: string
          startup_cost?: number | null
          unit?: string
          verified?: boolean
        }
        Relationships: []
      }
      news_articles: {
        Row: {
          category: string
          country: string
          created_at: string
          dedupe_key: string
          feed_url: string
          id: string
          image_attribution: string | null
          image_url: string | null
          original_url: string
          publication_date: string
          retrieved_at: string
          source_organization: string
          summary: string
          title: string
        }
        Insert: {
          category: string
          country?: string
          created_at?: string
          dedupe_key: string
          feed_url: string
          id?: string
          image_attribution?: string | null
          image_url?: string | null
          original_url: string
          publication_date: string
          retrieved_at?: string
          source_organization: string
          summary: string
          title: string
        }
        Update: {
          category?: string
          country?: string
          created_at?: string
          dedupe_key?: string
          feed_url?: string
          id?: string
          image_attribution?: string | null
          image_url?: string | null
          original_url?: string
          publication_date?: string
          retrieved_at?: string
          source_organization?: string
          summary?: string
          title?: string
        }
        Relationships: []
      }
      news_source_status: {
        Row: {
          error: string | null
          feed_url: string
          last_attempt_at: string
          last_success_at: string | null
          source_organization: string
          status: string
        }
        Insert: {
          error?: string | null
          feed_url: string
          last_attempt_at?: string
          last_success_at?: string | null
          source_organization: string
          status: string
        }
        Update: {
          error?: string | null
          feed_url?: string
          last_attempt_at?: string
          last_success_at?: string | null
          source_organization?: string
          status?: string
        }
        Relationships: []
      }
      service_state: {
        Row: {
          blocked: boolean
          reason: string | null
          selected_voice: string | null
          service: string
          updated_at: string
        }
        Insert: {
          blocked?: boolean
          reason?: string | null
          selected_voice?: string | null
          service: string
          updated_at?: string
        }
        Update: {
          blocked?: boolean
          reason?: string | null
          selected_voice?: string | null
          service?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_usage: {
        Row: {
          created_at: string
          id: string
          operation: string
          service: string
          status: number
        }
        Insert: {
          created_at?: string
          id?: string
          operation: string
          service: string
          status: number
        }
        Update: {
          created_at?: string
          id?: string
          operation?: string
          service?: string
          status?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_briefs: {
        Row: {
          created_at: string
          district: string
          highlights: Json
          id: string
          observation_ids: string[]
          week_start: string
        }
        Insert: {
          created_at?: string
          district?: string
          highlights: Json
          id?: string
          observation_ids: string[]
          week_start: string
        }
        Update: {
          created_at?: string
          district?: string
          highlights?: Json
          id?: string
          observation_ids?: string[]
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      business_metrics: { Args: never; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
