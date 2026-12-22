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
      china_goes_upload_stage: {
        Row: {
          currency: string
          data_source: string
          destination_iso: string
          destination_name: string
          eu_member: boolean
          export_value_usd: number | null
          exporter_country: string
          family: string
          is_public: boolean
          national_code: string
          period: string
          port_code: string
          port_name: string
          quantity_tonnes: number | null
        }
        ComputedFields: never
        Insert: {
          currency: string
          data_source: string
          destination_iso: string
          destination_name: string
          eu_member: boolean
          export_value_usd?: number | null
          exporter_country: string
          family: string
          is_public: boolean
          national_code: string
          period: string
          port_code: string
          port_name: string
          quantity_tonnes?: number | null
        }
        Update: {
          currency?: string
          data_source?: string
          destination_iso?: string
          destination_name?: string
          eu_member?: boolean
          export_value_usd?: number | null
          exporter_country?: string
          family?: string
          is_public?: boolean
          national_code?: string
          period?: string
          port_code?: string
          port_name?: string
          quantity_tonnes?: number | null
        }
        Relationships: []
      }
      china_laminations_upload_stage: {
        Row: {
          currency: string
          data_source: string
          destination_iso: string
          destination_name: string
          eu_member: boolean
          export_value_usd: number | null
          exporter_country: string
          family: string
          is_public: boolean
          national_code: string
          period: string
          port_code: string
          port_name: string
          quantity_tonnes: number | null
        }
        ComputedFields: never
        Insert: {
          currency: string
          data_source: string
          destination_iso: string
          destination_name: string
          eu_member: boolean
          export_value_usd?: number | null
          exporter_country: string
          family: string
          is_public: boolean
          national_code: string
          period: string
          port_code: string
          port_name: string
          quantity_tonnes?: number | null
        }
        Update: {
          currency?: string
          data_source?: string
          destination_iso?: string
          destination_name?: string
          eu_member?: boolean
          export_value_usd?: number | null
          exporter_country?: string
          family?: string
          is_public?: boolean
          national_code?: string
          period?: string
          port_code?: string
          port_name?: string
          quantity_tonnes?: number | null
        }
        Relationships: []
      }
      country_reference: {
        Row: {
          adjective: string | null
          code: string
          is_china_destination: boolean
          name: string
          role: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          {
            foreignKeyName: "data_revision_log_refresh_id_fkey"
            columns: ["refresh_id"]
            isOneToOne: false
            referencedRelation: "public_refresh_history"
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
        ComputedFields: never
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
            foreignKeyName: "eurostat_import_cleaned_refresh_id_fkey"
            columns: ["refresh_id"]
            isOneToOne: false
            referencedRelation: "public_refresh_history"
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
        ComputedFields: never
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
            foreignKeyName: "eurostat_import_raw_refresh_id_fkey"
            columns: ["refresh_id"]
            isOneToOne: false
            referencedRelation: "public_refresh_history"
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
      export_observations: {
        Row: {
          currency: string
          data_source: string
          destination_iso: string
          destination_name: string
          eu_member: boolean
          export_value_local: number | null
          export_value_usd: number | null
          exporter_country: string
          family: string
          id: string
          is_public: boolean
          national_code: string
          period: string
          port_code: string
          port_name: string
          quantity_tonnes: number | null
        }
        ComputedFields: never
        Insert: {
          currency?: string
          data_source: string
          destination_iso: string
          destination_name: string
          eu_member?: boolean
          export_value_local?: number | null
          export_value_usd?: number | null
          exporter_country: string
          family: string
          id?: string
          is_public?: boolean
          national_code: string
          period: string
          port_code?: string
          port_name?: string
          quantity_tonnes?: number | null
        }
        Update: {
          currency?: string
          data_source?: string
          destination_iso?: string
          destination_name?: string
          eu_member?: boolean
          export_value_local?: number | null
          export_value_usd?: number | null
          exporter_country?: string
          family?: string
          id?: string
          is_public?: boolean
          national_code?: string
          period?: string
          port_code?: string
          port_name?: string
          quantity_tonnes?: number | null
        }
        Relationships: []
      }
      japan_customs_releases: {
        Row: {
          is_public: boolean
          months: number
          observations: NonNullable<Json>
          source_updated: string
          source_url: string
          year: number
        }
        ComputedFields: never
        Insert: {
          is_public?: boolean
          months: number
          observations: NonNullable<Json>
          source_updated: string
          source_url: string
          year: number
        }
        Update: {
          is_public?: boolean
          months?: number
          observations?: NonNullable<Json>
          source_updated?: string
          source_url?: string
          year?: number
        }
        Relationships: []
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
        ComputedFields: never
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
        ComputedFields: never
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
      quota_allocations: {
        Row: {
          created_at: string
          hs_cn_code: string
          id: string
          initial_quota_tonnes: number
          is_public: boolean
          order_number: string
          origin_country: string
          product_type: string
          quota_end_date: string
          quota_start_date: string
          sort_order: number
          source_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hs_cn_code: string
          id?: string
          initial_quota_tonnes: number
          is_public?: boolean
          order_number: string
          origin_country: string
          product_type: string
          quota_end_date?: string
          quota_start_date?: string
          sort_order?: number
          source_url: string
        }
        Update: {
          created_at?: string
          hs_cn_code?: string
          id?: string
          initial_quota_tonnes?: number
          is_public?: boolean
          order_number?: string
          origin_country?: string
          product_type?: string
          quota_end_date?: string
          quota_start_date?: string
          sort_order?: number
          source_url?: string
        }
        Relationships: []
      }
      quota_benchmark_settings: {
        Row: {
          id: boolean
          is_public: boolean
          period_end: string
          period_start: string
          reference_period_days: number
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          is_public?: boolean
          period_end?: string
          period_start?: string
          reference_period_days?: number
        }
        Update: {
          id?: boolean
          is_public?: boolean
          period_end?: string
          period_start?: string
          reference_period_days?: number
        }
        Relationships: []
      }
      quota_retrieval_logs: {
        Row: {
          errors: NonNullable<Json>
          failure_count: number
          id: string
          started_at: string
          success_count: number
          trigger: string
        }
        ComputedFields: never
        Insert: {
          errors?: NonNullable<Json>
          failure_count?: number
          id?: string
          started_at?: string
          success_count?: number
          trigger: string
        }
        Update: {
          errors?: NonNullable<Json>
          failure_count?: number
          id?: string
          started_at?: string
          success_count?: number
          trigger?: string
        }
        Relationships: []
      }
      quota_snapshots: {
        Row: {
          allocation_id: string
          awaiting_allocation_tonnes: number | null
          critical: boolean | null
          exhaustion_date: string | null
          id: string
          initial_official_tonnes: number | null
          last_allocation_date: string | null
          official_update_date: string | null
          raw_source_data: Json | null
          remaining_tonnes: number
          retrieval_timestamp: string
          snapshot_date: string
          source_status: string
          utilization_percentage: number
          utilized_tonnes: number
          validation_notes: string[]
        }
        ComputedFields: never
        Insert: {
          allocation_id: string
          awaiting_allocation_tonnes?: number | null
          critical?: boolean | null
          exhaustion_date?: string | null
          id?: string
          initial_official_tonnes?: number | null
          last_allocation_date?: string | null
          official_update_date?: string | null
          raw_source_data?: Json | null
          remaining_tonnes: number
          retrieval_timestamp?: string
          snapshot_date: string
          source_status: string
          utilization_percentage: number
          utilized_tonnes: number
          validation_notes?: string[]
        }
        Update: {
          allocation_id?: string
          awaiting_allocation_tonnes?: number | null
          critical?: boolean | null
          exhaustion_date?: string | null
          id?: string
          initial_official_tonnes?: number | null
          last_allocation_date?: string | null
          official_update_date?: string | null
          raw_source_data?: Json | null
          remaining_tonnes?: number
          retrieval_timestamp?: string
          snapshot_date?: string
          source_status?: string
          utilization_percentage?: number
          utilized_tonnes?: number
          validation_notes?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "quota_snapshots_allocation_id_fkey"
            columns: ["allocation_id"]
            isOneToOne: false
            referencedRelation: "quota_allocations"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
      serbia_comtrade_imports: {
        Row: {
          is_public: boolean
          net_mass_kg: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset: string
          source_updated_at: string
          statistical_value_eur: number | null
          statistical_value_usd: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset?: string
          source_updated_at?: string
          statistical_value_eur?: number | null
          statistical_value_usd?: number | null
          status?: string
        }
        Update: {
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code?: string
          period?: string
          product_code?: string
          source_dataset?: string
          source_updated_at?: string
          statistical_value_eur?: number | null
          statistical_value_usd?: number | null
          status?: string
        }
        Relationships: []
      }
      swiss_impex_imports: {
        Row: {
          is_public: boolean
          net_mass_kg: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset: string
          source_updated_at: string
          statistical_value_chf: number | null
          statistical_value_eur: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset?: string
          source_updated_at: string
          statistical_value_chf?: number | null
          statistical_value_eur?: number | null
          status?: string
        }
        Update: {
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code?: string
          period?: string
          product_code?: string
          source_dataset?: string
          source_updated_at?: string
          statistical_value_chf?: number | null
          statistical_value_eur?: number | null
          status?: string
        }
        Relationships: []
      }
      turkey_comtrade_imports: {
        Row: {
          is_public: boolean
          net_mass_kg: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset: string | null
          source_updated_at: string | null
          statistical_value_eur: number | null
          statistical_value_usd: number | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset?: string | null
          source_updated_at?: string | null
          statistical_value_eur?: number | null
          statistical_value_usd?: number | null
          status?: string | null
        }
        Update: {
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code?: string
          period?: string
          product_code?: string
          source_dataset?: string | null
          source_updated_at?: string | null
          statistical_value_eur?: number | null
          statistical_value_usd?: number | null
          status?: string | null
        }
        Relationships: []
      }
      turkey_comtrade_laminations_imports: {
        Row: {
          id: string
          is_public: boolean
          net_mass_kg: number | null
          partner_code: string
          period: string
          product_code: string
          source_dataset: string
          source_updated_at: string | null
          statistical_value_eur: number | null
          statistical_value_usd: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code: string
          period: string
          product_code?: string
          source_dataset?: string
          source_updated_at?: string | null
          statistical_value_eur?: number | null
          statistical_value_usd?: number | null
        }
        Update: {
          id?: string
          is_public?: boolean
          net_mass_kg?: number | null
          partner_code?: string
          period?: string
          product_code?: string
          source_dataset?: string
          source_updated_at?: string | null
          statistical_value_eur?: number | null
          statistical_value_usd?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      public_quota_retrieval_status: {
        Row: {
          failure_count: number | null
          started_at: string | null
          success_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_refresh_history: {
        Row: {
          cleaned_rows_count: number | null
          completed_at: string | null
          error_message: string | null
          eurostat_updated: string | null
          id: string | null
          latest_period: string | null
          raw_rows_count: number | null
          revisions_count: number | null
          source_url: string | null
          started_at: string | null
          status: string | null
          trigger_source: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_report_history: {
        Row: {
          cn_filter: string | null
          data_extracted_at: string | null
          eurostat_updated: string | null
          files: string[] | null
          generated_at: string | null
          id: string | null
          reporting_month: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_revision_history: {
        Row: {
          after_value: number | null
          before_value: number | null
          detected_at: string | null
          field: string | null
          id: string | null
          partner_code: string | null
          period: string | null
          product_code: string | null
          reporter_code: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      export_intelligence_agg: {
        Args: {
          p_dest: string
          p_exporter: string
          p_family: string
          p_from: string
          p_group: string
          p_hs: string
          p_port: string
          p_to: string
        }
        Returns: {
          currency: string
          data_source: string
          exporter: string
          grp: string
          n: number
          tonnes: number
          uv_local: number
          uv_usd: number
          value_local: number
          value_usd: number
        }[]
      }
      export_intelligence_agg_v2: {
        Args: {
          p_dest: string
          p_exporter: string
          p_family: string
          p_from: string
          p_group: string
          p_hs: string
          p_port: string
          p_to: string
        }
        Returns: {
          currency: string
          data_source: string
          exporter: string
          grp: string
          matched_tonnes: number
          matched_usd: number
          n: number
          tonnes: number
          uv_local: number
          uv_usd: number
          value_local: number
          value_usd: number
        }[]
      }
      export_intelligence_meta: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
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
