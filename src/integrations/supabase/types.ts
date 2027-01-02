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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      navigator_audit_events: {
        Row: {
          answer: string | null
          api_calls: number
          created_at: string
          demo_run_id: string
          elapsed_ms: number | null
          id: string
          outcome: string
          policy: string
          prompt_version: string | null
          request_id: string
          retry_of: string | null
          router: string
          session_id: string
          tenant_id: string
          tool: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          api_calls?: number
          created_at?: string
          demo_run_id: string
          elapsed_ms?: number | null
          id?: string
          outcome: string
          policy: string
          prompt_version?: string | null
          request_id: string
          retry_of?: string | null
          router: string
          session_id: string
          tenant_id: string
          tool: string
          user_id?: string | null
        }
        Update: {
          answer?: string | null
          api_calls?: number
          created_at?: string
          demo_run_id?: string
          elapsed_ms?: number | null
          id?: string
          outcome?: string
          policy?: string
          prompt_version?: string | null
          request_id?: string
          retry_of?: string | null
          router?: string
          session_id?: string
          tenant_id?: string
          tool?: string
          user_id?: string | null
        }
        Relationships: []
      }
      navigator_memberships: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["navigator_role"]
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: Database["public"]["Enums"]["navigator_role"]
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["navigator_role"]
          tenant_id?: string
          user_id?: string
        }
        Relationships: []
      }
      navigator_study_feedback: {
        Row: {
          approach: string
          comment: string | null
          created_at: string
          id: string
          participant: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          approach: string
          comment?: string | null
          created_at?: string
          id?: string
          participant: string
          rating: number
        }
        Update: {
          approach?: string
          comment?: string | null
          created_at?: string
          id?: string
          participant?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "navigator_study_feedback_participant_fkey"
            columns: ["participant"]
            isOneToOne: false
            referencedRelation: "navigator_study_invites"
            referencedColumns: ["participant"]
          },
        ]
      }
      navigator_study_invites: {
        Row: {
          code: string
          created_at: string
          familiar: boolean | null
          participant: string
          plan_index: number
          started_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          familiar?: boolean | null
          participant: string
          plan_index: number
          started_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          familiar?: boolean | null
          participant?: string
          plan_index?: number
          started_at?: string | null
        }
        Relationships: []
      }
      navigator_study_tasks: {
        Row: {
          approach: string
          clicks: number
          corrections: number
          created_at: string
          elapsed_ms: number
          empty_searches: number
          fallbacks: number
          follow_ups: number
          gave_up: boolean
          id: string
          model_calls: number
          participant: string
          position: number
          queries: number
          rephrases: number
          success: boolean
          task_id: string
          wrong_opens: number
        }
        ComputedFields: never
        Insert: {
          approach: string
          clicks: number
          corrections: number
          created_at?: string
          elapsed_ms: number
          empty_searches?: number
          fallbacks?: number
          follow_ups?: number
          gave_up?: boolean
          id?: string
          model_calls?: number
          participant: string
          position: number
          queries: number
          rephrases?: number
          success: boolean
          task_id: string
          wrong_opens?: number
        }
        Update: {
          approach?: string
          clicks?: number
          corrections?: number
          created_at?: string
          elapsed_ms?: number
          empty_searches?: number
          fallbacks?: number
          follow_ups?: number
          gave_up?: boolean
          id?: string
          model_calls?: number
          participant?: string
          position?: number
          queries?: number
          rephrases?: number
          success?: boolean
          task_id?: string
          wrong_opens?: number
        }
        Relationships: [
          {
            foreignKeyName: "navigator_study_tasks_participant_fkey"
            columns: ["participant"]
            isOneToOne: false
            referencedRelation: "navigator_study_invites"
            referencedColumns: ["participant"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      navigator_role: "operator" | "helpdesk"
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
      navigator_role: ["operator", "helpdesk"],
    },
  },
} as const
