export type DeliveryType = "delivery" | "pickup";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type Category = {
  id: string;
  name: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
};

export type MenuItem = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  created_at: string;
};

export type PaymentMethod = {
  id: string;
  provider_name: string;
  account_name: string;
  account_number: string;
  instructions: string;
  is_active: boolean;
};

export type OrderItemPayload = {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
};

export type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_type: DeliveryType;
  delivery_address: string | null;
  items_json: OrderItemPayload[];
  total_amount: number;
  payment_method_id: string | null;
  payment_reference: string | null;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
};

export type NewOrderInput = {
  customer_name: string;
  customer_phone: string;
  delivery_type: DeliveryType;
  delivery_address: string | null;
  items_json: OrderItemPayload[];
  total_amount: number;
  payment_method_id: string | null;
  payment_reference: string | null;
  notes: string | null;
};

export type CafeSettings = {
  id: string;
  cafe_name: string;
  location_text: string;
  whatsapp_number: string;
  opening_hours: string;
  delivery_fee: number;
  is_open: boolean;
};

export type StorefrontData = {
  settings: CafeSettings;
  categories: Category[];
  menuItems: MenuItem[];
  paymentMethods: PaymentMethod[];
  source: "supabase" | "seed";
};

export type CartItem = {
  item: MenuItem;
  quantity: number;
};

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: Category;
        Insert: {
          id?: string;
          name: string;
          icon_name?: string;
          sort_order?: number;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          name?: string;
          icon_name?: string;
          sort_order?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      menu_items: {
        Row: MenuItem;
        Insert: {
          id?: string;
          category_id: string;
          name: string;
          description?: string;
          price: number;
          image_url?: string;
          is_available?: boolean;
          is_featured?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          name?: string;
          description?: string;
          price?: number;
          image_url?: string;
          is_available?: boolean;
          is_featured?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      payment_methods: {
        Row: PaymentMethod;
        Insert: {
          id?: string;
          provider_name: string;
          account_name: string;
          account_number?: string;
          instructions?: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          provider_name?: string;
          account_name?: string;
          account_number?: string;
          instructions?: string;
          is_active?: boolean;
        };
        Relationships: [];
      };
      orders: {
        Row: Order;
        Insert: {
          id?: string;
          customer_name: string;
          customer_phone: string;
          delivery_type: DeliveryType;
          delivery_address?: string | null;
          items_json: OrderItemPayload[];
          total_amount: number;
          payment_method_id?: string | null;
          payment_reference?: string | null;
          status?: OrderStatus;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_name?: string;
          customer_phone?: string;
          delivery_type?: DeliveryType;
          delivery_address?: string | null;
          items_json?: OrderItemPayload[];
          total_amount?: number;
          payment_method_id?: string | null;
          payment_reference?: string | null;
          status?: OrderStatus;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_payment_method_id_fkey";
            columns: ["payment_method_id"];
            isOneToOne: false;
            referencedRelation: "payment_methods";
            referencedColumns: ["id"];
          },
        ];
      };
      cafe_settings: {
        Row: CafeSettings;
        Insert: {
          id?: string;
          cafe_name?: string;
          location_text?: string;
          whatsapp_number?: string;
          opening_hours?: string;
          delivery_fee?: number;
          is_open?: boolean;
        };
        Update: {
          id?: string;
          cafe_name?: string;
          location_text?: string;
          whatsapp_number?: string;
          opening_hours?: string;
          delivery_fee?: number;
          is_open?: boolean;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
