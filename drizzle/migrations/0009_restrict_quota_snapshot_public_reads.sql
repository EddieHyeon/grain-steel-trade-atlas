DROP POLICY "public read quota snapshots" ON public.quota_snapshots;
CREATE POLICY "Read snapshots of published quota allocations"
ON public.quota_snapshots
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.quota_allocations AS allocation
    WHERE allocation.id = quota_snapshots.allocation_id
      AND allocation.is_public = true
  )
);
COMMENT ON POLICY "Read snapshots of published quota allocations" ON public.quota_snapshots IS 'Snapshot visibility follows the linked allocation publication flag; unpublished allocation history is never public.';