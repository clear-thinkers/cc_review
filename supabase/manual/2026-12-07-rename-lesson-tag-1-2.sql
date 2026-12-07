-- 2026-12-07 · Prod, owner request.
-- Rename the lesson tag 3 / 4. 童话故事 / "1. 那一定会很好" (textbook
-- "New Oriental Bingo Chinese") to "1-2. 那一定会很好", and make sure all 14
-- characters of lessons 4.1 and 4.2 carry it:
--   4.1: 努 钻 拂 砍 裹 缩 茎
--   4.2: 谷 拆 椅 腰 锯 斧 拖
-- The tag row is renamed in place, so everything already linked to it (14
-- characters, 22 phrases) moves to the new name. Other tags on these
-- characters (e.g. 缩/钻's 2/4/3. 燧人取火) are left alone.
-- Idempotent: safe to run more than once. Aborts if the row isn't as expected.

begin;

do $$
declare
  v_tag_id    constant uuid := '3a6017af-ceb9-42d7-adf0-a5559b11c538';
  v_family_id constant uuid := 'd7ee29e1-8666-49fb-9b71-603913595a18';
  v_hanzi     constant text[] := array['努','钻','拂','砍','裹','缩','茎','谷','拆','椅','腰','锯','斧','拖'];
  v_found     int;
begin
  perform 1 from lesson_tags
   where id = v_tag_id and family_id = v_family_id
     and slot_1_value = '3' and slot_2_value = '4. 童话故事'
     and slot_3_value in ('1. 那一定会很好', '1-2. 那一定会很好');
  if not found then
    raise exception 'lesson tag % is not the expected 3 / 4. 童话故事 / 1. 那一定会很好 row', v_tag_id;
  end if;

  select count(*) into v_found from words where family_id = v_family_id and hanzi = any(v_hanzi);
  if v_found <> 14 then
    raise exception 'expected 14 characters in the family, found %', v_found;
  end if;

  update lesson_tags set slot_3_value = '1-2. 那一定会很好'
   where id = v_tag_id and slot_3_value <> '1-2. 那一定会很好';

  insert into word_lesson_tags (word_id, lesson_tag_id, family_id)
  select w.id, v_tag_id, v_family_id
    from words w
   where w.family_id = v_family_id and w.hanzi = any(v_hanzi)
     and not exists (
       select 1 from word_lesson_tags x
        where x.word_id = w.id and x.lesson_tag_id = v_tag_id and x.family_id = v_family_id
     );
end $$;

-- Report: every character with the renamed tag.
select w.hanzi, lt.slot_1_value || ' / ' || lt.slot_2_value || ' / ' || lt.slot_3_value as tag
  from word_lesson_tags wlt
  join words w on w.id = wlt.word_id
  join lesson_tags lt on lt.id = wlt.lesson_tag_id
 where wlt.lesson_tag_id = '3a6017af-ceb9-42d7-adf0-a5559b11c538'
 order by w.created_at, w.hanzi;

commit;
