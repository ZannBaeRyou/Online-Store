-- Seed brands, categories, and 18 curated products for NOIR

insert into public.brands (slug, name) values
  ('logitech-g', 'Logitech G'),
  ('razer', 'Razer'),
  ('steelseries', 'SteelSeries'),
  ('asus-rog', 'ASUS ROG'),
  ('wooting', 'Wooting'),
  ('sony', 'Sony')
on conflict (slug) do update set name = excluded.name;

insert into public.categories (slug, name) values
  ('mouse', 'Mouse'),
  ('keyboard', 'Keyboard'),
  ('headset', 'Headset'),
  ('monitor', 'Monitor'),
  ('mousepad', 'Mousepad'),
  ('controller', 'Controller')
on conflict (slug) do update set name = excluded.name;

insert into public.products (slug, name, brand_id, category_id, price_idr, stock, images, specs, tagline, featured, active)
values
  ('logitech-g-pro-x-superlight-2', 'G PRO X SUPERLIGHT 2',
   (select id from public.brands where slug='logitech-g'),
   (select id from public.categories where slug='mouse'),
   2499000, 14, ARRAY['/products/logitech-g-pro-x-superlight-2.png'],
   '{"Weight":"60g","Sensor":"HERO 2 (32,000 DPI)","Polling":"4000 Hz Wireless","Battery":"95 hours","Switches":"LIGHTFORCE Hybrid"}'::jsonb,
   '60g. Zero compromise.', true, true),

  ('logitech-g-pro-x-2-lightspeed', 'G PRO X 2 LIGHTSPEED',
   (select id from public.brands where slug='logitech-g'),
   (select id from public.categories where slug='headset'),
   3899000, 9, ARRAY['/products/logitech-g-pro-x-2-lightspeed.png'],
   '{"Drivers":"50mm Graphene","Connectivity":"LIGHTSPEED / Bluetooth / 3.5mm","Battery":"50 hours","Weight":"345g"}'::jsonb,
   'Graphene drivers. Studio clarity.', false, true),

  ('logitech-g915-x-lightspeed', 'G915 X LIGHTSPEED',
   (select id from public.brands where slug='logitech-g'),
   (select id from public.categories where slug='keyboard'),
   3599000, 11, ARRAY['/products/logitech-g915-x-tkl.png'],
   '{"Layout":"Full Size Low-Profile","Switches":"GL Tactile Low-Profile","Keycaps":"Double-shot PBT","TopPlate":"Brushed Aluminum"}'::jsonb,
   'Ultra-thin milled aluminum.', true, true),

  ('logitech-powerplay', 'POWERPLAY Wireless Charging',
   (select id from public.brands where slug='logitech-g'),
   (select id from public.categories where slug='mousepad'),
   1999000, 7, ARRAY['/products/logitech-powerplay.png'],
   '{"Dimensions":"321 x 344 mm","Surface":"Cloth & Hard Included","Feature":"Continuous Wireless Power"}'::jsonb,
   'Infinite power, zero cable drag.', false, true),

  ('razer-viper-v3-pro', 'Viper V3 Pro',
   (select id from public.brands where slug='razer'),
   (select id from public.categories where slug='mouse'),
   2799000, 12, ARRAY['/products/razer-viper-v3-pro.png'],
   '{"Weight":"54g","Sensor":"Focus Pro 35K Gen-2","Polling":"8000 Hz HyperPolling","Battery":"95 hours"}'::jsonb,
   '54g. Built for tournament precision.', true, true),

  ('razer-huntsman-v3-pro-mini', 'Huntsman V3 Pro Mini',
   (select id from public.brands where slug='razer'),
   (select id from public.categories where slug='keyboard'),
   3199000, 8, ARRAY['/products/razer-huntsman-v3-pro-tkl.png'],
   '{"Layout":"60% Compact","Switches":"Analog Optical Gen-2","Actuation":"0.1 - 4.0 mm Rapid Trigger","Chassis":"5052 Brushed Aluminum"}'::jsonb,
   'Analog optical rapid trigger.', false, true),

  ('razer-blackshark-v2-pro', 'BlackShark V2 Pro',
   (select id from public.brands where slug='razer'),
   (select id from public.categories where slug='headset'),
   3299000, 10, ARRAY['/products/razer-blackshark-v2-pro.png'],
   '{"Drivers":"TriForce Titanium 50mm","Mic":"HyperClear Super Wideband","Battery":"70 hours","Weight":"320g"}'::jsonb,
   'Acoustic isolation, esports clarity.', false, true),

  ('razer-atlas-glass', 'Atlas Tempered Glass Mat',
   (select id from public.brands where slug='razer'),
   (select id from public.categories where slug='mousepad'),
   1699000, 6, ARRAY['/products/razer-atlas-glass.png'],
   '{"Material":"CNC-Milled Tempered Glass","Dimensions":"450 x 400 x 5 mm","Surface":"Micro-etched 2um Texture"}'::jsonb,
   'Micro-etched tempered glass glide.', false, true),

  ('razer-wolverine-v3-pro', 'Wolverine V3 Pro',
   (select id from public.brands where slug='razer'),
   (select id from public.categories where slug='controller'),
   3499000, 5, ARRAY['/products/razer-wolverine-v3-pro.png'],
   '{"Thumbsticks":"Hall Effect Precision","Paddles":"4 Rear + 2 Claw Grip","Polling":"1000 Hz Wired / HyperSpeed"}'::jsonb,
   'Hall-effect precision, zero drift.', false, true),

  ('steelseries-arctis-nova-pro', 'Arctis Nova Pro Wireless',
   (select id from public.brands where slug='steelseries'),
   (select id from public.categories where slug='headset'),
   5299000, 6, ARRAY['/products/steelseries-arctis-nova-pro.webp'],
   '{"Audio":"360 Spatial + Active Noise Cancelling","Battery":"Infinity Power (Dual Hot-Swap)","Base":"OLED Multi-System Hub"}'::jsonb,
   'Dual-battery ANC, studio grade.', true, true),

  ('steelseries-apex-pro-gen3', 'Apex Pro Gen 3',
   (select id from public.brands where slug='steelseries'),
   (select id from public.categories where slug='keyboard'),
   4199000, 9, ARRAY['/products/steelseries-apex-pro-tkl-gen3.webp'],
   '{"Switches":"OmniPoint 3.0 HyperMagnetic","Display":"OLED Smart Display","Actuation":"0.1 - 4.0 mm"}'::jsonb,
   'HyperMagnetic switches, OLED control.', false, true),

  ('steelseries-aerox-5-wireless', 'Aerox 5 Wireless',
   (select id from public.brands where slug='steelseries'),
   (select id from public.categories where slug='mouse'),
   2299000, 13, ARRAY['/products/steelseries-aerox-5-wireless.webp'],
   '{"Weight":"74g","Buttons":"9 Programmable","Protection":"IP54 AquaBarrier","Battery":"180 hours"}'::jsonb,
   'Multi-genre ultralight precision.', false, true),

  ('steelseries-qck-heavy-xxl', 'QcK Heavy XXL',
   (select id from public.brands where slug='steelseries'),
   (select id from public.categories where slug='mousepad'),
   699000, 20, ARRAY['/products/steelseries-qck-heavy-xxl.png'],
   '{"Dimensions":"900 x 400 x 4 mm","Surface":"High-thread-count Micro-Woven","Base":"Extra-thick Non-Slip Rubber"}'::jsonb,
   'Pure matte control across your desk.', false, true),

  ('asus-rog-swift-pg27aqdm', 'ROG Swift OLED PG27AQDM',
   (select id from public.brands where slug='asus-rog'),
   (select id from public.categories where slug='monitor'),
   14999000, 4, ARRAY['/products/asus-rog-swift-pg27aqdm.webp'],
   '{"Panel":"26.5-inch 1440p OLED","Refresh":"240Hz","Response":"0.03ms GTG","Brightness":"1000 nits Peak HDR"}'::jsonb,
   'True black OLED at 240Hz.', true, true),

  ('asus-rog-azoth', 'ROG Azoth 75% Custom',
   (select id from public.brands where slug='asus-rog'),
   (select id from public.categories where slug='keyboard'),
   4199000, 7, ARRAY['/products/asus-rog-azoth.webp'],
   '{"Layout":"75% Gasket Mount","Switches":"Pre-lubed ROG NX Hot-Swap","Display":"2-inch OLED Panel","Dampening":"3-Layer Silicone"}'::jsonb,
   'Custom gasket acoustic, wireless.', false, true),

  ('asus-rog-harpe-ace', 'ROG Harpe Ace Aim Lab',
   (select id from public.brands where slug='asus-rog'),
   (select id from public.categories where slug='mouse'),
   2399000, 10, ARRAY['/products/asus-rog-harpe-ace.png'],
   '{"Weight":"54g","Sensor":"ROG AimPoint 36,000 DPI","Shell":"Bio-based Nylon","Battery":"90 hours"}'::jsonb,
   'Co-engineered for pure aim stability.', false, true),

  ('wooting-80he', 'Wooting 80HE',
   (select id from public.brands where slug='wooting'),
   (select id from public.categories where slug='keyboard'),
   3699000, 5, ARRAY['/products/wooting-80he.webp'],
   '{"Layout":"80% TKL Compact","Switches":"Lekker L60 v2 Hall Effect","Polling":"8000 Hz True","Mount":"Gasket"}'::jsonb,
   'The analog benchmark, evolved.', true, true),

  ('sony-dualsense-edge', 'DualSense Edge Wireless',
   (select id from public.brands where slug='sony'),
   (select id from public.categories where slug='controller'),
   3399000, 8, ARRAY['/products/sony-dualsense-edge.png'],
   '{"Sticks":"Replaceable Stick Modules","Triggers":"Adjustable Stop Sliders","Paddles":"2 Interchangeable Back Sets"}'::jsonb,
   'Modular pro control, refined.', false, true)
on conflict (slug) do update set
  name = excluded.name,
  price_idr = excluded.price_idr,
  images = excluded.images,
  specs = excluded.specs,
  tagline = excluded.tagline,
  featured = excluded.featured;
