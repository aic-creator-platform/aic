-- Review of 7 Dec: close the gaps in the statement lock and the append-only audit log.
-- 1. A statement moves approved -> locked -> paid, one step at a time: it can't jump from approved to paid.
-- 2. A locked statement's id and created_at are frozen with everything else.
-- 3. TRUNCATE (which skips row triggers) is refused on the frozen tables.
-- 4. The audit log refuses every update and delete: its references are now ON DELETE RESTRICT (0002), so nothing
--    needs to blank them out any more.
-- Staging and live also run the app as a role that can read and write rows but doesn't own the tables, so it
-- can't switch these triggers off (deploy guide).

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
       OR NEW.id IS DISTINCT FROM OLD.id
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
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

  IF NEW.status = 'locked' AND OLD.status NOT IN ('approved', 'locked') THEN
    RAISE EXCEPTION 'statement % must be approved before it is locked', OLD.id USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.status = 'paid' AND OLD.status <> 'locked' THEN
    RAISE EXCEPTION 'statement % must be locked before it is paid', OLD.id USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION aic_audit_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'the audit log is append-only' USING ERRCODE = 'check_violation';
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION aic_refuse_truncate() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% cannot be truncated', TG_TABLE_NAME USING ERRCODE = 'check_violation';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER statements_no_truncate BEFORE TRUNCATE ON statements FOR EACH STATEMENT EXECUTE FUNCTION aic_refuse_truncate();
--> statement-breakpoint
CREATE TRIGGER statement_lines_no_truncate BEFORE TRUNCATE ON statement_lines FOR EACH STATEMENT EXECUTE FUNCTION aic_refuse_truncate();
--> statement-breakpoint
CREATE TRIGGER adjustments_no_truncate BEFORE TRUNCATE ON adjustments FOR EACH STATEMENT EXECUTE FUNCTION aic_refuse_truncate();
--> statement-breakpoint
CREATE TRIGGER audit_log_no_truncate BEFORE TRUNCATE ON audit_log FOR EACH STATEMENT EXECUTE FUNCTION aic_refuse_truncate();
