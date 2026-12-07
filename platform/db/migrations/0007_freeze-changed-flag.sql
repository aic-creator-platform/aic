-- The money slice added statements.changed_since_approval (0005). A locked or paid statement freezes it with every
-- other column: the guard is the same as 0003 with that one column added to the frozen list.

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

  RETURN NEW;
END;
$$;
