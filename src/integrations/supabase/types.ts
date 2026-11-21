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
      country_reference: {
        Row: {
          adjective: string | null
          code: string
          is_china_destination: boolean
          name: string
          role: string
        }
        Insert: {
          adjective?: string | null
          code: string
          is_china_destination?: boolean
          name: string
          role: string
        }
        Update: {
          adjective?: string | null
          code?: string
          is_china_destination?: boolean
          name?: string
          role?: string
        }
        Relationships: []
      }
      data_refresh_log: {
        Row: {
          cleaned_rows_count: number
          completed_at: string | null
          error_message: string | null
          eurostat_updated: string | null
          id: string
          latest_period: string | null
          raw_rows_count: number
          revisions_count: number
          source_url: string | null
          started_at: string
          status: string
          trigger_source: string
        }
        Insert: {
          cleaned_rows_count?: number
          completed_at?: string | null
          error_message?: string | null
          eurostat_updated?: string | null
          id?: string
          latest_period?: string | null
          raw_rows_count?: number
          revisions_count?: number
          source_url?: string | null
          started_at?: string
          status?: string
          trigger_source?: string
        }
        Update: {
          cleaned_rows_count?: number
          completed_at?: string | null
          error_message?: string | null
          eurostat_updated?: string | null
          id?: string
          latest_period?: string | null
          raw_rows_count?: number
          revisions_count?: number
          source_url?: string | null
          started_at?: string
          status?: string
          trigger_source?: string
        }
        Relationships: []
      }
      data_revision_log: {
        Row: {
          after_value: number | null
          before_value: number | null
          detected_at: string
          field: string
          id: string
          partner_code: string
          period: string
          product_code: string
          refresh_id: string | null
          reporter_code: string
        }
        Insert: {
          after_value?: number | null
          before_value?: number | null
          detected_at?: string
          field: string
          id?: string
          partner_code: string
          period: string
          product_code: string
          refresh_id?: string | null
          reporter_code: string
        }
        Update: {
          after_value?: number | null
          before_value?: number | null
          detected_at?: string
          field?: string
          id?: string
          partner_code?: string
          period?: string
          product_code?: string
          refresh_id?: string | null
          reporter_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_revision_log_refresh_id_fkey"
            columns: ["refresh_id"]
            isOneToOne: false
            referencedRelation: "data_refresh_log"
            referencedColumns: ["id"]
          },
        ]
      }
      eurostat_import_cleaned: {
        Row: {
          data_status: string
          extracted_at: string
          net_mass_kg: number | null
          partner_code: string
          period: string
          product_code: string
          refresh_id: string | null
          reporter_code: string
          statistical_value_eur: number | null
          tonnes: number | null
          unit_value_eur_per_t: number | null
        }
        Insert: {
          data_status?: string
          extracted_at?: string
          net_mass_kg?: number | null
          partner_code: string
          period: string
          product_code: string
          refresh_id?: string | null
          reporter_code: string
          statistical_value_eur?: number | null
          tonnes?: number | null
          unit_value_eur_per_t?: number | null
        }
        Update: {
          data_status?: string
          extracted_at?: string
          net_mass_kg?: number | null
          partner_code?: string
          period?: string
          product_code?: string
          refresh_id?: string | null
          reporter_code?: string
          statistical_value_eur?: number | null
          tonnes?: number | null
          unit_value_eur_per_t?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "eurostat_import_cleaned_partner_code_fkey"
            columns: ["partner_code"]
            isOneToOne: false
            referencedRelation: "country_reference"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "eurostat_import_cleaned_product_code_fkey"
            columns: ["product_code"]
            isOneToOne: false
            referencedRelation: "product_reference"
            referencedColumns: ["cn_code"]
          },
          {
            foreignKeyName: "eurostat_import_cleaned_refresh_id_fkey"
            columns: ["refresh_id"]
            isOneToOne: false
            referencedRelation: "data_refresh_log"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eurostat_import_cleaned_reporter_code_fkey"
            columns: ["reporter_code"]
            isOneToOne: false
            referencedRelation: "country_reference"
            referencedColumns: ["code"]
          },
        ]
      }
      eurostat_import_raw: {
        Row: {
          dataset: string
          eurostat_updated: string | null
          extracted_at: string
          flow: string
          freq: string
          partner_code: string
          period: string
          product_code: string
          quantity_in_100kg: number | null
          refresh_id: string | null
          reporter_code: string
          value_in_euros: number | null
        }
        Insert: {
          dataset?: string
          eurostat_updated?: string | null
          extracted_at?: string
          flow?: string
          freq?: string
          partner_code: string
          period: string
          product_code: string
          quantity_in_100kg?: number | null
          refresh_id?: string | null
          reporter_code: string
          value_in_euros?: number | null
        }
        Update: {
          dataset?: string
          eurostat_updated?: string | null
          extracted_at?: string
          flow?: string
          freq?: string
          partner_code?: string
          period?: string
          product_code?: string
          quantity_in_100kg?: number | null
          refresh_id?: string | null
          reporter_code?: string
          value_in_euros?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "eurostat_import_raw_partner_code_fkey"
            columns: ["partner_code"]
            isOneToOne: false
            referencedRelation: "country_reference"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "eurostat_import_raw_product_code_fkey"
            columns: ["product_code"]
            isOneToOne: false
            referencedRelation: "product_reference"
            referencedColumns: ["cn_code"]
          },
          {
            foreignKeyName: "eurostat_import_raw_refresh_id_fkey"
            columns: ["refresh_id"]
            isOneToOne: false
            referencedRelation: "data_refresh_log"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eurostat_import_raw_reporter_code_fkey"
            columns: ["reporter_code"]
            isOneToOne: false
            referencedRelation: "country_reference"
            referencedColumns: ["code"]
          },
        ]
      }
      monthly_import_summary: {
        Row: {
          cn_codes_reported: number
          partner_code: string
          period: string
          reporter_code: string
          total_net_mass_kg: number | null
          total_tonnes: number | null
          total_value_eur: number | null
          updated_at: string
          weighted_unit_value_eur_per_t: number | null
        }
        Insert: {
          cn_codes_reported?: number
          partner_code: string
          period: string
          reporter_code: string
          total_net_mass_kg?: number | null
          total_tonnes?: number | null
          total_value_eur?: number | null
          updated_at?: string
          weighted_unit_value_eur_per_t?: number | null
        }
        Update: {
          cn_codes_reported?: number
          partner_code?: string
          period?: string
          reporter_code?: string
          total_net_mass_kg?: number | null
          total_tonnes?: number | null
          total_value_eur?: number | null
          updated_at?: string
          weighted_unit_value_eur_per_t?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "monthly_import_summary_partner_code_fkey"
            columns: ["partner_code"]
            isOneToOne: false
            referencedRelation: "country_reference"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "monthly_import_summary_reporter_code_fkey"
            columns: ["reporter_code"]
            isOneToOne: false
            referencedRelation: "country_reference"
            referencedColumns: ["code"]
          },
        ]
      }
      product_reference: {
        Row: {
          cn_code: string
          description: string
          label: string
          width_category: string
        }
        Insert: {
          cn_code: string
          description: string
          label: string
          width_category: string
        }
        Update: {
          cn_code?: string
          description?: string
          label?: string
          width_category?: string
        }
        Relationships: []
      }
      report_history: {
        Row: {
          cn_filter: string
          data_extracted_at: string | null
          eurostat_updated: string | null
          files: string[]
          generated_at: string
          id: string
          reporting_month: string
        }
        Insert: {
          cn_filter?: string
          data_extracted_at?: string | null
          eurostat_updated?: string | null
          files: string[]
          generated_at?: string
          id?: string
          reporting_month: string
        }
        Update: {
          cn_filter?: string
          data_extracted_at?: string | null
          eurostat_updated?: string | null
          files?: string[]
          generated_at?: string
          id?: string
          reporting_month?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
