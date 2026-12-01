import type {
  CafeSettings,
  Category,
  MenuItem,
  PaymentMethod,
} from "@/types/database";

export const SEED_CAFE_SETTINGS: CafeSettings = {
  id: "00000000-0000-0000-0000-000000000001",
  cafe_name: "كافتيريا جافا كافي",
  location_text: "ذمار - شرق محطة صوال",
  whatsapp_number: "967775123456",
  opening_hours: "يومياً من 7:00 صباحاً حتى 11:30 مساءً",
  delivery_fee: 500,
  is_open: true,
};

export const SEED_CATEGORIES: Category[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    name: "القهوة المختصة",
    icon_name: "coffee",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    name: "المشروبات الساخنة",
    icon_name: "flame",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    name: "العصائر الطازجة",
    icon_name: "cup-soda",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "10000000-0000-0000-0000-000000000004",
    name: "السندويتشات والبرجر",
    icon_name: "utensils",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "10000000-0000-0000-0000-000000000005",
    name: "الحلويات",
    icon_name: "cake-slice",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "10000000-0000-0000-0000-000000000006",
    name: "المعجنات",
    icon_name: "croissant",
    sort_order: 6,
    is_active: true,
  },
];

export const SEED_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "20000000-0000-0000-0000-000000000001",
    provider_name: "كاش عند الاستلام",
    account_name: "الدفع نقداً",
    account_number: "",
    instructions:
      "ادفع المبلغ نقداً عند الاستلام من الكافتيريا شرق محطة صوال أو لمندوب التوصيل في ذمار.",
    is_active: true,
  },
  {
    id: "20000000-0000-0000-0000-000000000002",
    provider_name: "كريمي جوال (حاسب)",
    account_name: "كافتيريا جافا كافي - ذمار",
    account_number: "3014589210",
    instructions:
      "قم بالتحويل عبر تطبيق كريمي جوال (خدمة حاسب أو تحويل حساب) ثم أدخل رقم الإشعار في الحقل أدناه.",
    is_active: true,
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    provider_name: "محفظة جوالي",
    account_name: "جافا كافي ذمار",
    account_number: "775123456",
    instructions:
      "حول قيمة الطلب عبر محفظة جوالي إلى الرقم أعلاه وأرفق رقم العملية لتأكيد سريع.",
    is_active: true,
  },
  {
    id: "20000000-0000-0000-0000-000000000004",
    provider_name: "ون كاش (OneCash)",
    account_name: "جافا كافي ذمار",
    account_number: "775123456",
    instructions:
      "يمكنك الدفع المباشر عبر محفظة ون كاش، ثم إدخال رقم المرجع أو إرسال الإشعار عبر واتساب.",
    is_active: true,
  },
  {
    id: "20000000-0000-0000-0000-000000000005",
    provider_name: "محفظة فلوسك",
    account_name: "جافا كافي ذمار",
    account_number: "775123456",
    instructions:
      "قم بالتحويل عبر محفظة فلوسك إلى الرقم الموضح أعلاه ثم أكد الطلب.",
    is_active: true,
  },
];

const SEED_CREATED_AT = "2026-01-01T08:00:00.000Z";

