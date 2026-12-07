-- A locked or paid statement is frozen. The database enforces it, so no code path can change one by mistake.
-- The only change a locked statement accepts is being marked paid (the payout fields), and a paid statement accepts
-- none. Its lines and adjustments are frozen with it. Refunds that arrive after a lock go on a later statement.

CREATE OR REPLACE FUNCTION aic_statement_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status IN ('locked', 'paid') THEN
      RAISE EXCEPTION 'statement % is %: it cannot be deleted', OLD.id, OLD.status USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status = 'paid' THEN
    RAISE EXCEPTION 'statement % is paid: it cannot change', OLD.id USING ERRCODE = 'check_violation';
  END IF;

  IF OLD.status = 'locked' THEN
    IF NEW.status <> 'paid'
       OR NEW.creator_id IS DISTINCT FROM OLD.creator_id
       OR NEW.brand_id IS DISTINCT FROM OLD.brand_id
       OR NEW.month IS DISTINCT FROM OLD.month
       OR NEW.sales_base_cents IS DISTINCT FROM OLD.sales_base_cents
       OR NEW.settling_sales_cents IS DISTINCT FROM OLD.settling_sales_cents
       OR NEW.commission_cents IS DISTINCT FROM OLD.commission_cents
       OR NEW.retainer_cents IS DISTINCT FROM OLD.retainer_cents
       OR NEW.adjustments_cents IS DISTINCT FROM OLD.adjustments_cents
       OR NEW.total_cents IS DISTINCT FROM OLD.total_cents
       OR NEW.final_through IS DISTINCT FROM OLD.final_through
       OR NEW.computed_at IS DISTINCT FROM OLD.computed_at
       OR NEW.approved_by IS DISTINCT FROM OLD.approved_by
       OR NEW.approved_at IS DISTINCT FROM OLD.approved_at
       OR NEW.locked_by IS DISTINCT FROM OLD.locked_by
       OR NEW.locked_at IS DISTINCT FROM OLD.locked_at
    THEN
      RAISE EXCEPTION 'statement % is locked: only its payout can be recorded', OLD.id USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  IF NEW.status IN ('locked', 'paid') AND OLD.status NOT IN ('approved', 'locked') THEN
    RAISE EXCEPTION 'statement % must be approved before it is locked', OLD.id USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER statements_guard
  BEFORE UPDATE OR DELETE ON statements
  FOR EACH ROW EXECUTE FUNCTION aic_statement_guard();
--> statement-breakpoint
-- a statement is never created locked or paid: it reaches those states only through approve, lock and pay
CREATE OR REPLACE FUNCTION aic_statement_insert_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status IN ('locked', 'paid') THEN
    RAISE EXCEPTION 'a statement cannot be created locked or paid' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER statements_insert_guard
  BEFORE INSERT ON statements
  FOR EACH ROW EXECUTE FUNCTION aic_statement_insert_guard();
--> statement-breakpoint
-- lines and adjustments follow their statement
CREATE OR REPLACE FUNCTION aic_statement_child_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  sid uuid;
  st statement_status;
BEGIN
  sid := CASE WHEN TG_OP = 'DELETE' THEN OLD.statement_id ELSE NEW.statement_id END;
  SELECT status INTO st FROM statements WHERE id = sid;
  IF st IN ('locked', 'paid') THEN
    RAISE EXCEPTION 'statement % is %: its lines and adjustments cannot change', sid, st USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.statement_id IS DISTINCT FROM OLD.statement_id THEN
    SELECT status INTO st FROM statements WHERE id = OLD.statement_id;
    IF st IN ('locked', 'paid') THEN
      RAISE EXCEPTION 'statement % is %: its lines and adjustments cannot change', OLD.statement_id, st USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER statement_lines_guard
  BEFORE INSERT OR UPDATE OR DELETE ON statement_lines
  FOR EACH ROW EXECUTE FUNCTION aic_statement_child_guard();
--> statement-breakpoint
CREATE TRIGGER adjustments_guard
  BEFORE INSERT OR UPDATE OR DELETE ON adjustments
  FOR EACH ROW EXECUTE FUNCTION aic_statement_child_guard();
--> statement-breakpoint
-- the audit log is append-only. The one change it accepts is a deleted user or brand being blanked out of its
-- rows (the foreign keys' ON DELETE SET NULL); every other column stays as written.
CREATE OR REPLACE FUNCTION aic_audit_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.id = OLD.id AND NEW.at = OLD.at AND NEW.actor_role IS NOT DISTINCT FROM OLD.actor_role
     AND NEW.action = OLD.action AND NEW.entity_type = OLD.entity_type
     AND NEW.entity_id IS NOT DISTINCT FROM OLD.entity_id
     AND NEW.before IS NOT DISTINCT FROM OLD.before AND NEW.after IS NOT DISTINCT FROM OLD.after
     AND NEW.ip IS NOT DISTINCT FROM OLD.ip
     AND (NEW.actor_user_id IS NOT DISTINCT FROM OLD.actor_user_id OR NEW.actor_user_id IS NULL)
     AND (NEW.brand_id IS NOT DISTINCT FROM OLD.brand_id OR NEW.brand_id IS NULL)
  THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'the audit log is append-only' USING ERRCODE = 'check_violation';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER audit_log_append_only
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION aic_audit_append_only();
