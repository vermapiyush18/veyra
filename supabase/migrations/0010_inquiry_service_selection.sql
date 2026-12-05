begin;

alter table public.inquiries
  add column if not exists custom_requirement text;

alter table public.inquiries
  drop constraint if exists inquiries_custom_requirement_check;

alter table public.inquiries
  add constraint inquiries_custom_requirement_check check (
    custom_requirement is null
    or (
      service is not null
      and service = 'Other'
      and char_length(btrim(custom_requirement)) between 3 and 1000
    )
  );

commit;
