/** Hand-maintained until Supabase CLI type generation is configured. */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];
type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};
type Timestamp = string;

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          display_name: string | null;
          timezone: string;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        { id: string; display_name?: string | null; timezone?: string },
        { display_name?: string | null; timezone?: string }
      >;
      roles: Table<
        { id: string; name: "user" | "admin"; description: string },
        { name: "user" | "admin"; description: string },
        never
      >;
      profile_roles: Table<
        {
          profile_id: string;
          role_id: string;
          granted_at: Timestamp;
          granted_by: string | null;
        },
        { profile_id: string; role_id: string; granted_by?: string | null },
        never
      >;
      risk_settings: Table<
        {
          user_id: string;
          account_currency: string;
          risk_per_trade: number;
          max_open_risk: number;
          updated_at: Timestamp;
        },
        {
          user_id: string;
          account_currency?: string;
          risk_per_trade?: number;
          max_open_risk?: number;
        },
        {
          account_currency?: string;
          risk_per_trade?: number;
          max_open_risk?: number;
        }
      >;
      audit_logs: Table<
        {
          id: string;
          actor_id: string | null;
          action: string;
          object_type: string;
          object_id: string | null;
          request_id: string | null;
          metadata: Json;
          created_at: Timestamp;
        },
        {
          actor_id?: string | null;
          action: string;
          object_type: string;
          object_id?: string | null;
          request_id?: string | null;
          metadata?: Json;
        },
        never
      >;
      currency_pairs: Table<
        {
          id: string;
          symbol: string;
          base_currency: string;
          quote_currency: string;
          price_precision: number;
          pip_precision: number;
          enabled: boolean;
          created_at: Timestamp;
        },
        {
          symbol: string;
          base_currency: string;
          quote_currency: string;
          price_precision: number;
          pip_precision: number;
          enabled?: boolean;
        },
        Partial<{
          symbol: string;
          base_currency: string;
          quote_currency: string;
          price_precision: number;
          pip_precision: number;
          enabled: boolean;
        }>
      >;
      market_candles: Table<{
        id: string;
        pair_id: string;
        timeframe: string;
        open_time: Timestamp;
        close_time: Timestamp;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number | null;
        provider: string;
        received_at: Timestamp;
      }>;
      market_snapshots: Table<{
        id: string;
        pair_id: string;
        bid: number | null;
        ask: number | null;
        mid: number;
        provider: string;
        source_time: Timestamp;
        received_at: Timestamp;
      }>;
      strategies: Table<{
        id: string;
        strategy_key: string;
        version: string;
        name: string;
        description: string;
        config_schema: Json;
        enabled: boolean;
        created_at: Timestamp;
      }>;
      indicators: Table<{
        id: string;
        pair_id: string;
        timeframe: string;
        candle_time: Timestamp;
        name: string;
        version: string;
        value: number;
        params: Json;
        computed_at: Timestamp;
      }>;
      signals: Table<{
        id: string;
        strategy_id: string;
        pair_id: string;
        timeframe: string;
        direction: string;
        status: string;
        confidence: number | null;
        confidence_method: string;
        entry_low: number | null;
        entry_high: number | null;
        stop_loss: number | null;
        take_profit: number | null;
        rationale: string;
        invalidation: string | null;
        data_time: Timestamp;
        created_at: Timestamp;
        expires_at: Timestamp | null;
      }>;
      signal_updates: Table<{
        id: string;
        signal_id: string;
        status: string;
        explanation: string;
        created_at: Timestamp;
      }>;
      backtests: Table<
        {
          id: string;
          user_id: string;
          strategy_id: string;
          pair_id: string;
          timeframe: string;
          status: string;
          config: Json;
          range_start: Timestamp;
          range_end: Timestamp;
          costs: Json;
          metrics: Json;
          error_code: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          user_id: string;
          strategy_id: string;
          pair_id: string;
          timeframe: string;
          status?: string;
          config?: Json;
          range_start: Timestamp;
          range_end: Timestamp;
          costs?: Json;
          metrics?: Json;
        },
        Partial<{
          status: string;
          config: Json;
          costs: Json;
          metrics: Json;
          error_code: string | null;
        }>
      >;
      backtest_trades: Table<{
        id: string;
        backtest_id: string;
        direction: string;
        entry_time: Timestamp;
        exit_time: Timestamp | null;
        entry_price: number;
        exit_price: number | null;
        quantity: number;
        costs: number;
        pnl: number | null;
        created_at: Timestamp;
      }>;
      trading_journal: Table<
        {
          id: string;
          user_id: string;
          pair_id: string | null;
          direction: string | null;
          entry_time: Timestamp | null;
          exit_time: Timestamp | null;
          entry_price: number | null;
          exit_price: number | null;
          quantity: number | null;
          pnl: number | null;
          notes: string;
          tags: string[];
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          user_id: string;
          pair_id?: string | null;
          direction?: string | null;
          entry_time?: Timestamp | null;
          exit_time?: Timestamp | null;
          entry_price?: number | null;
          exit_price?: number | null;
          quantity?: number | null;
          pnl?: number | null;
          notes?: string;
          tags?: string[];
        },
        Partial<{
          pair_id: string | null;
          direction: string | null;
          entry_time: Timestamp | null;
          exit_time: Timestamp | null;
          entry_price: number | null;
          exit_price: number | null;
          quantity: number | null;
          pnl: number | null;
          notes: string;
          tags: string[];
        }>
      >;
      watchlists: Table<
        {
          id: string;
          user_id: string;
          name: string;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        { user_id: string; name: string },
        { name?: string }
      >;
      watchlist_items: Table<
        {
          watchlist_id: string;
          pair_id: string;
          position: number;
          created_at: Timestamp;
        },
        { watchlist_id: string; pair_id: string; position?: number },
        never
      >;
      notifications: Table<
        {
          id: string;
          user_id: string;
          event_type: string;
          title: string;
          body: string;
          read_at: Timestamp | null;
          dedupe_key: string | null;
          created_at: Timestamp;
        },
        {
          user_id: string;
          event_type: string;
          title: string;
          body?: string;
          dedupe_key?: string | null;
        },
        { read_at: Timestamp | null }
      >;
      economic_events: Table<{
        id: string;
        provider: string;
        external_id: string;
        currency: string;
        event_name: string;
        impact: string;
        event_time: Timestamp;
        actual: string | null;
        forecast: string | null;
        previous: string | null;
        source_url: string | null;
        received_at: Timestamp;
      }>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type RiskSettings = Database["public"]["Tables"]["risk_settings"]["Row"];
