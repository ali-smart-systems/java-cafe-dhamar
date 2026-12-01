-- ============================================================================
-- كافتيريا جافا كافي (Java Cafe) - ذمار، شرق محطة صوال
-- قاعدة بيانات Supabase كاملة مع سياسات الأمان (RLS) والبيانات التجريبية
-- ============================================================================

-- تفعيل امتداد UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. الجداول (Tables)
-- ============================================================================

-- جدول الأقسام (Categories)
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'coffee',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- جدول أصناف القائمة (Menu Items)
CREATE TABLE IF NOT EXISTS public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 0) NOT NULL CHECK (price >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- جدول طرق وحسابات الدفع (Payment Methods)
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL,
  account_name TEXT NOT NULL,
  account_number TEXT NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- جدول الطلبات (Orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_type TEXT NOT NULL CHECK (delivery_type IN ('delivery', 'pickup')),
  delivery_address TEXT,
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_amount NUMERIC(10, 0) NOT NULL CHECK (total_amount >= 0),
  payment_method_id UUID REFERENCES public.payment_methods(id) ON DELETE SET NULL,
  payment_reference TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- جدول إعدادات الكافتيريا (Cafe Settings)
CREATE TABLE IF NOT EXISTS public.cafe_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cafe_name TEXT NOT NULL DEFAULT 'كافتيريا جافا كافي',
  location_text TEXT NOT NULL DEFAULT 'ذمار - شرق محطة صوال',
  whatsapp_number TEXT NOT NULL DEFAULT '967770000000',
  opening_hours TEXT NOT NULL DEFAULT 'يومياً من 7:00 صباحاً حتى 11:30 مساءً',
  delivery_fee NUMERIC(10, 0) NOT NULL DEFAULT 500 CHECK (delivery_fee >= 0),
  is_open BOOLEAN NOT NULL DEFAULT true
);

-- ============================================================================
-- 2. الفهارس لتحسين الأداء (Indexes)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON public.categories (sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_menu_items_category_id ON public.menu_items (category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_featured ON public.menu_items (is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);

-- ============================================================================
-- 3. سياسات الأمان (Row Level Security - RLS)
-- القراءة العامة للمتجر + إنشاء الطلبات للزبائن + الكتابة الكاملة للمسؤول
-- ============================================================================

-- دالة مساعدة للتحقق من صلاحية المسؤول (المستخدم المسجل عبر Supabase Auth)
-- ملاحظة: يمكن تقييدها مستقبلاً بـ (auth.jwt() ->> 'role') = 'admin' أو جدول admins مخصص
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT auth.role() = 'authenticated';
$$;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cafe_settings ENABLE ROW LEVEL SECURITY;

-- سياسات جدول categories
DROP POLICY IF EXISTS "Public can view active categories" ON public.categories;
CREATE POLICY "Public can view active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert categories" ON public.categories;
CREATE POLICY "Admin can insert categories"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update categories" ON public.categories;
CREATE POLICY "Admin can update categories"
  ON public.categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete categories" ON public.categories;
CREATE POLICY "Admin can delete categories"
  ON public.categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- سياسات جدول menu_items
DROP POLICY IF EXISTS "Public can view menu items" ON public.menu_items;
CREATE POLICY "Public can view menu items"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can insert menu items" ON public.menu_items;
CREATE POLICY "Admin can insert menu items"
  ON public.menu_items FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update menu items" ON public.menu_items;
CREATE POLICY "Admin can update menu items"
  ON public.menu_items FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete menu items" ON public.menu_items;
CREATE POLICY "Admin can delete menu items"
  ON public.menu_items FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- سياسات جدول payment_methods
DROP POLICY IF EXISTS "Public can view active payment methods" ON public.payment_methods;
CREATE POLICY "Public can view active payment methods"
  ON public.payment_methods FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert payment methods" ON public.payment_methods;
CREATE POLICY "Admin can insert payment methods"
  ON public.payment_methods FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update payment methods" ON public.payment_methods;
CREATE POLICY "Admin can update payment methods"
  ON public.payment_methods FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete payment methods" ON public.payment_methods;
CREATE POLICY "Admin can delete payment methods"
  ON public.payment_methods FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- سياسات جدول orders
-- الزبون يمكنه إرسال طلب جديد فقط بحالة pending
DROP POLICY IF EXISTS "Public can create pending orders" ON public.orders;
CREATE POLICY "Public can create pending orders"
  ON public.orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND total_amount > 0
    AND char_length(trim(customer_name)) >= 2
    AND char_length(trim(customer_phone)) >= 7
  );

DROP POLICY IF EXISTS "Admin can view all orders" ON public.orders;
CREATE POLICY "Admin can view all orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can update orders" ON public.orders;
CREATE POLICY "Admin can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete orders" ON public.orders;
CREATE POLICY "Admin can delete orders"
  ON public.orders FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- سياسات جدول cafe_settings
DROP POLICY IF EXISTS "Public can view cafe settings" ON public.cafe_settings;
CREATE POLICY "Public can view cafe settings"
  ON public.cafe_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin can update cafe settings" ON public.cafe_settings;
CREATE POLICY "Admin can update cafe settings"
  ON public.cafe_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can insert cafe settings" ON public.cafe_settings;
CREATE POLICY "Admin can insert cafe settings"
  ON public.cafe_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 3.5. تفعيل التحديثات الفورية (Realtime) وتخزين صور الأصناف (Supabase Storage)
-- ============================================================================

-- تفعيل Realtime لجدول الطلبات ليظهر كل طلب جديد فوراً في لوحة التحكم
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  END IF;
END $$;

-- إنشاء حاوية صور الأصناف (menu-images) مع قراءة عامة ورفع للمسؤول فقط
INSERT INTO storage.buckets (id, name, public)
VALUES ('menu-images', 'menu-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view menu images" ON storage.objects;
CREATE POLICY "Public can view menu images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'menu-images');

DROP POLICY IF EXISTS "Admin can upload menu images" ON storage.objects;
CREATE POLICY "Admin can upload menu images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'menu-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can update menu images" ON storage.objects;
CREATE POLICY "Admin can update menu images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'menu-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can delete menu images" ON storage.objects;
CREATE POLICY "Admin can delete menu images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'menu-images' AND public.is_admin());

-- ============================================================================
-- 4. البيانات التجريبية الواقعية لكافتيريا جافا كافي - ذمار (Seed Data)
-- ============================================================================

-- إعدادات الكافتيريا
INSERT INTO public.cafe_settings (
  id, cafe_name, location_text, whatsapp_number, opening_hours, delivery_fee, is_open
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'كافتيريا جافا كافي',
  'ذمار - شرق محطة صوال',
  '967775123456',
  'يومياً من 7:00 صباحاً حتى 11:30 مساءً',
  500,
  true
) ON CONFLICT (id) DO NOTHING;

-- الأقسام
INSERT INTO public.categories (id, name, icon_name, sort_order, is_active) VALUES
  ('10000000-0000-0000-0000-000000000001', 'القهوة المختصة', 'coffee', 1, true),
  ('10000000-0000-0000-0000-000000000002', 'المشروبات الساخنة', 'flame', 2, true),
  ('10000000-0000-0000-0000-000000000003', 'العصائر الطازجة', 'cup-soda', 3, true),
  ('10000000-0000-0000-0000-000000000004', 'السندويتشات والبرجر', 'utensils', 4, true),
  ('10000000-0000-0000-0000-000000000005', 'الحلويات', 'cake-slice', 5, true),
  ('10000000-0000-0000-0000-000000000006', 'المعجنات', 'croissant', 6, true)
ON CONFLICT (id) DO NOTHING;

-- طرق الدفع المتاحة في اليمن / ذمار
INSERT INTO public.payment_methods (id, provider_name, account_name, account_number, instructions, is_active) VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    'كاش عند الاستلام',
    'الدفع نقداً',
    '',
    'ادفع المبلغ نقداً عند الاستلام من الكافتيريا شرق محطة صوال أو لمندوب التوصيل في ذمار.',
    true
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'كريمي جوال (حاسب)',
    'كافتيريا جافا كافي - ذمار',
    '3014589210',
    'قم بالتحويل عبر تطبيق كريمي جوال (خدمة حاسب أو تحويل حساب) ثم أدخل رقم الإشعار في الحقل أدناه.',
    true
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'محفظة جوالي',
    'جافا كافي ذمار',
    '775123456',
    'حول قيمة الطلب عبر محفظة جوالي إلى الرقم أعلاه وأرفق رقم العملية لتأكيد سريع.',
    true
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    'ون كاش (OneCash)',
    'جافا كافي ذمار',
    '775123456',
    'يمكنك الدفع المباشر عبر محفظة ون كاش، ثم إدخال رقم المرجع أو إرسال الإشعار عبر واتساب.',
    true
  ),
  (
    '20000000-0000-0000-0000-000000000005',
    'محفظة فلوسك',
    'جافا كافي ذمار',
    '775123456',
    'قم بالتحويل عبر محفظة فلوسك إلى الرقم الموضح أعلاه ثم أكد الطلب.',
    true
  )
ON CONFLICT (id) DO NOTHING;

-- أصناف القائمة (الأسعار بالريال اليمني)
INSERT INTO public.menu_items (id, category_id, name, description, price, image_url, is_available, is_featured) VALUES
  -- القهوة المختصة
  (
    '30000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'سبانيش لاتيه بارد جافا',
    'إسبريسو فاخر من البن اليمني المحمص مع الحليب المكثف المحلى ومكعبات الثلج.',
    1400,
    'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    'قهوة يمنية حرازية V60',
    'بن حرازي يمني مختص مقطر يدوياً بإيحاءات الشوكولاتة الداكنة والتوابل الدافئة.',
    1300,
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000001',
    'كابتشينو جافا الذهبي',
    'جرعة إسبريسو غنية مع رغوة حليب مخملية ناعمة ورشة كاكاو فاخرة.',
    1000,
    'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000004',
    '10000000-0000-0000-0000-000000000001',
    'آيس كراميل ماكياتو',
    'طبقات من الحليب البارد والإسبريسو مع صوص الكراميل المحضر منزلياً.',
    1500,
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000005',
    '10000000-0000-0000-0000-000000000001',
    'إسبريسو دبل شوت',
    'خلاصة البن المحمص الطازج بقوام كريمي كثيف لعشاق القهوة المركزة.',
    800,
    'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),

  -- المشروبات الساخنة
  (
    '30000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000002',
    'شاي عدني ملكي بالهيل',
    'شاي عدني أصيل مطبوخ على نار هادئة مع الحليب المبخر والهيل وجوزة الطيب.',
    400,
    'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000007',
    '10000000-0000-0000-0000-000000000002',
    'قشر يمني صنعاني بالزنجبيل',
    'قشر بن يمني محمص مع الزنجبيل الطازج والقرفة والهيل، مثالي لأجواء ذمار الباردة.',
    500,
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000008',
    '10000000-0000-0000-0000-000000000002',
    'هوت شوكليت بلجيكي',
    'شوكولاتة بلجيكية دافئة وكثيفة مزينة بكريمة مخفوقة وقطع المارشميلو.',
    1200,
    'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000009',
    '10000000-0000-0000-0000-000000000002',
    'سحلب جافا بالمكسرات',
    'سحلب ساخن غني بالحليب والفانيليا مغطى بالقرفة والفستق واللوز المحمص.',
    900,
    'https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),

  -- العصائر الطازجة
  (
    '30000000-0000-0000-0000-000000000010',
    '10000000-0000-0000-0000-000000000003',
    'كوكتيل جافا الخاص (طبقات)',
    'مزيج طبيعي من المانجو والجوافة والفراولة مع طبقة قشطة وعسل يمني.',
    1200,
    'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000011',
    '10000000-0000-0000-0000-000000000003',
    'عصير مانجو تهامي طازج',
    'عصير مانجو طبيعي 100% بارد ومنعش بدون أي إضافات صناعية.',
    900,
    'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000012',
    '10000000-0000-0000-0000-000000000003',
    'ليمون بالنعناع المنعش',
    'ليمون بلدي طازج مخفوق مع أوراق النعناع الأخضر والثلج المجروش.',
    700,
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000013',
    '10000000-0000-0000-0000-000000000003',
    'موهيتو توت أزرق',
    'مشروب غازي منعش بنكهة التوت الأزرق وشرائح الليمون والنعناع.',
    1000,
    'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),

  -- السندويتشات والبرجر
  (
    '30000000-0000-0000-0000-000000000014',
    '10000000-0000-0000-0000-000000000004',
    'برجر جافا المشوي دبل تشيز',
    'قطعة لحم بلدي مشوي على اللهب مع جبن الشيدر الذائب وصوص جافا الخاص وبطاطس.',
    2200,
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000015',
    '10000000-0000-0000-0000-000000000004',
    'كلوب ساندويتش دجاج مشوي',
    'ثلاث طبقات توست محمص محشوة بصدور الدجاج المتبل والجبن والخس والطماطم مع البطاطس.',
    1800,
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000016',
    '10000000-0000-0000-0000-000000000004',
    'زنجر دجاج مقرمش سبيشال',
    'فيليه دجاج مقرمش وحار قليلاً مع جبن شيدر وخس ومايونيز بالثوم في خبز البريوش.',
    1900,
    'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),

  -- الحلويات
  (
    '30000000-0000-0000-0000-000000000017',
    '10000000-0000-0000-0000-000000000005',
    'تشيز كيك اللوتس الفاخر',
    'طبقة بسكويت اللوتس المقرمشة تعلوها كريمة الجبن الغنية وصوص زبدة اللوتس الدافئ.',
    1600,
    'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000018',
    '10000000-0000-0000-0000-000000000005',
    'وافل نوتيلا وفراولة طازجة',
    'وافل بلجيكي مقرمش من الخارج وطري من الداخل مغطى بشوكولاتة النوتيلا وقطع الفراولة.',
    1500,
    'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000019',
    '10000000-0000-0000-0000-000000000005',
    'تيراميسو إيطالي بالإسبريسو',
    'طبقات البسكويت المشرب بإسبريسو جافا وكريمة الماسكربوني مع رشة كاكاو داكن.',
    1700,
    'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),

  -- المعجنات
  (
    '30000000-0000-0000-0000-000000000020',
    '10000000-0000-0000-0000-000000000006',
    'كرواسون فرنسي بالزبدة والجبن',
    'مخبوز طازجاً كل صباح بطبقات هشة وذهبية محشو بجبن الشيدر الكريمي.',
    800,
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
    true,
    false
  ),
  (
    '30000000-0000-0000-0000-000000000021',
    '10000000-0000-0000-0000-000000000006',
    'سينابون رول بصوص الجبن والكراميل',
    'لفائف القرفة الدافئة والطرية مغطاة بكريمة الجبن الغنية وجوز البيكان.',
    1100,
    'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
    true,
    true
  ),
  (
    '30000000-0000-0000-0000-000000000022',
    '10000000-0000-0000-0000-000000000006',
    'فطيرة زعتر وجبن عكاوي',
    'عجينة طرية مخبوزة بالفرن بالزعتر البلدي وزيت الزيتون مع الجبن الذائب.',
    750,
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    true,
    false
  )
ON CONFLICT (id) DO NOTHING;
