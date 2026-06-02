-- Optional demo inventory. Run AFTER schema.sql to populate a fresh store.
insert into public.products
  (slug, title, brand, description, category, size, dimensions, condition, issue, price, compare_price, status, laundered, featured)
values
  ('lacoste-red-knitted-sweater', 'Red Knitted Sweater', 'Lacoste',
   'Textured knit crewneck in a rich red. Subtle croc embroidery on the chest.',
   'knitwear', 'S', '19 x 29.5', 'As New', null, 1599, null, 'available', true, true),
  ('burberry-black-polo-shirt', 'Burb Black Polo Shirt', 'Burberry',
   'Black piqué polo with the iconic nova-check collar. Marked XL, fits slim L.',
   'polos', 'L', '21 x 27', 'As New', null, 1799, null, 'available', true, true),
  ('lacoste-club-varsity-jacket', 'Lacoste Club Varsity Jacket', 'Lacoste',
   'Brand-new Lacoste Club varsity with chenille patches. 100% authentic.',
   'jackets', 'M', '23 x 27', 'Brand New', null, 25000, 40000, 'available', false, true)
on conflict (slug) do nothing;
