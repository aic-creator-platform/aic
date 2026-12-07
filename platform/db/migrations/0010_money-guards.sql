-- Review of the money slice (7 Dec):
-- 1. The guard on lines and adjustments reads its statement FOR SHARE, so it waits for a concurrent lock to commit
--    instead of letting an adjustment slip onto a statement that is being locked.
-- 2. Locking checks the frozen figures against the statement's own lines and adjustments.
-- 3. A payout batch is a record of money paid: it can't be deleted, and the only change it accepts is its total
--    growing when more statements join it (the same month, method and reference).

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
       OR NEW.changed_since_approval IS DISTINCT FROM OLD.changed_since_approval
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

  -- locking freezes the figures, so they must match the rows they come from
  IF NEW.status = 'locked' AND OLD.status <> 'locked' THEN
    IF NEW.adjustments_cents <> (SELECT coalesce(sum(amount_cents), 0) FROM adjustments WHERE statement_id = NEW.id)
       OR NEW.commission_cents <> (SELECT coalesce(sum(amount_cents), 0) FROM statement_lines WHERE statement_id = NEW.id)
    THEN
      RAISE EXCEPTION 'statement % figures do not match its lines and adjustments: work it out again before locking', OLD.id
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION aic_statement_child_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  sid uuid;
  st statement_status;
BEGIN
  sid := CASE WHEN TG_OP = 'DELETE' THEN OLD.statement_id ELSE NEW.statement_id END;
  SELECT status INTO st FROM statements WHERE id = sid FOR SHARE;
  IF st IN ('locked', 'paid') THEN
    RAISE EXCEPTION 'statement % is %: its lines and adjustments cannot change', sid, st USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.statement_id IS DISTINCT FROM OLD.statement_id THEN
    SELECT status INTO st FROM statements WHERE id = OLD.statement_id FOR SHARE;
    IF st IN ('locked', 'paid') THEN
      RAISE EXCEPTION 'statement % is %: its lines and adjustments cannot change', OLD.statement_id, st USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION aic_payout_batch_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'payout batch % is a record of money paid: it cannot be deleted', OLD.id USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.month IS DISTINCT FROM OLD.month OR NEW.method IS DISTINCT FROM OLD.method
     OR NEW.reference IS DISTINCT FROM OLD.reference OR NEW.paid_on IS DISTINCT FROM OLD.paid_on
     OR NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.created_at IS DISTINCT FROM OLD.created_at
     OR NEW.total_cents < OLD.total_cents
  THEN
    RAISE EXCEPTION 'payout batch % can only grow when statements join it', OLD.id USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER payout_batches_guard BEFORE UPDATE OR DELETE ON payout_batches FOR EACH ROW EXECUTE FUNCTION aic_payout_batch_guard();
--> statement-breakpoint
CREATE TRIGGER payout_batches_no_truncate BEFORE TRUNCATE ON payout_batches FOR EACH STATEMENT EXECUTE FUNCTION aic_refuse_truncate();
