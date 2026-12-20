/** Bentuk baris tabel di database (lihat supabase/migrations). */

export type MessageRow = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};

export type NoteRow = {
  id: string;
  content: string;
  created_at: string;
};

export type ReminderRow = {
  id: string;
  title: string;
  remind_at: string | null;
  done: boolean;
  created_at: string;
};
