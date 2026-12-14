export const interests = ['History', 'Local food', 'Culture', 'Nature', 'Adventure', 'Beaches', 'Art & museums', 'Shopping', 'Nightlife', 'Family', 'Wellness', 'Hidden gems'] as const
type Interest = typeof interests[number]
type Place = [name: string, arabic: string, lat: number, lng: number, ...tags: Interest[]]

export const cityPlaces = {
  Cairo: [
    ['Grand Egyptian Museum', 'المتحف المصري الكبير', 29.9937, 31.1197, 'Art & museums', 'History', 'Family'],
    ['Great Pyramid of Khufu', 'هرم خوفو', 29.9792, 31.1342, 'History', 'Culture'],
    ['Great Sphinx', 'أبو الهول', 29.9753, 31.1376, 'History', 'Family'],
    ['Cairo Citadel', 'قلعة صلاح الدين', 30.0299, 31.2611, 'History', 'Culture'],
    ['Sultan Hassan Mosque', 'مسجد السلطان حسن', 30.0322, 31.2566, 'History', 'Culture'],
    ['Al-Azhar Park', 'حديقة الأزهر', 30.0404, 31.2652, 'Nature', 'Wellness', 'Family'],
    ['Al-Muizz Street', 'شارع المعز', 30.0512, 31.2615, 'Culture', 'History', 'Shopping'],
    ['Khan el-Khalili', 'خان الخليلي', 30.0475, 31.2622, 'Shopping', 'Culture', 'Local food'],
    ['Egyptian Museum', 'المتحف المصري بالتحرير', 30.0478, 31.2336, 'Art & museums', 'History'],
    ['Cairo Tower', 'برج القاهرة', 30.0459, 31.2243, 'Family', 'Nightlife'],
    ['Aisha Fahmy Palace', 'قصر عائشة فهمي', 30.0606, 31.2249, 'Art & museums', 'Hidden gems'],
    ['Felfela Downtown', 'فلفلة وسط البلد', 30.0472, 31.2385, 'Local food'],
    ['Hanging Church', 'الكنيسة المعلقة', 30.0051, 31.2301, 'History', 'Culture'],
    ['Manial Palace Museum', 'متحف قصر المنيل', 30.0267, 31.2297, 'Art & museums', 'Hidden gems'],
    ['Cairo Opera House', 'دار الأوبرا المصرية', 30.0426, 31.2240, 'Culture', 'Nightlife'],
    ['Wadi Degla Protectorate', 'محمية وادي دجلة', 29.954, 31.322, 'Nature', 'Adventure'],
  ],
  Alexandria: [
    ['Bibliotheca Alexandrina', 'مكتبة الإسكندرية', 31.2089, 29.9092, 'Culture', 'Art & museums', 'Family'],
    ['Citadel of Qaitbay', 'قلعة قايتباي', 31.2139, 29.8854, 'History', 'Family'],
    ['Montaza Gardens', 'حدائق المنتزه', 31.288, 30.016, 'Nature', 'Wellness', 'Family'],
    ['Catacombs of Kom el Shoqafa', 'مقابر كوم الشقافة', 31.1786, 29.8937, 'History', 'Adventure'],
    ['Alexandria National Museum', 'متحف الإسكندرية القومي', 31.2015, 29.9136, 'Art & museums', 'History'],
    ['Stanley Bridge', 'كوبري ستانلي', 31.2366, 29.9481, 'Nightlife', 'Culture'],
    ['Roman Amphitheatre', 'المسرح الروماني', 31.1946, 29.9038, 'History', 'Culture'],
    ['Royal Jewelry Museum', 'متحف المجوهرات الملكية', 31.2403, 29.9649, 'Art & museums', 'Hidden gems'],
    ['Abu al-Abbas al-Mursi Mosque', 'مسجد أبو العباس المرسي', 31.2067, 29.8833, 'Culture', 'History'],
    ['Anfushi Fish Market', 'سوق السمك بالأنفوشي', 31.205, 29.882, 'Local food', 'Shopping'],
    ['Maamoura Beach', 'شاطئ المعمورة', 31.291, 30.031, 'Beaches', 'Family'],
  ],
  Hurghada: [
    ['Hurghada Marina', 'مارينا الغردقة', 27.2256, 33.8413, 'Nightlife', 'Local food', 'Shopping'],
    ['Giftun Island', 'جزيرة الجفتون', 27.198, 33.959, 'Nature', 'Adventure', 'Beaches'],
    ['Mahmya Island Beach', 'شاطئ المحمية', 27.188, 33.954, 'Beaches', 'Wellness', 'Adventure'],
    ['El Dahar Square', 'ميدان الدهار', 27.251, 33.815, 'Culture', 'Shopping', 'Local food'],
    ['Hurghada Grand Aquarium', 'أكواريوم الغردقة', 27.134, 33.824, 'Nature', 'Family'],
    ['Sand City Hurghada', 'مدينة الرمال بالغردقة', 27.102, 33.825, 'Art & museums', 'Family'],
    ['El Mina Mosque', 'مسجد الميناء', 27.2298, 33.8412, 'Culture', 'History'],
    ['Orange Bay', 'أورانج باي', 27.194, 33.950, 'Beaches', 'Adventure'],
    ['Makadi Bay', 'خليج مكادي', 26.991, 33.902, 'Beaches', 'Wellness'],
    ['Abu Tig Marina', 'مارينا أبو تيج', 27.409, 33.676, 'Local food', 'Nightlife', 'Shopping'],
  ],
  Luxor: [
    ['Karnak Temple', 'معبد الكرنك', 25.7188, 32.6573, 'History', 'Culture'],
    ['Luxor Temple', 'معبد الأقصر', 25.6995, 32.6391, 'History', 'Nightlife'],
    ['Valley of the Kings', 'وادي الملوك', 25.7402, 32.6014, 'History', 'Adventure'],
    ['Temple of Hatshepsut', 'معبد حتشبسوت', 25.7384, 32.6066, 'History', 'Culture'],
    ['Colossi of Memnon', 'تمثالا ممنون', 25.7206, 32.6106, 'History', 'Family'],
    ['Luxor Museum', 'متحف الأقصر', 25.7073, 32.6421, 'Art & museums', 'History'],
    ['Medinet Habu', 'مدينة هابو', 25.719, 32.600, 'History', 'Hidden gems'],
    ['Deir el-Medina', 'دير المدينة', 25.728, 32.600, 'History', 'Hidden gems'],
    ['Mummification Museum', 'متحف التحنيط', 25.7016, 32.6389, 'Art & museums', 'Family'],
    ['Banana Island', 'جزيرة الموز', 25.674, 32.625, 'Nature', 'Local food', 'Wellness'],
    ['Luxor Souk', 'سوق الأقصر', 25.7008, 32.6414, 'Local food', 'Culture', 'Shopping'],
  ],
  Aswan: [
    ['Philae Temple', 'معبد فيلة', 24.0258, 32.8842, 'History', 'Culture', 'Adventure'],
    ['Nubian Museum', 'متحف النوبة', 24.0794, 32.8883, 'Art & museums', 'History', 'Culture'],
    ['Unfinished Obelisk', 'المسلة الناقصة', 24.0767, 32.8957, 'History', 'Family'],
    ['Elephantine Island', 'جزيرة إلفنتين', 24.0898, 32.8875, 'History', 'Nature', 'Hidden gems'],
    ['Gharb Soheil Nubian Village', 'القرية النوبية بغرب سهيل', 24.054, 32.861, 'Culture', 'Local food', 'Shopping'],
    ['Aswan Botanical Garden', 'حديقة النباتات بأسوان', 24.0935, 32.8850, 'Nature', 'Wellness', 'Family'],
    ['Aswan High Dam', 'السد العالي', 23.9714, 32.8779, 'History', 'Family'],
    ['Monastery of St Simeon', 'دير الأنبا سمعان', 24.0895, 32.8646, 'History', 'Adventure', 'Hidden gems'],
    ['Aswan Souk', 'سوق أسوان', 24.094, 32.900, 'Local food', 'Shopping', 'Culture'],
    ['Old Cataract Hotel', 'فندق كتراكت القديم', 24.0825, 32.8858, 'History', 'Local food', 'Wellness'],
  ],
  Siwa: [
    ['Shali Fortress', 'قلعة شالي', 29.2047, 25.5194, 'History', 'Culture'],
    ['Cleopatra Spring', 'عين كليوباترا', 29.1944, 25.5484, 'Wellness', 'Nature', 'Family'],
    ['Mountain of the Dead', 'جبل الموتى', 29.2159, 25.5259, 'History', 'Adventure'],
    ['Temple of the Oracle', 'معبد الوحي', 29.2043, 25.5435, 'History', 'Culture'],
    ['Fatnas Island', 'جزيرة فطناس', 29.1942, 25.4795, 'Nature', 'Wellness'],
    ['Siwa Salt Lakes', 'بحيرات الملح بسيوة', 29.185, 25.594, 'Nature', 'Adventure', 'Wellness'],
    ['Bir Wahed', 'بئر واحد', 29.106, 25.422, 'Adventure', 'Nature', 'Hidden gems'],
    ['Abu Shrouf Spring', 'عين أبو شروف', 29.168, 25.704, 'Nature', 'Wellness', 'Hidden gems'],
    ['Siwa House Museum', 'متحف البيت السيوي', 29.206, 25.520, 'Art & museums', 'Culture'],
    ['Siwa Town Market', 'سوق سيوة', 29.205, 25.521, 'Local food', 'Shopping', 'Culture'],
  ],
  'Sharm El Sheikh': [
    ['SOHO Square', 'سوهو سكوير', 27.9645, 34.3938, 'Nightlife', 'Shopping', 'Family'],
    ['Ras Mohammed National Park', 'محمية رأس محمد', 27.736, 34.253, 'Nature', 'Adventure', 'Beaches'],
    ['Naama Bay', 'خليج نعمة', 27.911, 34.330, 'Beaches', 'Nightlife', 'Local food'],
    ['Old Market', 'السوق القديم', 27.864, 34.295, 'Shopping', 'Culture', 'Local food'],
    ['Al Sahaba Mosque', 'مسجد الصحابة', 27.8649, 34.2944, 'Culture', 'History'],
    ['Shark Bay', 'خليج القرش', 27.951, 34.391, 'Beaches', 'Adventure'],
    ['Nabq Nature Reserve', 'محمية نبق', 28.154, 34.440, 'Nature', 'Adventure', 'Hidden gems'],
    ['El Fanar Beach', 'شاطئ الفنار', 27.848, 34.315, 'Beaches', 'Wellness'],
    ['Farsha Mountain Lounge', 'فرشة ماونتن لاونج', 27.850, 34.312, 'Local food', 'Nightlife'],
    ['Sharm Museum', 'متحف شرم الشيخ', 27.937, 34.336, 'Art & museums', 'History', 'Family'],
  ],
} satisfies Record<string, Place[]>

