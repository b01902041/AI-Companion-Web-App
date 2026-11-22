// Keep this contract aligned with supabase/migrations/.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];
type BuddyRow = {
  id: string;
  user_id: string;
  name: string;
  personality: string;
  photo_path: string;
  art_path: string | null;
  art_status: string;
  art_job: string | null;
  art_started_at: string | null;
  state: Json;
  created_at: string;
};
type MessageRow = {
  id: string;
  user_id: string;
  buddy_id: string;
  role: string;
  content: string;
  photo_path: string | null;
  reply_to: string | null;
  created_at: string;
};
type MemoryRow = {
  id: string;
  user_id: string;
  buddy_id: string;
  content: string;
  created_at: string;
};
type SettingsRow = {
  user_id: string;
  active_id: string | null;
  background: string;
};
type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};
export type Database = {
  public: {
    Tables: {
      companion_buddies: Table<BuddyRow, "name" | "personality" | "photo_path">;
      companion_messages: Table<MessageRow, "buddy_id" | "role">;
      companion_memories: Table<MemoryRow, "buddy_id" | "content">;
      companion_settings: Table<SettingsRow, "user_id">;
    };
    Views: Record<string, never>;
    Functions: {
      claim_character_art: { Args: { buddy_id: string; job_id: string }; Returns: string };
      reserve_companion_chat: { Args: Record<string, never>; Returns: boolean };
      complete_companion_reply: {
        Args: { message_id: string; reply_text: string };
        Returns: MessageRow;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
