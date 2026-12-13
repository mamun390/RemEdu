export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type ExamResultPolicy =
  | "IMMEDIATE_AFTER_END"
  | "CUSTOM_TIME"
  | "IMMEDIATE_ON_SUBMIT";

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      admission_units: {
        Row: {
          id: number;
          is_active: boolean;
          name: string;
          slug: string;
          sort_order: number;
          university_id: number;
        };
        Insert: {
          id?: never;
          is_active?: boolean;
          name: string;
          slug: string;
          sort_order?: number;
          university_id: number;
        };
        Update: {
          id?: never;
          is_active?: boolean;
          name?: string;
          slug?: string;
          sort_order?: number;
          university_id?: number;
        };
        Relationships: [];
      };
      attempt_answers: {
        Row: {
          attempt_id: string;
          id: string;
          is_correct: boolean;
          question_id: string;
          selected_option: string | null;
        };
        Insert: {
          attempt_id: string;
          id?: string;
          is_correct?: boolean;
          question_id: string;
          selected_option?: string | null;
        };
        Update: {
          attempt_id?: string;
          id?: string;
          is_correct?: boolean;
          question_id?: string;
          selected_option?: string | null;
        };
        Relationships: [];
      };
      chapters: {
        Row: {
          id: string;
          name: string;
          sort_order: number;
          subject_id: string;
        };
        Insert: {
          id?: string;
          name: string;
          sort_order?: number;
          subject_id: string;
        };
        Update: {
          id?: string;
          name?: string;
          sort_order?: number;
          subject_id?: string;
        };
        Relationships: [];
      };
      class_progress: {
        Row: {
          class_id: string;
          user_id: string;
          watched_at: string;
        };
        Insert: {
          class_id: string;
          user_id: string;
          watched_at?: string;
        };
        Update: {
          class_id?: string;
          user_id?: string;
          watched_at?: string;
        };
        Relationships: [];
      };
      classes: {
        Row: {
          chapter_id: string;
          class_date: string | null;
          drive_note_url: string | null;
          extra_link_label: string | null;
          extra_link_url: string | null;
          id: string;
          instructor_name: string;
          is_free_preview: boolean;
          is_published: boolean;
          linked_exam_id: string | null;
          slide_url: string | null;
          sort_order: number;
          title: string;
          youtube_url: string | null;
        };
        Insert: {
          chapter_id: string;
          class_date?: string | null;
          drive_note_url?: string | null;
          extra_link_label?: string | null;
          extra_link_url?: string | null;
          id?: string;
          instructor_name?: string;
          is_free_preview?: boolean;
          is_published?: boolean;
          linked_exam_id?: string | null;
          slide_url?: string | null;
          sort_order?: number;
          title: string;
          youtube_url?: string | null;
        };
        Update: {
          chapter_id?: string;
          class_date?: string | null;
          drive_note_url?: string | null;
          extra_link_label?: string | null;
          extra_link_url?: string | null;
          id?: string;
          instructor_name?: string;
          is_free_preview?: boolean;
          is_published?: boolean;
          linked_exam_id?: string | null;
          slide_url?: string | null;
          sort_order?: number;
          title?: string;
          youtube_url?: string | null;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          cover_image_url: string | null;
          created_at: string;
          description: string;
          fee_bdt: number;
          id: string;
          is_free: boolean;
          is_published: boolean;
          original_fee_bdt: number | null;
          slug: string;
          title: string;
          unit_id: number;
        };
        Insert: {
          cover_image_url?: string | null;
          created_at?: string;
          description?: string;
          fee_bdt?: number;
          id?: string;
          is_free?: boolean;
          is_published?: boolean;
          original_fee_bdt?: number | null;
          slug: string;
          title: string;
          unit_id: number;
        };
        Update: {
          cover_image_url?: string | null;
          created_at?: string;
          description?: string;
          fee_bdt?: number;
          id?: string;
          is_free?: boolean;
          is_published?: boolean;
          original_fee_bdt?: number | null;
          slug?: string;
          title?: string;
          unit_id?: number;
        };
        Relationships: [];
      };
      enrollments: {
        Row: {
          course_id: string;
          enrolled_at: string;
          enrolled_by_admin_id: string | null;
          id: string;
          payment_id: string | null;
          status: string;
          user_id: string;
        };
        Insert: {
          course_id: string;
          enrolled_at?: string;
          enrolled_by_admin_id?: string | null;
          id?: string;
          payment_id?: string | null;
          status?: string;
          user_id: string;
        };
        Update: {
          course_id?: string;
          enrolled_at?: string;
          enrolled_by_admin_id?: string | null;
          id?: string;
          payment_id?: string | null;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      exam_attempts: {
        Row: {
          correct_count: number;
          draft_answers_json: NonNullable<Json>;
          exam_id: string;
          expires_at: string;
          final_score: number;
          id: string;
          is_official_live: boolean;
          skipped_count: number;
          started_at: string;
          submitted_at: string | null;
          user_id: string;
          wrong_count: number;
        };
        Insert: {
          correct_count?: number;
          draft_answers_json?: NonNullable<Json>;
          exam_id: string;
          expires_at: string;
          final_score?: number;
          id?: string;
          is_official_live?: boolean;
          skipped_count?: number;
          started_at?: string;
          submitted_at?: string | null;
          user_id: string;
          wrong_count?: number;
        };
        Update: {
          correct_count?: number;
          draft_answers_json?: NonNullable<Json>;
          exam_id?: string;
          expires_at?: string;
          final_score?: number;
          id?: string;
          is_official_live?: boolean;
          skipped_count?: number;
          started_at?: string;
          submitted_at?: string | null;
          user_id?: string;
          wrong_count?: number;
        };
        Relationships: [];
      };
      exam_courses: {
        Row: {
          course_id: string;
          created_at: string;
          exam_id: string;
        };
        Insert: {
          course_id: string;
          created_at?: string;
          exam_id: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          exam_id?: string;
        };
        Relationships: [];
      };
      exams: {
        Row: {
          course_id: string | null;
          created_at: string;
          duration_minutes: number;
          id: string;
          instructions: string | null;
          is_free_exam: boolean;
          is_published: boolean;
          live_end_at: string | null;
          live_start_at: string | null;
          marks_per_question: number;
          negative_mark_value: number;
          negative_marking_enabled: boolean;
          result_policy: string;
          result_release_at: string | null;
          shuffle_options: boolean;
          shuffle_questions: boolean;
          title: string;
          unit_id: number | null;
        };
        Insert: {
          course_id?: string | null;
          created_at?: string;
          duration_minutes?: number;
          id?: string;
          instructions?: string | null;
          is_free_exam?: boolean;
          is_published?: boolean;
          live_end_at?: string | null;
          live_start_at?: string | null;
          marks_per_question?: number;
          negative_mark_value?: number;
          negative_marking_enabled?: boolean;
          result_policy?: string;
          result_release_at?: string | null;
          shuffle_options?: boolean;
          shuffle_questions?: boolean;
          title: string;
          unit_id?: number | null;
        };
        Update: {
          course_id?: string | null;
          created_at?: string;
          duration_minutes?: number;
          id?: string;
          instructions?: string | null;
          is_free_exam?: boolean;
          is_published?: boolean;
          live_end_at?: string | null;
          live_start_at?: string | null;
          marks_per_question?: number;
          negative_mark_value?: number;
          negative_marking_enabled?: boolean;
          result_policy?: string;
          result_release_at?: string | null;
          shuffle_options?: boolean;
          shuffle_questions?: boolean;
          title?: string;
          unit_id?: number | null;
        };
        Relationships: [];
      };
      instructors: {
        Row: {
          created_at: string;
          department: string;
          id: string;
          name: string;
          photo_url: string | null;
          profile_url: string | null;
          role_badge: string;
          sort_order: number;
          university: string;
        };
        Insert: {
          created_at?: string;
          department?: string;
          id?: string;
          name: string;
          photo_url?: string | null;
          profile_url?: string | null;
          role_badge?: string;
          sort_order?: number;
          university?: string;
        };
        Update: {
          created_at?: string;
          department?: string;
          id?: string;
          name?: string;
          photo_url?: string | null;
          profile_url?: string | null;
          role_badge?: string;
          sort_order?: number;
          university?: string;
        };
        Relationships: [];
      };
      course_instructors: {
        Row: {
          course_id: string;
          instructor_id: string;
          sort_order: number;
        };
        Insert: {
          course_id: string;
          instructor_id: string;
          sort_order?: number;
        };
        Update: {
          course_id?: string;
          instructor_id?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      photocards: {
        Row: {
          created_at: string;
          id: string;
          image_url: string | null;
          is_active: boolean;
          link_url: string | null;
          sort_order: number;
          subtitle: string | null;
          tag: string;
          title: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          link_url?: string | null;
          sort_order?: number;
          subtitle?: string | null;
          tag?: string;
          title: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          link_url?: string | null;
          sort_order?: number;
          subtitle?: string | null;
          tag?: string;
          title?: string;
        };
        Relationships: [];
      };
      study_logs: {
        Row: {
          chapter_id: string | null;
          course_id: string;
          created_at: string;
          id: string;
          study_date: string;
          subject_id: string | null;
          summary_paragraph: string;
          topic_name: string;
          user_id: string;
        };
        Insert: {
          chapter_id?: string | null;
          course_id: string;
          created_at?: string;
          id?: string;
          study_date?: string;
          subject_id?: string | null;
          summary_paragraph: string;
          topic_name?: string;
          user_id: string;
        };
        Update: {
          chapter_id?: string | null;
          course_id?: string;
          created_at?: string;
          id?: string;
          study_date?: string;
          subject_id?: string | null;
          summary_paragraph?: string;
          topic_name?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      notices: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          is_active: boolean;
          is_banner: boolean;
          title: string;
        };
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          is_banner?: boolean;
          title: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          is_banner?: boolean;
          title?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          amount_bdt: number;
          course_id: string;
          created_at: string;
          gateway_trx_id: string | null;
          id: string;
          method: string;
          paid_at: string | null;
          status: string;
          user_id: string;
        };
        Insert: {
          amount_bdt?: number;
          course_id: string;
          created_at?: string;
          gateway_trx_id?: string | null;
          id?: string;
          method?: string;
          paid_at?: string | null;
          status?: string;
          user_id: string;
        };
        Update: {
          amount_bdt?: number;
          course_id?: string;
          created_at?: string;
          gateway_trx_id?: string | null;
          id?: string;
          method?: string;
          paid_at?: string | null;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      questions: {
        Row: {
          correct_option: string;
          exam_id: string;
          explanation: string | null;
          id: string;
          image_url: string | null;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          question_text: string;
          sort_order: number;
          tag: string | null;
        };
        Insert: {
          correct_option: string;
          exam_id: string;
          explanation?: string | null;
          id?: string;
          image_url?: string | null;
          option_a: string;
          option_b: string;
          option_c: string;
          option_d: string;
          question_text: string;
          sort_order?: number;
          tag?: string | null;
        };
        Update: {
          correct_option?: string;
          exam_id?: string;
          explanation?: string | null;
          id?: string;
          image_url?: string | null;
          option_a?: string;
          option_b?: string;
          option_c?: string;
          option_d?: string;
          question_text?: string;
          sort_order?: number;
          tag?: string | null;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          enforce_single_device: boolean;
          facebook_url: string;
          id: number;
          logo_url: string | null;
          site_name: string;
          tagline: string;
          telegram_url: string;
          updated_at: string;
          whatsapp_backup: string;
          whatsapp_primary: string;
          youtube_url: string;
        };
        Insert: {
          enforce_single_device?: boolean;
          facebook_url?: string;
          id?: number;
          logo_url?: string | null;
          site_name?: string;
          tagline?: string;
          telegram_url?: string;
          updated_at?: string;
          whatsapp_backup?: string;
          whatsapp_primary?: string;
          youtube_url?: string;
        };
        Update: {
          enforce_single_device?: boolean;
          facebook_url?: string;
          id?: number;
          logo_url?: string | null;
          site_name?: string;
          tagline?: string;
          telegram_url?: string;
          updated_at?: string;
          whatsapp_backup?: string;
          whatsapp_primary?: string;
          youtube_url?: string;
        };
        Relationships: [];
      };
      subjects: {
        Row: {
          course_id: string;
          id: string;
          name: string;
          sort_order: number;
        };
        Insert: {
          course_id: string;
          id?: string;
          name: string;
          sort_order?: number;
        };
        Update: {
          course_id?: string;
          id?: string;
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      universities: {
        Row: {
          id: number;
          name: string;
          short_code: string;
          sort_order: number;
        };
        Insert: {
          id?: never;
          name: string;
          short_code: string;
          sort_order?: number;
        };
        Update: {
          id?: never;
          name?: string;
          short_code?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      registration_requests: {
        Row: {
          admin_note: string | null;
          course_id: string;
          created_at: string;
          id: string;
          request_code: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
          user_id: string;
        };
        Insert: {
          admin_note?: string | null;
          course_id: string;
          created_at?: string;
          id?: string;
          request_code: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          user_id: string;
        };
        Update: {
          admin_note?: string | null;
          course_id?: string;
          created_at?: string;
          id?: string;
          request_code?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      users: {
        Row: {
          active_session_id: string | null;
          college_name: string | null;
          created_at: string;
          encrypted_password: string | null;
          hsc_year: string | null;
          id: string;
          is_approved: boolean;
          is_blocked: boolean;
          name: string;
          password_hash: string;
          phone: string;
          role: string;
        };
        Insert: {
          active_session_id?: string | null;
          college_name?: string | null;
          created_at?: string;
          encrypted_password?: string | null;
          hsc_year?: string | null;
          id?: string;
          is_approved?: boolean;
          is_blocked?: boolean;
          name: string;
          password_hash: string;
          phone: string;
          role?: string;
        };
        Update: {
          active_session_id?: string | null;
          college_name?: string | null;
          created_at?: string;
          encrypted_password?: string | null;
          hsc_year?: string | null;
          id?: string;
          is_approved?: boolean;
          is_blocked?: boolean;
          name?: string;
          password_hash?: string;
          phone?: string;
          role?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