export type City = keyof typeof cityPlaces
export const cities = Object.keys(cityPlaces) as City[]
const times = ['09:00', '11:00', '13:00', '15:00', '17:30']

export function buildTrip(city: City, days: number, filters: string[], previous: string[], edition: number) {
  const places: Place[] = cityPlaces[city]
  const count = Math.min(places.length, days * 5)
  const sorted = places.map((place, index) => {
    const matches = place.slice(4).filter((tag) => filters.includes(String(tag))).length
    return { place, score: Number(matches > 0) * 5 + matches * 0.25 - Number(previous.includes(place[0])) * 4, order: (index - edition % places.length + places.length) % places.length }
  }).sort((a, b) => b.score - a.score || a.order - b.order)
  const remaining = sorted.slice(0, count).map(({ place }) => place)
  return Array.from({ length: days }, (_, day) => {
    const size = Math.floor(count / days) + Number(day < count % days)
    const group = remaining.splice(0, Math.min(1, size))
    if (group.length) {
      const anchor = group[0]
      const distance = (place: Place) => Math.hypot(place[2] - anchor[2], (place[3] - anchor[3]) * .87)
      remaining.sort((a, b) => distance(a) - distance(b))
      group.push(...remaining.splice(0, size - 1))
    }
    return { stops: group.map(([name, arabic, lat, lng], index) => ({ name, arabic, lat, lng, time: times[index] })) }
  })
}
