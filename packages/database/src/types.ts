// Hand-authored to match supabase/migrations/0001_init.sql.
// Regenerate with `supabase gen types typescript --linked` once the
// project is reachable, and replace this file with the generated output.

export type StoreMemberRole = "owner" | "admin" | "staff";
export type ProductStatus = "active" | "draft" | "archived";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "paid"
  | "in_transit"
  | "arrived"
  | "ready"
  | "delivered"
  | "cancelled"
  | "refunded";
export type OrderPaymentStatus = "unpaid" | "partial" | "paid" | "refunded";
export type PoStatus = "draft" | "ordered" | "received";
export type ShipmentStatus = "preparing" | "shipped" | "in_transit" | "out_for_delivery" | "delivered";
export type PaymentMethod = "mobile_money" | "card" | "bank_transfer" | "cash";
export type PaymentTxnStatus = "pending" | "success" | "failed";
export type CommissionStatus = "pending" | "settled";

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: string;
  };
  public: {
    Tables: {
      stores: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          logo_url: string | null;
          contact_phone: string | null;
          owner_id: string | null;
          commission_rate: number;
          paystack_subaccount_code: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["stores"]["Row"]> & {
          name: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["stores"]["Row"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string;
          phone: string | null;
          is_platform_admin: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
          email: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      store_members: {
        Row: {
          id: string;
          store_id: string;
          user_id: string;
          role: StoreMemberRole;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["store_members"]["Row"]> & {
          store_id: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["store_members"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "store_members_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          description: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["categories"]["Row"]> & {
          store_id: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "categories_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      suppliers: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          contact: string | null;
          email: string | null;
          phone: string | null;
          country: string | null;
          address: string | null;
          lead_time_days: number | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["suppliers"]["Row"]> & {
          store_id: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["suppliers"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "suppliers_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          store_id: string;
          category_id: string | null;
          supplier_id: string | null;
          name: string;
          description: string | null;
          photo_url: string | null;
          price_pesewas: number;
          cost_price_pesewas: number;
          stock_quantity: number;
          low_stock_threshold: number;
          status: ProductStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["products"]["Row"]> & {
          store_id: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_supplier_id_fkey";
            columns: ["supplier_id"];
            isOneToOne: false;
            referencedRelation: "suppliers";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          store_id: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          delivery_address: string | null;
          notes: string | null;
          status: OrderStatus;
          payment_status: OrderPaymentStatus;
          total_pesewas: number;
          shipping_cost_pesewas: number;
          discount_pesewas: number;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["orders"]["Row"]> & {
          store_id: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          store_id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit_price_pesewas: number;
          cost_price_pesewas: number;
        };
        Insert: Partial<Database["public"]["Tables"]["order_items"]["Row"]> & {
          store_id: string;
          order_id: string;
          product_name: string;
          quantity: number;
          unit_price_pesewas: number;
          cost_price_pesewas: number;
        };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "order_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_orders: {
        Row: {
          id: string;
          store_id: string;
          supplier_id: string;
          status: PoStatus;
          expected_at: string | null;
          received_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["purchase_orders"]["Row"]> & {
          store_id: string;
          supplier_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["purchase_orders"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "purchase_orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey";
            columns: ["supplier_id"];
            isOneToOne: false;
            referencedRelation: "suppliers";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_order_items: {
        Row: {
          id: string;
          store_id: string;
          purchase_order_id: string;
          product_id: string;
          quantity: number;
          unit_cost_pesewas: number;
        };
        Insert: Partial<Database["public"]["Tables"]["purchase_order_items"]["Row"]> & {
          store_id: string;
          purchase_order_id: string;
          product_id: string;
          quantity: number;
          unit_cost_pesewas: number;
        };
        Update: Partial<Database["public"]["Tables"]["purchase_order_items"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey";
            columns: ["purchase_order_id"];
            isOneToOne: false;
            referencedRelation: "purchase_orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      shipments: {
        Row: {
          id: string;
          store_id: string;
          order_id: string;
          status: ShipmentStatus;
          carrier: string | null;
          tracking_number: string | null;
          estimated_delivery: string | null;
          delivered_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["shipments"]["Row"]> & {
          store_id: string;
          order_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["shipments"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "shipments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shipments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_movements: {
        Row: {
          id: string;
          store_id: string;
          product_id: string;
          delta: number;
          reason: string;
          reference_id: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["stock_movements"]["Row"]> & {
          store_id: string;
          product_id: string;
          delta: number;
          reason: string;
        };
        Update: Partial<Database["public"]["Tables"]["stock_movements"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "stock_movements_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          id: string;
          store_id: string;
          order_id: string;
          amount_pesewas: number;
          method: PaymentMethod;
          status: PaymentTxnStatus;
          paystack_reference: string | null;
          paid_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["payments"]["Row"]> & {
          store_id: string;
          order_id: string;
          amount_pesewas: number;
          method: PaymentMethod;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      commissions: {
        Row: {
          id: string;
          store_id: string;
          order_id: string;
          profit_pesewas: number;
          commission_rate: number;
          commission_pesewas: number;
          net_to_seller_pesewas: number;
          status: CommissionStatus;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["commissions"]["Row"]> & {
          store_id: string;
          order_id: string;
          profit_pesewas: number;
          commission_rate: number;
          commission_pesewas: number;
          net_to_seller_pesewas: number;
        };
        Update: Partial<Database["public"]["Tables"]["commissions"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "commissions_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "commissions_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      generate_order_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      adjust_stock_manual: {
        Args: { p_product_id: string; p_delta: number; p_reason: string };
        Returns: void;
      };
      receive_purchase_order: {
        Args: { po_id: string };
        Returns: void;
      };
      fulfill_order: {
        Args: { p_order_id: string };
        Returns: void;
      };
      submit_customer_order: {
        Args: {
          p_store_slug: string;
          p_product_id: string;
          p_quantity: number;
          p_customer_name: string;
          p_customer_phone: string;
          p_delivery_address?: string | null;
          p_notes?: string | null;
        };
        Returns: string;
      };
      get_order_tracking: {
        Args: { p_order_number: string };
        Returns: {
          order_number: string;
          status: OrderStatus;
          payment_status: OrderPaymentStatus;
          created_at: string;
          shipment_status: ShipmentStatus | null;
          carrier: string | null;
          tracking_number: string | null;
          estimated_delivery: string | null;
          delivered_at: string | null;
        }[];
      };
      get_order_payment_details: {
        Args: { p_order_number: string };
        Returns: {
          order_id: string;
          store_slug: string;
          subaccount_code: string | null;
          commission_rate: number;
          status: OrderStatus;
          payment_status: OrderPaymentStatus;
          total_pesewas: number;
          shipping_cost_pesewas: number;
          customer_phone: string;
          items: { unit_price_pesewas: number; cost_price_pesewas: number; quantity: number }[] | null;
        }[];
      };
      mark_order_paid: {
        Args: {
          p_order_number: string;
          p_amount_pesewas: number;
          p_method: PaymentMethod;
          p_paystack_reference: string;
          p_paid_at: string;
        };
        Returns: void;
      };
      get_sales_summary: {
        Args: { p_store_id: string; p_from: string; p_to: string };
        Returns: {
          order_count: number;
          total_revenue_pesewas: number;
          total_cost_pesewas: number;
          net_profit_pesewas: number;
          commission_pesewas: number;
        }[];
      };
      get_daily_revenue: {
        Args: { p_store_id: string; p_from: string; p_to: string };
        Returns: { day: string; revenue_pesewas: number }[];
      };
      get_top_products: {
        Args: { p_store_id: string; p_from: string; p_to: string; p_limit?: number };
        Returns: { product_name: string; total_quantity: number; total_revenue_pesewas: number }[];
      };
      get_sales_by_category: {
        Args: { p_store_id: string; p_from: string; p_to: string };
        Returns: { category_name: string; total_revenue_pesewas: number }[];
      };
      is_platform_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_store_member: {
        Args: { target_store_id: string };
        Returns: boolean;
      };
      is_store_staff: {
        Args: { target_store_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      store_member_role: StoreMemberRole;
      product_status: ProductStatus;
      order_status: OrderStatus;
      order_payment_status: OrderPaymentStatus;
      po_status: PoStatus;
      shipment_status: ShipmentStatus;
      payment_method: PaymentMethod;
      payment_txn_status: PaymentTxnStatus;
      commission_status: CommissionStatus;
    };
  };
}
