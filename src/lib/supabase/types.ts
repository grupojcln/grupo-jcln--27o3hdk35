// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.4'
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean
          name: string | null
          role: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          is_active?: boolean
          name?: string | null
          role?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          name?: string | null
          role?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          date: string
          description: string
          id: string
          origin: string | null
          parent_id: string | null
          supplier: string | null
          type: string
          unit_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          date: string
          description: string
          id: string
          origin?: string | null
          parent_id?: string | null
          supplier?: string | null
          type: string
          unit_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          description?: string
          id?: string
          origin?: string | null
          parent_id?: string | null
          supplier?: string | null
          type?: string
          unit_id?: string
        }
        Relationships: []
      }
      units: {
        Row: {
          color: string | null
          created_at: string
          id: string
          logo_url: string | null
          logo_versao: string | null
          name: string
          short_name: string
          weight: number | null
        }
        Insert: {
          color?: string | null
          created_at?: string
          id: string
          logo_url?: string | null
          logo_versao?: string | null
          name: string
          short_name: string
          weight?: number | null
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          logo_versao?: string | null
          name?: string
          short_name?: string
          weight?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_user: { Args: { target_user_id: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

// ====== DATABASE EXTENDED CONTEXT (auto-generated) ======
// This section contains actual PostgreSQL column types, constraints, RLS policies,
// functions, triggers, indexes and materialized views not present in the type definitions above.
// IMPORTANT: The TypeScript types above map UUID, TEXT, VARCHAR all to "string".
// Use the COLUMN TYPES section below to know the real PostgreSQL type for each column.
// Always use the correct PostgreSQL type when writing SQL migrations.

// --- COLUMN TYPES (actual PostgreSQL types) ---
// Use this to know the real database type when writing migrations.
// "string" in TypeScript types above may be uuid, text, varchar, timestamptz, etc.
// Table: profiles
//   id: uuid (not null)
//   email: text (not null)
//   name: text (nullable)
//   is_active: boolean (not null, default: false)
//   role: text (not null, default: 'admin'::text)
//   created_at: timestamp with time zone (not null, default: now())
// Table: transactions
//   id: text (not null)
//   unit_id: text (not null)
//   type: text (not null)
//   amount: numeric (not null)
//   date: text (not null)
//   description: text (not null)
//   supplier: text (nullable)
//   origin: text (nullable)
//   parent_id: text (nullable)
//   created_at: timestamp with time zone (not null, default: now())
// Table: units
//   id: text (not null)
//   name: text (not null)
//   short_name: text (not null)
//   color: text (nullable)
//   logo_url: text (nullable)
//   logo_versao: text (nullable)
//   weight: numeric (nullable)
//   created_at: timestamp with time zone (not null, default: now())

// --- CONSTRAINTS ---
// Table: profiles
//   FOREIGN KEY profiles_id_fkey: FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
//   PRIMARY KEY profiles_pkey: PRIMARY KEY (id)
// Table: transactions
//   PRIMARY KEY transactions_pkey: PRIMARY KEY (id)
// Table: units
//   PRIMARY KEY units_pkey: PRIMARY KEY (id)

// --- ROW LEVEL SECURITY POLICIES ---
// Table: profiles
//   Policy "Allow full access to profiles" (ALL, PERMISSIVE) roles={public}
//     USING: true
//     WITH CHECK: true
// Table: transactions
//   Policy "Allow full access to transactions" (ALL, PERMISSIVE) roles={public}
//     USING: true
//     WITH CHECK: true
// Table: units
//   Policy "Allow full access to units" (ALL, PERMISSIVE) roles={public}
//     USING: true
//     WITH CHECK: true

// --- DATABASE FUNCTIONS ---
// FUNCTION delete_user(uuid)
//   CREATE OR REPLACE FUNCTION public.delete_user(target_user_id uuid)
//    RETURNS void
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     caller_role text;
//   BEGIN
//     -- Verify caller is admin
//     SELECT role INTO caller_role FROM public.profiles WHERE id = auth.uid();
//
//     IF caller_role != 'admin' THEN
//       RAISE EXCEPTION 'Permission denied: Only administrators can delete users.';
//     END IF;
//
//     -- Deleting from auth.users will cascade and remove the public.profiles record
//     DELETE FROM auth.users WHERE id = target_user_id;
//   END;
//   $function$
//
// FUNCTION handle_escritorio_apportionment()
//   CREATE OR REPLACE FUNCTION public.handle_escritorio_apportionment()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//       escritorio_id TEXT;
//       total_weight NUMERIC;
//       target_unit RECORD;
//       apportioned_amount NUMERIC;
//       running_total NUMERIC := 0;
//       units_count INT;
//       current_idx INT := 0;
//   BEGIN
//       -- Find the ID for "Escritório JCLN"
//       SELECT id INTO escritorio_id FROM public.units WHERE name ILIKE '%Escritório JCLN%' LIMIT 1;
//
//       -- If the unit is not found, exit early
//       IF escritorio_id IS NULL THEN
//           IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
//       END IF;
//
//       -- Handle DELETE: cascade deletion to child transactions
//       IF TG_OP = 'DELETE' THEN
//           IF OLD.unit_id = escritorio_id AND OLD.parent_id IS NULL THEN
//               DELETE FROM public.transactions WHERE parent_id = OLD.id;
//           END IF;
//           RETURN OLD;
//       END IF;
//
//       -- Handle UPDATE where the unit or type is changed away from Escritório/expense
//       IF TG_OP = 'UPDATE' THEN
//           IF OLD.unit_id = escritorio_id AND OLD.parent_id IS NULL THEN
//               IF NEW.unit_id != escritorio_id OR NEW.type != 'expense' THEN
//                   DELETE FROM public.transactions WHERE parent_id = OLD.id;
//               END IF;
//           END IF;
//       END IF;
//
//       -- Handle INSERT or UPDATE for Escritório expense
//       IF NEW.unit_id = escritorio_id AND NEW.type = 'expense' AND NEW.parent_id IS NULL THEN
//           -- If UPDATE, delete existing children to recreate them with new amounts/details
//           IF TG_OP = 'UPDATE' THEN
//               DELETE FROM public.transactions WHERE parent_id = NEW.id;
//           END IF;
//
//           -- Get total weight of eligible units
//           SELECT COALESCE(SUM(weight), 0), COUNT(*) INTO total_weight, units_count
//           FROM public.units
//           WHERE id != escritorio_id AND weight > 0;
//
//           IF total_weight > 0 AND units_count > 0 THEN
//               FOR target_unit IN
//                   SELECT id, weight
//                   FROM public.units
//                   WHERE id != escritorio_id AND weight > 0
//                   ORDER BY id
//               LOOP
//                   current_idx := current_idx + 1;
//
//                   IF current_idx = units_count THEN
//                       -- Last unit gets the exact remainder to avoid rounding issues
//                       apportioned_amount := NEW.amount - running_total;
//                   ELSE
//                       apportioned_amount := ROUND((NEW.amount * target_unit.weight) / total_weight, 2);
//                       running_total := running_total + apportioned_amount;
//                   END IF;
//
//                   INSERT INTO public.transactions (
//                       id, unit_id, type, amount, date, description, supplier, origin, parent_id, created_at
//                   ) VALUES (
//                       gen_random_uuid()::text,
//                       target_unit.id,
//                       NEW.type,
//                       apportioned_amount,
//                       NEW.date,
//                       CASE WHEN NEW.description ILIKE 'Rateio: %' THEN NEW.description ELSE 'Rateio: ' || NEW.description END,
//                       NEW.supplier,
//                       NEW.origin,
//                       NEW.id,
//                       NEW.created_at
//                   );
//               END LOOP;
//           END IF;
//       END IF;
//
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION handle_new_user()
//   CREATE OR REPLACE FUNCTION public.handle_new_user()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   BEGIN
//     INSERT INTO public.profiles (id, email, name)
//     VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'name');
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION invoke_notify_new_user()
//   CREATE OR REPLACE FUNCTION public.invoke_notify_new_user()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     request_id bigint;
//   BEGIN
//     SELECT net.http_post(
//         url:='https://buyccdbbcpjsxlmdzhor.supabase.co/functions/v1/notify-new-user',
//         headers:='{"Content-Type": "application/json"}'::jsonb,
//         body:=json_build_object('record', row_to_json(NEW))::jsonb
//     ) INTO request_id;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION rls_auto_enable()
//   CREATE OR REPLACE FUNCTION public.rls_auto_enable()
//    RETURNS event_trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//    SET search_path TO 'pg_catalog'
//   AS $function$
//   DECLARE
//     cmd record;
//   BEGIN
//     FOR cmd IN
//       SELECT *
//       FROM pg_event_trigger_ddl_commands()
//       WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
//         AND object_type IN ('table','partitioned table')
//     LOOP
//        IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
//         BEGIN
//           EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
//           RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
//         EXCEPTION
//           WHEN OTHERS THEN
//             RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
//         END;
//        ELSE
//           RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
//        END IF;
//     END LOOP;
//   END;
//   $function$
//

// --- TRIGGERS ---
// Table: profiles
//   invoke_notify_new_user_trigger: CREATE TRIGGER invoke_notify_new_user_trigger AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION invoke_notify_new_user()
// Table: transactions
//   escritorio_apportionment_trigger: CREATE TRIGGER escritorio_apportionment_trigger AFTER INSERT OR DELETE OR UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION handle_escritorio_apportionment()
