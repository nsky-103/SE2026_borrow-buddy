// Hand-written types matching supabase/migrations.
// Once the Supabase project exists, you can replace this file with generated types:
//   npx supabase gen types typescript --project-id <project-id> > src/types/database.ts

export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "returned";

type Profile = {
  id: string;
  display_name: string;
  area: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

type Category = {
  id: number;
  name: string;
};

type Item = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  category_id: number;
  area: string | null;
  photo_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
};

type BorrowRequest = {
  id: string;
  item_id: string;
  borrower_id: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  status: RequestStatus;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Pick<Profile, "id"> & Partial<Omit<Profile, "id">>;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
        Relationships: [];
      };
      categories: {
        Row: Category;
        Insert: Pick<Category, "name">;
        Update: Partial<Pick<Category, "name">>;
        Relationships: [];
      };
      items: {
        Row: Item;
        Insert: Pick<Item, "owner_id" | "title" | "description" | "category_id"> &
          Partial<Pick<Item, "area" | "photo_url" | "is_available">>;
        Update: Partial<
          Pick<Item, "title" | "description" | "category_id" | "area" | "photo_url" | "is_available">
        >;
        Relationships: [
          {
            foreignKeyName: "items_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      borrow_requests: {
        Row: BorrowRequest;
        Insert: Pick<BorrowRequest, "item_id" | "borrower_id" | "start_date" | "end_date"> &
          Partial<Pick<BorrowRequest, "status">>;
        Update: Partial<Pick<BorrowRequest, "start_date" | "end_date" | "status">>;
        Relationships: [
          {
            foreignKeyName: "borrow_requests_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "borrow_requests_borrower_id_fkey";
            columns: ["borrower_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type { Profile, Category, Item, BorrowRequest };
