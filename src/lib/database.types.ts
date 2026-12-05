export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; email: string; full_name: string | null; role: 'viewer' | 'client' | 'editor' | 'admin'; created_at: string | null };
        Insert: { id: string; email: string; full_name?: string | null; role?: 'viewer' | 'client' | 'editor' | 'admin'; created_at?: string | null };
        Update: { id?: string; email?: string; full_name?: string | null; role?: 'viewer' | 'client' | 'editor' | 'admin'; created_at?: string | null };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: number; studio_name: string | null; tagline: string | null; description: string | null;
          email: string | null; whatsapp_number: string | null; phone: string | null; address: string | null;
          social_linkedin: string | null; social_instagram: string | null; social_github: string | null;
          social_x: string | null; logo_path: string | null; announcement_text: string | null;
          announcement_enabled: boolean | null; footer_text: string | null; seo_title: string | null;
          seo_description: string | null; og_image_path: string | null; insights_enabled: boolean | null;
          testimonials_enabled: boolean | null; theme_accent: string | null; updated_at: string | null;
          updated_by: string | null;
        };
        Insert: {
          id: number; studio_name?: string | null; tagline?: string | null; description?: string | null;
          email?: string | null; whatsapp_number?: string | null; phone?: string | null; address?: string | null;
          social_linkedin?: string | null; social_instagram?: string | null; social_github?: string | null;
          social_x?: string | null; logo_path?: string | null; announcement_text?: string | null;
          announcement_enabled?: boolean | null; footer_text?: string | null; seo_title?: string | null;
          seo_description?: string | null; og_image_path?: string | null; insights_enabled?: boolean | null;
          testimonials_enabled?: boolean | null; theme_accent?: string | null; updated_at?: string | null;
          updated_by?: string | null;
        };
        Update: {
          id?: number; studio_name?: string | null; tagline?: string | null; description?: string | null;
          email?: string | null; whatsapp_number?: string | null; phone?: string | null; address?: string | null;
          social_linkedin?: string | null; social_instagram?: string | null; social_github?: string | null;
          social_x?: string | null; logo_path?: string | null; announcement_text?: string | null;
          announcement_enabled?: boolean | null; footer_text?: string | null; seo_title?: string | null;
          seo_description?: string | null; og_image_path?: string | null; insights_enabled?: boolean | null;
          testimonials_enabled?: boolean | null; theme_accent?: string | null; updated_at?: string | null;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      project_categories: {
        Row: { id: string; name: string; slug: string; description: string | null; display_order: number | null; created_at: string | null };
        Insert: { id?: string; name: string; slug: string; description?: string | null; display_order?: number | null; created_at?: string | null };
        Update: { id?: string; name?: string; slug?: string; description?: string | null; display_order?: number | null; created_at?: string | null };
        Relationships: [];
      };
      service_categories: {
        Row: { id: string; name: string; slug: string; description: string | null; is_active: boolean; display_order: number; created_at: string; updated_at: string };
        Insert: { id?: string; name: string; slug: string; description?: string | null; is_active?: boolean; display_order?: number; created_at?: string; updated_at?: string };
        Update: { id?: string; name?: string; slug?: string; description?: string | null; is_active?: boolean; display_order?: number; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      technologies: {
        Row: { id: string; name: string; slug: string; display_order: number | null; created_at: string | null };
        Insert: { id?: string; name: string; slug: string; display_order?: number | null; created_at?: string | null };
        Update: { id?: string; name?: string; slug?: string; display_order?: number | null; created_at?: string | null };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string; title: string; slug: string; short_description: string | null; full_description: string | null;
          cover_image: string | null; thumbnail: string | null; video_url: string | null; category_id: string | null;
          client_name: string | null; completed_on: string | null; live_url: string | null; github_url: string | null;
          objectives: string | null; challenges: string | null; solutions: string | null; key_features: Json;
          design_approach: string | null; results: string | null; featured: boolean; status: 'draft' | 'published';
          seo_title: string | null; seo_description: string | null; display_order: number | null;
          created_at: string | null; updated_at: string | null; published_at: string | null;
        };
        Insert: {
          id?: string; title: string; slug: string; short_description?: string | null; full_description?: string | null;
          cover_image?: string | null; thumbnail?: string | null; video_url?: string | null; category_id?: string | null;
          client_name?: string | null; completed_on?: string | null; live_url?: string | null; github_url?: string | null;
          objectives?: string | null; challenges?: string | null; solutions?: string | null; key_features?: Json;
          design_approach?: string | null; results?: string | null; featured?: boolean; status?: 'draft' | 'published';
          seo_title?: string | null; seo_description?: string | null; display_order?: number | null;
          created_at?: string | null; updated_at?: string | null; published_at?: string | null;
        };
        Update: {
          id?: string; title?: string; slug?: string; short_description?: string | null; full_description?: string | null;
          cover_image?: string | null; thumbnail?: string | null; video_url?: string | null; category_id?: string | null;
          client_name?: string | null; completed_on?: string | null; live_url?: string | null; github_url?: string | null;
          objectives?: string | null; challenges?: string | null; solutions?: string | null; key_features?: Json;
          design_approach?: string | null; results?: string | null; featured?: boolean; status?: 'draft' | 'published';
          seo_title?: string | null; seo_description?: string | null; display_order?: number | null;
          created_at?: string | null; updated_at?: string | null; published_at?: string | null;
        };
        Relationships: [{ foreignKeyName: 'projects_category_id_fkey'; columns: ['category_id']; referencedRelation: 'project_categories'; referencedColumns: ['id'] }];
      };
      project_media: {
        Row: { id: string; project_id: string; media_type: 'image' | 'video'; url: string; alt_text: string | null; caption: string | null; display_order: number | null; created_at: string | null };
        Insert: { id?: string; project_id: string; media_type: 'image' | 'video'; url: string; alt_text?: string | null; caption?: string | null; display_order?: number | null; created_at?: string | null };
        Update: { id?: string; project_id?: string; media_type?: 'image' | 'video'; url?: string; alt_text?: string | null; caption?: string | null; display_order?: number | null; created_at?: string | null };
        Relationships: [{ foreignKeyName: 'project_media_project_id_fkey'; columns: ['project_id']; referencedRelation: 'projects'; referencedColumns: ['id'] }];
      };
      project_technologies: {
        Row: { project_id: string; technology_id: string };
        Insert: { project_id: string; technology_id: string };
        Update: { project_id?: string; technology_id?: string };
        Relationships: [
          { foreignKeyName: 'project_technologies_project_id_fkey'; columns: ['project_id']; referencedRelation: 'projects'; referencedColumns: ['id'] },
          { foreignKeyName: 'project_technologies_technology_id_fkey'; columns: ['technology_id']; referencedRelation: 'technologies'; referencedColumns: ['id'] },
        ];
      };
      services: {
        Row: {
          id: string; name: string; slug: string; short_description: string | null; description: string | null;
          icon: string | null; category: string; features: Json; technologies: Json; cover_image: string | null;
          status: 'draft' | 'published'; display_order: number | null; created_at: string | null; updated_at: string | null;
        };
        Insert: {
          id?: string; name: string; slug: string; short_description?: string | null; description?: string | null;
          icon?: string | null; category?: string; features?: Json; technologies?: Json; cover_image?: string | null;
          status?: 'draft' | 'published'; display_order?: number | null; created_at?: string | null; updated_at?: string | null;
        };
        Update: {
          id?: string; name?: string; slug?: string; short_description?: string | null; description?: string | null;
          icon?: string | null; category?: string; features?: Json; technologies?: Json; cover_image?: string | null;
          status?: 'draft' | 'published'; display_order?: number | null; created_at?: string | null; updated_at?: string | null;
        };
        Relationships: [];
      };
      team_members: {
        Row: {
          id: string; full_name: string; slug: string | null; role: string; short_introduction: string | null;
          bio: string | null; avatar_path: string | null; original_photo_path: string | null;
          skills: Json; expertise: Json; specializations: Json; technologies: Json;
          contributed_projects: Json; professional_experience: Json; education: Json; social_links: Json;
          linkedin_url: string | null; github_url: string | null; portfolio_url: string | null;
          model_url: string | null; model_path: string | null; original_model_path: string | null; model_settings: Json;
          display_order: number | null; visibility: 'hidden' | 'published'; consent_confirmed: boolean;
          consent_confirmed_by: string | null; consent_confirmed_at: string | null;
          created_at: string | null; updated_at: string | null;
        };
        Insert: {
          id?: string; full_name: string; slug?: string | null; role: string; short_introduction?: string | null;
          bio?: string | null; avatar_path?: string | null; original_photo_path?: string | null;
          skills?: Json; expertise?: Json; specializations?: Json; technologies?: Json;
          contributed_projects?: Json; professional_experience?: Json; education?: Json; social_links?: Json;
          linkedin_url?: string | null; github_url?: string | null; portfolio_url?: string | null;
          model_url?: string | null; model_path?: string | null; original_model_path?: string | null;
          display_order?: number | null; visibility?: 'hidden' | 'published'; consent_confirmed?: boolean;
          consent_confirmed_by?: string | null; consent_confirmed_at?: string | null;
          created_at?: string | null; updated_at?: string | null;
        };
        Update: {
          id?: string; full_name?: string; slug?: string | null; role?: string; short_introduction?: string | null;
          bio?: string | null; avatar_path?: string | null; original_photo_path?: string | null;
          skills?: Json; expertise?: Json; specializations?: Json; technologies?: Json;
          contributed_projects?: Json; professional_experience?: Json; education?: Json; social_links?: Json;
          linkedin_url?: string | null; github_url?: string | null; portfolio_url?: string | null;
          model_url?: string | null; model_path?: string | null; original_model_path?: string | null;
          display_order?: number | null; visibility?: 'hidden' | 'published'; consent_confirmed?: boolean;
          consent_confirmed_by?: string | null; consent_confirmed_at?: string | null;
          created_at?: string | null; updated_at?: string | null;
        };
        Relationships: [];
      };
      testimonials: {
        Row: { id: string; client_name: string; client_role: string | null; company: string | null; quote: string; rating: number | null; approved: boolean; approved_by: string | null; approved_at: string | null; published: boolean; display_order: number | null; created_at: string | null; updated_at: string | null };
        Insert: { id?: string; client_name: string; client_role?: string | null; company?: string | null; quote: string; rating?: number | null; approved?: boolean; approved_by?: string | null; approved_at?: string | null; published?: boolean; display_order?: number | null; created_at?: string | null; updated_at?: string | null };
        Update: { id?: string; client_name?: string; client_role?: string | null; company?: string | null; quote?: string; rating?: number | null; approved?: boolean; approved_by?: string | null; approved_at?: string | null; published?: boolean; display_order?: number | null; created_at?: string | null; updated_at?: string | null };
        Relationships: [];
      };
      blog_categories: {
        Row: { id: string; name: string; slug: string; description: string | null; display_order: number; created_at: string | null };
        Insert: { id?: string; name: string; slug: string; description?: string | null; display_order?: number; created_at?: string | null };
        Update: { id?: string; name?: string; slug?: string; description?: string | null; display_order?: number; created_at?: string | null };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          id: string; title: string; slug: string; excerpt: string | null; content: string | null; cover_image: string | null;
          category_id: string | null; tags: Json; status: 'draft' | 'published'; seo_title: string | null;
          seo_description: string | null; reading_minutes: number | null; published_at: string | null;
          display_order: number | null; created_at: string | null; updated_at: string | null;
        };
        Insert: {
          id?: string; title: string; slug: string; excerpt?: string | null; content?: string | null; cover_image?: string | null;
          category_id?: string | null; tags?: Json; status?: 'draft' | 'published'; seo_title?: string | null;
          seo_description?: string | null; reading_minutes?: number | null; published_at?: string | null;
          display_order?: number | null; created_at?: string | null; updated_at?: string | null;
        };
        Update: {
          id?: string; title?: string; slug?: string; excerpt?: string | null; content?: string | null; cover_image?: string | null;
          category_id?: string | null; tags?: Json; status?: 'draft' | 'published'; seo_title?: string | null;
          seo_description?: string | null; reading_minutes?: number | null; published_at?: string | null;
          display_order?: number | null; created_at?: string | null; updated_at?: string | null;
        };
        Relationships: [{ foreignKeyName: 'blog_posts_category_id_fkey'; columns: ['category_id']; referencedRelation: 'blog_categories'; referencedColumns: ['id'] }];
      };
      inquiries: {
        Row: {
          id: string; full_name: string; email: string; phone: string | null; company: string | null; service: string | null;
          custom_requirement: string | null; project_description: string; budget: string | null; timeline: string | null; reference_url: string | null;
          additional_message: string | null; privacy_consent_accepted: boolean; privacy_consent_accepted_at: string | null;
          status: 'new' | 'contacted' | 'in_progress' | 'completed' | 'archived';
          priority: 'low' | 'normal' | 'high' | 'urgent'; service_category_id: string | null; upload_token: string;
          source: 'contact' | 'consultation'; created_at: string | null; updated_at: string | null;
        };
        Insert: {
          id?: string; full_name: string; email: string; phone?: string | null; company?: string | null; service?: string | null;
          custom_requirement?: string | null; project_description: string; budget?: string | null; timeline?: string | null; reference_url?: string | null;
          additional_message?: string | null; privacy_consent_accepted?: boolean; privacy_consent_accepted_at?: string | null;
          status?: 'new' | 'contacted' | 'in_progress' | 'completed' | 'archived';
          priority?: 'low' | 'normal' | 'high' | 'urgent'; service_category_id?: string | null; upload_token?: string;
          source?: 'contact' | 'consultation'; created_at?: string | null; updated_at?: string | null;
        };
        Update: {
          id?: string; full_name?: string; email?: string; phone?: string | null; company?: string | null; service?: string | null;
          custom_requirement?: string | null; project_description?: string; budget?: string | null; timeline?: string | null; reference_url?: string | null;
          additional_message?: string | null; privacy_consent_accepted?: boolean; privacy_consent_accepted_at?: string | null;
          status?: 'new' | 'contacted' | 'in_progress' | 'completed' | 'archived';
          priority?: 'low' | 'normal' | 'high' | 'urgent'; service_category_id?: string | null; upload_token?: string;
          source?: 'contact' | 'consultation'; created_at?: string | null; updated_at?: string | null;
        };
        Relationships: [];
      };
      inquiry_notes: {
        Row: { id: string; inquiry_id: string; note: string; created_by: string | null; created_at: string | null };
        Insert: { id?: string; inquiry_id: string; note: string; created_by?: string | null; created_at?: string | null };
        Update: { id?: string; inquiry_id?: string; note?: string; created_by?: string | null; created_at?: string | null };
        Relationships: [{ foreignKeyName: 'inquiry_notes_inquiry_id_fkey'; columns: ['inquiry_id']; referencedRelation: 'inquiries'; referencedColumns: ['id'] }];
      };
      media_assets: {
        Row: { id: string; name: string; path: string; bucket: string; file_type: string | null; size_bytes: number | null; mime_type: string | null; uploaded_by: string | null; created_at: string | null };
        Insert: { id?: string; name: string; path: string; bucket: string; file_type?: string | null; size_bytes?: number | null; mime_type?: string | null; uploaded_by?: string | null; created_at?: string | null };
        Update: { id?: string; name?: string; path?: string; bucket?: string; file_type?: string | null; size_bytes?: number | null; mime_type?: string | null; uploaded_by?: string | null; created_at?: string | null };
        Relationships: [];
      };
      client_conversations: {
        Row: { id: string; client_user_id: string; subject: string; status: 'open' | 'waiting_on_client' | 'waiting_on_studio' | 'closed'; created_by: string | null; updated_by: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; client_user_id: string; subject: string; status?: 'open' | 'waiting_on_client' | 'waiting_on_studio' | 'closed'; created_by?: string | null; updated_by?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; client_user_id?: string; subject?: string; status?: 'open' | 'waiting_on_client' | 'waiting_on_studio' | 'closed'; created_by?: string | null; updated_by?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      conversation_participants: {
        Row: { conversation_id: string; user_id: string; participant_role: 'client' | 'studio'; created_at: string };
        Insert: { conversation_id: string; user_id: string; participant_role: 'client' | 'studio'; created_at?: string };
        Update: { conversation_id?: string; user_id?: string; participant_role?: 'client' | 'studio'; created_at?: string };
        Relationships: [];
      };
      conversation_messages: {
        Row: { id: string; conversation_id: string; sender_id: string; body: string; is_internal: boolean; created_at: string; read_at: string | null };
        Insert: { id?: string; conversation_id: string; sender_id: string; body: string; is_internal?: boolean; created_at?: string; read_at?: string | null };
        Update: { id?: string; conversation_id?: string; sender_id?: string; body?: string; is_internal?: boolean; created_at?: string; read_at?: string | null };
        Relationships: [];
      };
      message_attachments: {
        Row: { id: string; message_id: string; conversation_id: string; bucket: 'client-files'; path: string; file_name: string; mime_type: string; size_bytes: number; uploaded_by: string | null; created_at: string };
        Insert: { id?: string; message_id: string; conversation_id: string; bucket?: 'client-files'; path: string; file_name: string; mime_type: string; size_bytes: number; uploaded_by?: string | null; created_at?: string };
        Update: { id?: string; message_id?: string; conversation_id?: string; bucket?: 'client-files'; path?: string; file_name?: string; mime_type?: string; size_bytes?: number; uploaded_by?: string | null; created_at?: string };
        Relationships: [];
      };
      inquiry_attachments: {
        Row: { id: string; inquiry_id: string; bucket: 'client-files'; path: string; file_name: string; mime_type: string; size_bytes: number; uploaded_by: string | null; created_at: string };
        Insert: { id?: string; inquiry_id: string; bucket?: 'client-files'; path: string; file_name: string; mime_type: string; size_bytes: number; uploaded_by?: string | null; created_at?: string };
        Update: { id?: string; inquiry_id?: string; bucket?: 'client-files'; path?: string; file_name?: string; mime_type?: string; size_bytes?: number; uploaded_by?: string | null; created_at?: string };
        Relationships: [];
      };
      data_requests: {
        Row: { id: string; email: string; request_type: 'access' | 'correction' | 'deletion' | 'portability' | 'objection'; details: string; status: 'new' | 'in_review' | 'completed' | 'rejected'; reference_code: string | null; lookup_token_hash: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; email: string; request_type: 'access' | 'correction' | 'deletion' | 'portability' | 'objection'; details: string; status?: 'new' | 'in_review' | 'completed' | 'rejected'; reference_code?: string | null; lookup_token_hash?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; email?: string; request_type?: 'access' | 'correction' | 'deletion' | 'portability' | 'objection'; details?: string; status?: 'new' | 'in_review' | 'completed' | 'rejected'; reference_code?: string | null; lookup_token_hash?: string | null; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      activity_logs: {
        Row: { id: string; actor_id: string | null; action: string; resource: string; resource_id: string | null; details: Json; created_at: string };
        Insert: { id?: string; actor_id?: string | null; action: string; resource: string; resource_id?: string | null; details?: Json; created_at?: string };
        Update: { id?: string; actor_id?: string | null; action?: string; resource?: string; resource_id?: string | null; details?: Json; created_at?: string };
        Relationships: [];
      };
      rate_limit_events: {
        Row: { id: number; rule_key: string; created_at: string };
        Insert: { id?: never; rule_key: string; created_at?: string };
        Update: { id?: never; rule_key?: string; created_at?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_public_site_settings: { Args: Record<string, never>; Returns: Json };
      reserve_rate_limit: { Args: { p_key: string; p_window_seconds?: number; p_max_events?: number }; Returns: boolean };
      is_duplicate_inquiry: { Args: { p_email: string; p_description: string }; Returns: boolean };
      is_admin: { Args: { user_id?: string }; Returns: boolean };
      is_content_editor: { Args: { user_id?: string }; Returns: boolean };
      is_client: { Args: { user_id?: string }; Returns: boolean };
      can_access_conversation: { Args: { target_conversation_id: string }; Returns: boolean };
      is_published_asset: { Args: { p_bucket: string; p_path: string }; Returns: boolean };
      can_read_client_file: { Args: { target_path: string }; Returns: boolean };
      can_upload_client_file: { Args: { target_path: string; target_mime: string; target_size_text: string }; Returns: boolean };
      can_upload_inquiry_attachment: { Args: { target_path: string; target_mime: string; target_size_text: string }; Returns: boolean };
      cleanup_inquiry_storage: { Args: { target_inquiry_id: string }; Returns: number };
      cleanup_expired_inquiry_storage: { Args: { p_older_than?: string }; Returns: number };
      inquiry_attachment_token_valid: { Args: { target_inquiry_id: string; target_token: string }; Returns: boolean };
      is_valid_inquiry_attachment_path: { Args: { target_path: string }; Returns: boolean };
      register_inquiry_attachment: { Args: { target_inquiry_id: string; target_token: string; target_path: string; target_file_name: string; target_mime_type: string; target_size_bytes: number }; Returns: string };
      get_data_request_status: { Args: { target_reference: string; target_token_hash: string }; Returns: Json };
      mark_conversation_waiting_on_studio: { Args: { target_conversation_id: string }; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