export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: "30000000-0000-0000-0000-000000000001",
    category_id: "10000000-0000-0000-0000-000000000001",
    name: "سبانيش لاتيه بارد جافا",
    description:
      "إسبريسو فاخر من البن اليمني المحمص مع الحليب المكثف المحلى ومكعبات الثلج.",
    price: 1400,
    image_url:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000002",
    category_id: "10000000-0000-0000-0000-000000000001",
    name: "قهوة يمنية حرازية V60",
    description:
      "بن حرازي يمني مختص مقطر يدوياً بإيحاءات الشوكولاتة الداكنة والتوابل الدافئة.",
    price: 1300,
    image_url:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000003",
    category_id: "10000000-0000-0000-0000-000000000001",
    name: "كابتشينو جافا الذهبي",
    description:
      "جرعة إسبريسو غنية مع رغوة حليب مخملية ناعمة ورشة كاكاو فاخرة.",
    price: 1000,
    image_url:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000004",
    category_id: "10000000-0000-0000-0000-000000000001",
    name: "آيس كراميل ماكياتو",
    description:
      "طبقات من الحليب البارد والإسبريسو مع صوص الكراميل المحضر منزلياً.",
    price: 1500,
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000005",
    category_id: "10000000-0000-0000-0000-000000000001",
    name: "إسبريسو دبل شوت",
    description:
      "خلاصة البن المحمص الطازج بقوام كريمي كثيف لعشاق القهوة المركزة.",
    price: 800,
    image_url:
      "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000006",
    category_id: "10000000-0000-0000-0000-000000000002",
    name: "شاي عدني ملكي بالهيل",
    description:
      "شاي عدني أصيل مطبوخ على نار هادئة مع الحليب المبخر والهيل وجوزة الطيب.",
    price: 400,
    image_url:
      "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000007",
    category_id: "10000000-0000-0000-0000-000000000002",
    name: "قشر يمني صنعاني بالزنجبيل",
    description:
      "قشر بن يمني محمص مع الزنجبيل الطازج والقرفة والهيل، مثالي لأجواء ذمار الباردة.",
    price: 500,
    image_url:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000008",
    category_id: "10000000-0000-0000-0000-000000000002",
    name: "هوت شوكليت بلجيكي",
    description:
      "شوكولاتة بلجيكية دافئة وكثيفة مزينة بكريمة مخفوقة وقطع المارشميلو.",
    price: 1200,
    image_url:
      "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000009",
    category_id: "10000000-0000-0000-0000-000000000002",
    name: "سحلب جافا بالمكسرات",
    description:
      "سحلب ساخن غني بالحليب والفانيليا مغطى بالقرفة والفستق واللوز المحمص.",
    price: 900,
    image_url:
      "https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000010",
    category_id: "10000000-0000-0000-0000-000000000003",
    name: "كوكتيل جافا الخاص (طبقات)",
    description:
      "مزيج طبيعي من المانجو والجوافة والفراولة مع طبقة قشطة وعسل يمني.",
    price: 1200,
    image_url:
      "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000011",
    category_id: "10000000-0000-0000-0000-000000000003",
    name: "عصير مانجو تهامي طازج",
    description: "عصير مانجو طبيعي 100% بارد ومنعش بدون أي إضافات صناعية.",
    price: 900,
    image_url:
      "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000012",
    category_id: "10000000-0000-0000-0000-000000000003",
    name: "ليمون بالنعناع المنعش",
    description: "ليمون بلدي طازج مخفوق مع أوراق النعناع الأخضر والثلج المجروش.",
    price: 700,
    image_url:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000013",
    category_id: "10000000-0000-0000-0000-000000000003",
    name: "موهيتو توت أزرق",
    description: "مشروب غازي منعش بنكهة التوت الأزرق وشرائح الليمون والنعناع.",
    price: 1000,
    image_url:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000014",
    category_id: "10000000-0000-0000-0000-000000000004",
    name: "برجر جافا المشوي دبل تشيز",
    description:
      "قطعة لحم بلدي مشوي على اللهب مع جبن الشيدر الذائب وصوص جافا الخاص وبطاطس.",
    price: 2200,
    image_url:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000015",
    category_id: "10000000-0000-0000-0000-000000000004",
    name: "كلوب ساندويتش دجاج مشوي",
    description:
      "ثلاث طبقات توست محمص محشوة بصدور الدجاج المتبل والجبن والخس والطماطم مع البطاطس.",
    price: 1800,
    image_url:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000016",
    category_id: "10000000-0000-0000-0000-000000000004",
    name: "زنجر دجاج مقرمش سبيشال",
    description:
      "فيليه دجاج مقرمش وحار قليلاً مع جبن شيدر وخس ومايونيز بالثوم في خبز البريوش.",
    price: 1900,
    image_url:
      "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000017",
    category_id: "10000000-0000-0000-0000-000000000005",
    name: "تشيز كيك اللوتس الفاخر",
    description:
      "طبقة بسكويت اللوتس المقرمشة تعلوها كريمة الجبن الغنية وصوص زبدة اللوتس الدافئ.",
    price: 1600,
    image_url:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000018",
    category_id: "10000000-0000-0000-0000-000000000005",
    name: "وافل نوتيلا وفراولة طازجة",
    description:
      "وافل بلجيكي مقرمش من الخارج وطري من الداخل مغطى بشوكولاتة النوتيلا وقطع الفراولة.",
    price: 1500,
    image_url:
      "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000019",
    category_id: "10000000-0000-0000-0000-000000000005",
    name: "تيراميسو إيطالي بالإسبريسو",
    description:
      "طبقات البسكويت المشرب بإسبريسو جافا وكريمة الماسكربوني مع رشة كاكاو داكن.",
    price: 1700,
    image_url:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000020",
    category_id: "10000000-0000-0000-0000-000000000006",
    name: "كرواسون فرنسي بالزبدة والجبن",
    description:
      "مخبوز طازجاً كل صباح بطبقات هشة وذهبية محشو بجبن الشيدر الكريمي.",
    price: 800,
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000021",
    category_id: "10000000-0000-0000-0000-000000000006",
    name: "سينابون رول بصوص الجبن والكراميل",
    description:
      "لفائف القرفة الدافئة والطرية مغطاة بكريمة الجبن الغنية وجوز البيكان.",
    price: 1100,
    image_url:
      "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: true,
    created_at: SEED_CREATED_AT,
  },
  {
    id: "30000000-0000-0000-0000-000000000022",
    category_id: "10000000-0000-0000-0000-000000000006",
    name: "فطيرة زعتر وجبن عكاوي",
    description:
      "عجينة طرية مخبوزة بالفرن بالزعتر البلدي وزيت الزيتون مع الجبن الذائب.",
    price: 750,
    image_url:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
    is_available: true,
    is_featured: false,
    created_at: SEED_CREATED_AT,
  },
];
