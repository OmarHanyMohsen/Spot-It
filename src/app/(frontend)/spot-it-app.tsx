'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { loginAction, logoutAction, setLanguageAction, signupAction } from './auth-actions'
import TripMap from './trip-map'
import { buildTrip, cities, cityPlaces, interests, type City } from './trip-places'
import Reviews from './reviews'

type Language = 'en' | 'ar'
type TravelerType = 'egyptian' | 'foreigner'
type AppUser = {
  id: string | number
  email: string
  name: string
  travelerType: TravelerType
  country?: string | null
  preferredLanguage?: Language | null
}

type IconName =
  | 'arrow'
  | 'calendar'
  | 'check'
  | 'chevron'
  | 'clock'
  | 'close'
  | 'compass'
  | 'heart'
  | 'hospital'
  | 'location'
  | 'map'
  | 'maximize'
  | 'message'
  | 'menu'
  | 'minimize'
  | 'minus'
  | 'pharmacy'
  | 'plus'
  | 'restaurant'
  | 'route'
  | 'shield'
  | 'sparkles'
  | 'star'
  | 'users'

const photos = {
  hero: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1800&q=88',
  pyramids:
    'https://images.unsplash.com/photo-1678038592492-d73c063bb9e2?auto=format&fit=crop&w=900&q=82',
  redSea:
    'https://images.unsplash.com/photo-1709716719740-1bc9ffd8945e?auto=format&fit=crop&w=900&q=82',
  alexandria:
    'https://images.unsplash.com/photo-1760973566831-4d029dc31c3e?auto=format&fit=crop&w=900&q=82',
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    hospital: <><path d="M4 21V7h16v14M9 7V3h6v4M9 12h6M12 9v6M8 21v-3h8v3" /></>,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15M15 6v15" /></>,
    maximize: <><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /><path d="m3 8 5-5M21 8l-5-5M3 16l5 5M21 16l-5 5" /></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" /><path d="M8 9h8M8 13h5" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    minimize: <><path d="M8 8H3V3M16 8h5V3M8 16H3v5M16 16h5v5" /><path d="m3 3 5 5M21 3l-5 5M3 21l5-5M21 21l-5-5" /></>,
    minus: <path d="M5 12h14" />,
    pharmacy: <><path d="M9 3h6v4H9zM7 7h10v14H7z" /><path d="M9 13h6M12 10v6" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    restaurant: <><path d="M7 3v8M4 3v5c0 2 1 3 3 3s3-1 3-3V3M7 11v10M16 3v18M16 3c3 2 4 5 4 8h-4" /></>,
    route: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h3c4 0 2-7 6-7h1M6 16V8c0-2 1-3 3-3h7" /></>,
    shield: <><path d="M12 3 5 6v5c0 4.6 2.8 8.4 7 10 4.2-1.6 7-5.4 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    sparkles: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3ZM5 14l.8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8L5 14ZM19 13l.7 1.8 1.8.7-1.8.7L19 18l-.7-1.8-1.8-.7 1.8-.7L19 13Z" /></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[name]}
    </svg>
  )
}

function unsplashLoader({ src, width }: { src: string; width: number }) {
  const url = new URL(src)
  url.searchParams.set('w', String(width))
  return url.href
}

function SitePhoto({ src, alt, className, eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? (
    <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`${className ?? ''} absolute inset-0 h-full w-full bg-linear-to-br from-[#815d33] via-[#315949] to-[#082e24]`} />
  ) : (
    <Image loader={unsplashLoader} src={src} alt={alt} fill sizes={eager ? '100vw' : '(max-width: 700px) 100vw, 40vw'} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className={`${className ?? ''} object-cover`} />
  )
}

function Logo({ light = false }: { light?: boolean }) {
  const roadMask = useId()
  const road = 'M44 11C27 8 14 15 15 25c1 14 28 16 28 30 0 10-12 14-30 12'
  return (
    <div className={`logo ${light ? 'logo--light' : ''}`} aria-label="Spot It">
      <svg className="logo-mark" viewBox="0 0 56 72" aria-hidden="true">
        <defs>
          <mask id={roadMask} maskUnits="userSpaceOnUse" x="-4" y="-4" width="64" height="82">
            <rect x="-4" y="-4" width="64" height="82" fill="white" />
            <path d={road} fill="none" stroke="black" strokeWidth="12" strokeLinecap="round" />
          </mask>
        </defs>
        <path d={road} mask={`url(#${roadMask})`} fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" />
        <path d={road} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" strokeLinecap="round" />
        <g transform="rotate(-17 30 14)" fill="#c7a34b">
          <rect x="21" y="9" width="18" height="10" rx="2" />
          <path fill="#0a3b2c" d="M23 11h3v4h-3zm5 0h3v4h-3zm5 0h3v4h-3z" />
          <circle cx="25" cy="19" r="1.6" />
          <circle cx="35" cy="19" r="1.6" />
        </g>
      </svg>
      <span>POT <b>IT</b></span>
    </div>
  )
}

function MapPortal({ active, children, dialogRef, close, label }: {
  active: boolean; children: React.ReactNode; dialogRef: React.RefObject<HTMLDialogElement | null>; close: () => void; label: string
}) {
  return active ? createPortal(
    <dialog className="expanded-map-dialog" ref={dialogRef} aria-label={label} onCancel={(event) => { event.preventDefault(); close() }}>{children}</dialog>,
    document.body,
  ) : children
}

const cityCenters: Record<City, [number, number]> = {
  Cairo: [30.0444, 31.2357],
  Alexandria: [31.2001, 29.9187],
  Hurghada: [27.2579, 33.8116],
  Luxor: [25.6872, 32.6396],
  Aswan: [24.0889, 32.8998],
  Siwa: [29.2032, 25.5195],
  'Sharm El Sheikh': [27.9654, 34.3618],
}

const arabicCopy: Record<string, string> = {
  Discover: 'استكشف',
  'Trip planner': 'مخطط الرحلة',
  'Local services': 'الخدمات المحلية',
  Community: 'المجتمع',
  'Sign in': 'تسجيل الدخول',
  'Your Egypt, intelligently planned': 'مصر كما تحبها، بتخطيط ذكي',
  'See more of Egypt.': 'شاهد المزيد من مصر.',
  'Waste less time.': 'ولا تهدر وقتك.',
  'Tell us your dates and what you love. Spot It turns them into a smarter, area-by-area journey made around you.': 'أخبرنا بمواعيدك وما تحبه، وسيحوّل سبوت إت ذلك إلى رحلة ذكية ومنظمة حسب المناطق ومصممة لك.',
  'Verified local picks': 'اختيارات محلية موثوقة',
  'Less backtracking': 'تنقل أقل',
  'Made for you': 'مصمم لك',
  'Let’s plan your Egypt': 'لنخطط رحلتك في مصر',
  'Where are you staying?': 'أين ستقيم؟',
  'I know the duration': 'أعرف مدة الإقامة',
  'I have dates': 'لدي مواعيد محددة',
  'How long are you staying?': 'كم ستبقى؟',
  'What are you into?': 'ما اهتماماتك؟',
  History: 'التاريخ',
  'Local food': 'الطعام المحلي',
  Culture: 'الثقافة',
  Nature: 'الطبيعة',
  Adventure: 'المغامرات',
  Beaches: 'الشواطئ',
  'Art & museums': 'الفن والمتاحف',
  Shopping: 'التسوق',
  Nightlife: 'الحياة الليلية',
  Family: 'العائلة',
  Wellness: 'الاسترخاء',
  'Hidden gems': 'أماكن مخفية',
  'Use my current location': 'استخدم موقعي الحالي',
  'For better routes and nearby picks': 'لمسارات أفضل واقتراحات قريبة',
  'Create my smart trip': 'أنشئ رحلتي الذكية',
  'You’re always in control of your data.': 'أنت دائمًا المتحكم في بياناتك.',
  'SMART ITINERARIES': 'مسارات ذكية',
  'Nearby experiences are grouped together, so you spend your day exploring—not commuting.': 'نجمع التجارب القريبة معًا لتقضي يومك في الاستكشاف لا في التنقل.',
  'Edit this plan': 'تعديل الخطة',
  'Close editor': 'إغلاق التعديل',
  'Add another stop': 'أضف محطة أخرى',
  Essentials: 'الأساسيات',
  Dining: 'المطاعم',
  'Curated stops': 'محطات مختارة',
  'SPOT IT LAYER': 'طبقة سبوت إت',
  'EXPLORE WITH CONFIDENCE': 'استكشف بثقة',
  'Everything you need,': 'كل ما تحتاجه،',
  'wherever you are.': 'أينما كنت.',
  'Egypt has more to show you.': 'لدى مصر المزيد لتريك إياه.',
  'Discover all places': 'استكشف كل الأماكن',
  'Close all places': 'إغلاق الأماكن',
  'BEYOND THE OBVIOUS': 'أبعد من المعتاد',
  'Your smarter way to experience Egypt.': 'طريقتك الأذكى لتجربة مصر.',
  Privacy: 'الخصوصية',
  Safety: 'السلامة',
  'Partner with us': 'كن شريكًا معنا',
  'Only essentials': 'الضروري فقط',
  'Allow & personalize': 'السماح والتخصيص',
  'Map data · OpenStreetMap': 'بيانات الخريطة · أوبن ستريت ماب',
  'Exit map': 'الخروج من الخريطة',
  'QUICK EDIT': 'تعديل سريع',
  'Shape this trip around you': 'خصص هذه الرحلة كما تريد',
  'Trip length': 'مدة الرحلة',
  'Base city': 'مدينة الإقامة',
  Interests: 'الاهتمامات',
  'Update my plan': 'حدّث خطتي',
  'EVERYTHING YOU NEED,': 'كل ما تحتاجه،',
  'Verified, safe choices': 'اختيارات موثوقة',
  'Help is always on the map': 'المساعدة دائمًا على الخريطة',
  Hospital: 'مستشفى',
  Pharmacy: 'صيدلية',
  'Find your kind of people': 'اعثر على أشخاص يشبهونك',
  'Explore groups': 'استكشف المجموعات',
  Alexandria: 'الإسكندرية',
  Hurghada: 'الغردقة',
  'Greater Cairo': 'القاهرة الكبرى',
  Cairo: 'القاهرة',
  Luxor: 'الأقصر',
  Aswan: 'أسوان',
  Siwa: 'سيوة',
  'Sharm El Sheikh': 'شرم الشيخ',
  'Choose your base': 'اختر مدينة إقامتك',
  'Where in Egypt should we plan next?': 'أين نخطط لرحلتك القادمة في مصر؟',
  Account: 'الحساب',
  'Full name': 'الاسم الكامل', 'Email address': 'البريد الإلكتروني', Password: 'كلمة المرور',
  'Confirm password': 'تأكيد كلمة المرور', 'Home country': 'بلدك', 'Your name': 'اسمك',
  'Your country': 'اسم البلد', 'Repeat your password': 'أعد كتابة كلمة المرور', 'At least 8 characters': '٨ أحرف على الأقل',
  'Enter your full name.': 'أدخل اسمك الكامل.', 'Enter a valid email address.': 'أدخل بريدًا إلكترونيًا صالحًا.',
  'Use at least 8 characters.': 'استخدم ٨ أحرف على الأقل.', 'Passwords do not match.': 'كلمتا المرور غير متطابقتين.',
  'Tell us your home country.': 'أدخل اسم بلدك.', 'An account with this email may already exist.': 'قد يكون هناك حساب مسجل بهذا البريد الإلكتروني.',
  'We could not create your account. Please try again.': 'تعذّر إنشاء الحساب. حاول مرة أخرى.',
  'Enter your email and password.': 'أدخل بريدك الإلكتروني وكلمة المرور.',
  'The email or password is incorrect.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'Choose a traveler type.': 'اختر نوع المسافر.', 'Please try again.': 'حاول مرة أخرى.',
  'Please wait…': 'يرجى الانتظار…', 'Create account': 'إنشاء حساب', 'Create my account': 'أنشئ حسابي', 'Sign out': 'تسجيل الخروج',
  'Continue as guest': 'المتابعة كضيف', Back: 'رجوع', Arrival: 'الوصول', Departure: 'المغادرة',
  Reviews: 'التقييمات', Day: 'اليوم', Add: 'إضافة', Cancel: 'إلغاء', 'Refresh plan': 'اقتراح خطة أخرى',
  'Search or type a place': 'اكتب اسم المكان', 'New stop name': 'اسم المحطة الجديدة', 'Stop time': 'وقت المحطة',
  'Zoom in': 'تكبير', 'Zoom out': 'تصغير', 'Open full screen map': 'عرض الخريطة بملء الشاشة',
  'Exit full screen map': 'إغلاق عرض ملء الشاشة', 'Show route instructions': 'إظهار المسار',
  'Collapse route instructions': 'طيّ المسار', 'Toggle navigation': 'قائمة التنقل', 'Main navigation': 'التنقل الرئيسي',
  'Choose your destination city': 'اختر وجهتك', 'Plan your Egypt trip': 'خطّط لرحلتك في مصر',
  'Decrease trip length': 'تقليل عدد الأيام', 'Increase trip length': 'زيادة عدد الأيام',
  'COASTAL CITY': 'مدينة ساحلية', 'RED SEA': 'البحر الأحمر', 'TIMELESS ICON': 'وجهة تاريخية',
  'Sea air, old-world cafés & stories': 'نسيم البحر ومقاهٍ عريقة وحكايات', 'Coral gardens & desert horizons': 'شعاب مرجانية وآفاق صحراوية',
  'Ancient wonders, living culture': 'آثار خالدة وثقافة نابضة بالحياة',
  'Help Spot It make Egypt easier to explore': 'ساعد سبوت إت على تحسين تجربة استكشاف مصر',
  'SPOT IT ASSISTANT': 'مساعد سبوت إت', 'How can I help?': 'كيف يمكنني مساعدتك؟',
  'Ask about your trip...': 'اسأل عن رحلتك…', 'Close chat': 'إغلاق المحادثة', 'Send message': 'إرسال الرسالة',
}

function App() {
  const scrollProgressRef = useRef<HTMLDivElement>(null)
  const [authStatus, setAuthStatus] = useState<'loading' | 'signed-out' | 'ready'>('loading')
  const [onboardingStep, setOnboardingStep] = useState<'audience' | 'account' | 'language'>('language')
  const [travelerType, setTravelerType] = useState<TravelerType>('foreigner')
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup')
  const [authPending, setAuthPending] = useState(false)
  const [authError, setAuthError] = useState('')
  const [user, setUser] = useState<AppUser | null>(null)
  const [language, setLanguage] = useState<Language>('en')
  const [dark, setDark] = useState(false)
  const ar = language === 'ar'
  const t = (text: string) => (ar && arabicCopy[text]) || text
  const say = (en: string, arabic: string) => ar ? arabic : en
  const stepFocus = useRef<HTMLHeadingElement>(null)
  const mapToggle = useRef<HTMLButtonElement>(null)
  const mapDialog = useRef<HTMLDialogElement>(null)
  const [accountForm, setAccountForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: '',
  })
  const [tripMode, setTripMode] = useState<'dates' | 'duration'>('duration')
  const [days, setDays] = useState(4)
  const [arrival, setArrival] = useState('')
  const [departure, setDeparture] = useState('')
  const [planError, setPlanError] = useState(false)
  const [selectedCity, setSelectedCity] = useState<City>('Cairo')
  const [selectedInterests, setSelectedInterests] = useState(['History', 'Local food'])
  const [menuOpen, setMenuOpen] = useState(false)
  const [consentVisible, setConsentVisible] = useState(true)
  const [generated, setGenerated] = useState(false)
  const [plan, setPlan] = useState({ city: 'Cairo' as City, days: 4, stops: buildTrip('Cairo', 4, ['History', 'Local food'], [], 0) })
  const planHistory = useRef(new Map<string, { names: string[]; edition: number }>())
  const [isEditingPlan, setIsEditingPlan] = useState(false)
  const [selectedDay, setSelectedDay] = useState(0)
  const [selectedStop, setSelectedStop] = useState(0)
  const [mapView, setMapView] = useState<'stops' | 'essentials' | 'dining'>('stops')
  const [mapZoom, setMapZoom] = useState(15)
  const [routeCollapsed, setRouteCollapsed] = useState(false)
  const [isMapFullscreen, setIsMapFullscreen] = useState(false)
  const [customStops, setCustomStops] = useState<Record<number, Array<{ time: string; name: string; arabic: string; lat?: number; lng?: number }>>>({})
  const [addingStop, setAddingStop] = useState(false)
  const [newStopName, setNewStopName] = useState('')
  const [newStopTime, setNewStopTime] = useState('18:30')
  const [showAllPlaces, setShowAllPlaces] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<{ from: 'user' | 'bot'; text: string; arabic?: string }[]>([])

  useEffect(() => {
    let active = true
    const savedLanguage = localStorage.getItem('spot-it-language')
    if (savedLanguage === 'en' || savedLanguage === 'ar') setLanguage(savedLanguage)
    const savedTraveler = localStorage.getItem('spot-it-traveler')
    if (savedTraveler === 'egyptian' || savedTraveler === 'foreigner') setTravelerType(savedTraveler)
    setDark(localStorage.getItem('spot-it-theme') === 'dark')
    setConsentVisible(!localStorage.getItem('spot-it-consent'))
    const today = new Date()
    const later = new Date(today)
    later.setDate(today.getDate() + 4)
    const dateValue = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    setArrival(dateValue(today))
    setDeparture(dateValue(later))
    const guest = localStorage.getItem('spot-it-guest') === 'yes'
    fetch('/api/app-auth/me')
      .then((response) => response.json())
      .then(({ user: currentUser }: { user: AppUser | null }) => {
        if (!active) return
        if (!currentUser) {
          setAuthStatus(guest ? 'ready' : 'signed-out')
          return
        }
        setUser(currentUser)
        if (!savedLanguage && currentUser.preferredLanguage) {
          setLanguage(currentUser.preferredLanguage)
        }
        setTravelerType(currentUser.travelerType)
        setAuthStatus('ready')
      })
      .catch(() => active && setAuthStatus(guest ? 'ready' : 'signed-out'))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    if (authStatus === 'signed-out') stepFocus.current?.focus()
  }, [authStatus, onboardingStep, authMode])

  const themeButton = (
    <button className="language-button" aria-label={say('Dark mode', 'الوضع الداكن')} aria-pressed={dark} type="button" onClick={() => {
      localStorage.setItem('spot-it-theme', dark ? 'light' : 'dark')
      setDark(!dark)
    }}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5a8.5 8.5 0 1 0 11.7 11.7Z" />}
      </svg>
    </button>
  )

  const switchLanguage = (next: Language) => {
    localStorage.setItem('spot-it-language', next)
    setLanguage(next)
    if (user) void setLanguageAction(next).catch(() => { /* Browser preference remains available. */ })
  }

  const enterGuest = () => {
    localStorage.setItem('spot-it-guest', 'yes')
    setAuthError('')
    setAuthStatus('ready')
  }

  const showAccount = () => {
    setMenuOpen(false)
    setAuthError('')
    setOnboardingStep('account')
    setAuthStatus('signed-out')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const updateAccountField = (field: keyof typeof accountForm, value: string) => {
    setAccountForm((current) => ({ ...current, [field]: value }))
  }

  const submitAccount = async () => {
    setAuthPending(true)
    setAuthError('')
    try {
      const result = authMode === 'signup'
        ? await signupAction({ ...accountForm, travelerType, language })
        : await loginAction({ email: accountForm.email, password: accountForm.password })
      if (!result.ok) {
        setAuthError(result.message)
        return
      }
      setUser(result.user)
      setTravelerType(result.user.travelerType)
      setAccountForm({ name: '', email: '', password: '', confirmPassword: '', country: '' })
      setAuthStatus('ready')
      localStorage.removeItem('spot-it-guest')
      if (authMode === 'login' && result.user.preferredLanguage !== language) void setLanguageAction(language).catch(() => {})
    } catch {
      setAuthError('Please try again.')
    } finally {
      setAuthPending(false)
    }
  }

  const signOut = async () => {
    try {
      await logoutAction()
      setUser(null)
      enterGuest()
    } catch {
      setAuthError('Please try again.')
    }
  }

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || authStatus !== 'ready') return

    const revealTargets = document.querySelectorAll(
      '.section-heading, .day-card, .map-panel, .service-card, .destination-grid article',
    )
    revealTargets.forEach((target, index) => {
      target.classList.add('reveal')
      ;(target as HTMLElement).style.setProperty('--reveal-order', String(index % 3))
    })

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    revealTargets.forEach((target) => revealObserver.observe(target))

    let frame = 0
    const updateScrollProgress = () => {
      frame = 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${progress})`
      }
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScrollProgress)
    }
    updateScrollProgress()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      revealObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [authStatus])

  useEffect(() => {
    if (!isMapFullscreen) return
    const dialog = mapDialog.current
    dialog?.showModal()
    document.body.classList.add('map-mode-open')
    return () => {
      document.body.classList.remove('map-mode-open')
      if (dialog?.open) dialog.close()
      requestAnimationFrame(() => mapToggle.current?.focus())
    }
  }, [isMapFullscreen])

  const toggleInterest = (interest: string) => {
    setSelectedInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    )
  }

  const tripDays = plan.stops
  const countLabel = (count: number) => say(`${count} ${count === 1 ? 'stop' : 'stops'}`, `${count} من المحطات`)
  const dayLabel = (index: number) => `${t('Day')} ${index + 1}`
  const planLabel = generated
    ? say(`Your ${plan.days}-day ${plan.city} plan is ready`, `خطتك في ${t(plan.city)} جاهزة · ${plan.days} يوم`)
    : say(`See your ${plan.city} sample plan`, `شاهد نموذج رحلتك في ${t(plan.city)}`)
  const dayTitle = (day: typeof tripDays[number]) => day.stops[0] ? (ar ? day.stops[0].arabic : day.stops[0].name) : say('Free day', 'يوم مفتوح')
  const currentDay = tripDays[selectedDay] ?? tripDays[0]
  const currentStops = useMemo(() => [...currentDay.stops, ...(customStops[selectedDay] ?? [])], [currentDay, customStops, selectedDay])
  const mappedCount = currentStops.filter((stop) => stop.lat != null && stop.lng != null).length
  const selectDay = (dayIndex: number) => {
    setSelectedDay(dayIndex)
    setSelectedStop(0)
    setMapView('stops')
  }

  const applyPlan = (city: City, duration: number) => {
    const key = `${city}:${[...selectedInterests].sort().join(',')}`
    const history = planHistory.current.get(key)
    const edition = (history?.edition ?? 0) + 1
    const stops = buildTrip(city, duration, selectedInterests, history?.names ?? (plan.city === city ? plan.stops.flatMap((day) => day.stops.map((stop) => stop.name)) : []), edition)
    planHistory.current.set(key, { edition, names: stops.flatMap((day) => day.stops.map((stop) => stop.name)) })
    setPlan({ city, days: duration, stops })
    setSelectedCity(city)
    setSelectedDay(0)
    setSelectedStop(0)
    setCustomStops({})
    setMapView('stops')
    setGenerated(true)
  }

  const toggleMapFullscreen = () => setIsMapFullscreen((current) => !current)

  const addStop = () => {
    const name = newStopName.trim()
    if (!name) return
    setCustomStops((current) => ({
      ...current,
      [selectedDay]: [
        ...(current[selectedDay] ?? []),
        {
          time: newStopTime,
          name,
          arabic: name,
          ...cityPlaces[plan.city].filter(([en, arabic]) => en.toLowerCase() === name.toLowerCase() || arabic === name).slice(0, 1).map(([, , lat, lng]) => ({ lat, lng }))[0],
        },
      ],
    }))
    setSelectedStop(currentStops.length)
    setMapView('stops')
    setNewStopName('')
    setAddingStop(false)
  }

  const sendChatMessage = (message = chatInput) => {
    const cleanMessage = message.trim()
    if (!cleanMessage) return
    const lower = cleanMessage.toLowerCase()
    const [text, arabic] = /stop|محطة/.test(lower)
      ? ['Choose a day, then select “Add another stop” in the route drawer.', 'اختر يومًا، ثم اضغط على «أضف محطة أخرى» في قائمة المسار.']
      : /hospital|pharmacy|مستشفى|صيدلية/.test(lower)
        ? ['Open Essentials on the map to find hospitals and pharmacies nearby.', 'افتح تبويب «الأساسيات» على الخريطة للبحث عن أقرب مستشفى أو صيدلية.']
        : /map|خريطة/.test(lower)
          ? ['Use the fullscreen button on the map toolbar for a larger view.', 'اضغط على زر ملء الشاشة في شريط أدوات الخريطة لتوسيعها.']
          : ['Ask me about adding stops, expanding the map, or finding nearby essentials.', 'اسألني عن إضافة المحطات أو توسيع الخريطة أو العثور على الخدمات القريبة.']
    setChatMessages((current) => [...current, { from: 'user', text: cleanMessage }, { from: 'bot', text, arabic }])
    setChatInput('')
  }

  const openCityPlan = (city: City) => {
    applyPlan(city, days)
    setShowAllPlaces(false)
    requestAnimationFrame(() => document.querySelector('#itinerary')?.scrollIntoView())
  }

  const generatePlan = () => {
    const duration = tripMode === 'dates' ? (Date.parse(departure) - Date.parse(arrival)) / 86_400_000 : days
    if (!(duration >= 1 && duration <= 14)) {
      setPlanError(true)
      return
    }
    setPlanError(false)
    if (tripMode === 'dates') setDays(duration)
    applyPlan(selectedCity, duration)
    setIsEditingPlan(false)
    requestAnimationFrame(() => document.querySelector('#itinerary')?.scrollIntoView())
  }

  if (authStatus !== 'ready') {
    return (
      <main className="onboarding-shell">
        <div className="onboarding-photo" aria-hidden="true">
          <SitePhoto src={photos.hero} alt="" eager />
          <div className="onboarding-photo__overlay" />
          <div className="onboarding-brand"><Logo light /><p>{say('Egypt, made personal.', 'مصر على طريقتك.')}</p></div>
          <div className="onboarding-quote">
            <Icon name="sparkles" size={18} />
            <strong>{say('Explore Egypt at your own pace.', 'استكشف مصر على مهلك.')}</strong>
          </div>
        </div>
        <section className="onboarding-panel">
          <div className="onboarding-tools">{themeButton}</div>
          {authStatus === 'loading' ? (
            <div className="onboarding-loading" role="status"><span /><strong>{say('Preparing your journey…', 'نستعد لرحلتك…')}</strong></div>
          ) : onboardingStep === 'audience' ? (
            <div className="onboarding-content">
              <button className="onboarding-back" onClick={() => setOnboardingStep('language')} type="button">{t('Back')}</button>
              <div className="onboarding-progress" aria-hidden="true"><i className="active" /><i className="active" /><i /></div>
              <small>{say('STEP 2 OF 3', 'الخطوة ٢ من ٣')}</small>
              <h1 ref={stepFocus} tabIndex={-1}>{say('How will you experience Egypt?', 'كيف ستستكشف مصر؟')}</h1>
              <p>{say('Choose the option that best describes you.', 'اختر ما يناسبك.')}</p>
              <div className="traveler-choice">
                {(['egyptian', 'foreigner'] as const).map((type) => (
                  <button key={type} onClick={() => {
                    setTravelerType(type)
                    localStorage.setItem('spot-it-traveler', type)
                    setOnboardingStep('account')
                  }} type="button">
                    <span><Icon name={type === 'egyptian' ? 'location' : 'compass'} /></span>
                    <div><strong>{type === 'egyptian' ? say('I’m Egyptian', 'أنا مصري') : say('I’m a foreign visitor or resident', 'أنا زائر أو مقيم أجنبي')}</strong>
                      <small>{type === 'egyptian' ? say('Discover more close to home', 'اكتشف أماكن جديدة بالقرب منك') : say('Find your way around Egypt', 'تعرّف على مصر واستكشفها بسهولة')}</small></div>
                    <Icon name="arrow" />
                  </button>
                ))}
              </div>
            </div>
          ) : onboardingStep === 'account' ? (
            <div className="onboarding-content">
              <button className="onboarding-back" disabled={authPending} onClick={() => { setAuthError(''); setOnboardingStep('audience') }} type="button"><Icon name="arrow" size={17} /> {t('Back')}</button>
              <div className="onboarding-progress" aria-hidden="true"><i className="active" /><i className="active" /><i className="active" /></div>
              <small>{say('STEP 3 OF 3', 'الخطوة ٣ من ٣')}</small>
              <h1 ref={stepFocus} tabIndex={-1}>{say('Make yourself at home.', 'أهلًا بك في سبوت إت.')}</h1>
              <p>{say('Explore as a guest, or use an account to leave reviews and sync your language preference.', 'تصفّح كضيف، أو استخدم حسابًا لكتابة التقييمات ومزامنة اللغة المفضّلة.')}</p>
              <div className="auth-mode-tabs">
                {(['signup', 'login'] as const).map((mode) => (
                  <button key={mode} className={authMode === mode ? 'active' : ''} aria-pressed={authMode === mode} disabled={authPending} onClick={() => { setAuthError(''); setAuthMode(mode) }} type="button">{t(mode === 'signup' ? 'Create account' : 'Sign in')}</button>
                ))}
              </div>
              <form className="account-form" onSubmit={(event) => { event.preventDefault(); void submitAccount() }}>
                {authMode === 'signup' && (
                  <label>{t('Full name')}<input required minLength={2} maxLength={80} autoComplete="name" onChange={(event) => updateAccountField('name', event.target.value)} placeholder={t('Your name')} value={accountForm.name} /></label>
                )}
                <label>{t('Email address')}<input required dir="ltr" autoCapitalize="none" autoComplete="email" onChange={(event) => updateAccountField('email', event.target.value)} placeholder="you@example.com" type="email" value={accountForm.email} /></label>
                <label>{t('Password')}<input required autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} minLength={authMode === 'signup' ? 8 : undefined} onChange={(event) => updateAccountField('password', event.target.value)} placeholder={authMode === 'signup' ? t('At least 8 characters') : undefined} type="password" value={accountForm.password} /></label>
                {authMode === 'signup' && (
                  <>
                    <label>{t('Confirm password')}<input required autoComplete="new-password" minLength={8} onChange={(event) => updateAccountField('confirmPassword', event.target.value)} placeholder={t('Repeat your password')} type="password" value={accountForm.confirmPassword} /></label>
                    {travelerType === 'foreigner' && <label>{t('Home country')}<input required autoComplete="country-name" maxLength={80} onChange={(event) => updateAccountField('country', event.target.value)} placeholder={t('Your country')} value={accountForm.country} /></label>}
                  </>
                )}
                {authError && <p className="auth-error" role="alert">{t(authError)}</p>}
                <button className="onboarding-primary" disabled={authPending} type="submit">
                  {t(authPending ? 'Please wait…' : authMode === 'signup' ? 'Create my account' : 'Sign in')}
                  {!authPending && <Icon name="arrow" size={18} />}
                </button>
              </form>
              <button className="onboarding-text-button" disabled={authPending} onClick={enterGuest} type="button"><strong>{t('Continue as guest')}</strong></button>
            </div>
          ) : (
            <div className="onboarding-content language-step">
              <div className="onboarding-progress" aria-hidden="true"><i className="active" /><i /><i /></div>
              <span className="language-globe"><Icon name="compass" size={30} /></span>
              <small>SPOT IT · 1 / 3</small>
              <h1 ref={stepFocus} tabIndex={-1}>{say('Choose your language', 'اختر لغتك')}</h1>
              <p lang={ar ? 'en' : 'ar'}>{say('اختر لغتك للمتابعة', 'Choose your language to continue')}</p>
              <div className="language-choices">
                <button lang="en" dir="ltr" onClick={() => { switchLanguage('en'); setOnboardingStep('audience') }} type="button"><span>EN</span><div><strong>English</strong><small>Continue in English</small></div><Icon name="arrow" /></button>
                <button className="arabic-choice" lang="ar" onClick={() => { switchLanguage('ar'); setOnboardingStep('audience') }} type="button"><span>ع</span><div><strong>العربية</strong><small>المتابعة باللغة العربية</small></div><Icon name="arrow" /></button>
              </div>
            </div>
          )}
        </section>
      </main>
    )
  }

  return (
    <main id="spot-it-app" className={language === 'ar' ? 'spot-it-app spot-it-app--rtl' : 'spot-it-app'}>
      <div className="scroll-progress" ref={scrollProgressRef} aria-hidden="true" />
      <header className="site-header">
        <div className="nav-shell">
          <a href="#discover" aria-label="Spot It"><Logo /></a>
          <nav id="main-nav" className={menuOpen ? 'nav-links nav-links--open' : 'nav-links'} aria-label={t('Main navigation')}>
            {['Discover', 'Trip planner', 'Local services', 'Reviews'].map((label, index) => (
              <a key={label} href={`#${['discover', 'planner', 'services', 'reviews'][index]}`} onClick={() => setMenuOpen(false)}>{t(label)}</a>
            ))}
            <button className="mobile-account" type="button" onClick={() => { setMenuOpen(false); if (user) void signOut(); else showAccount() }}>{t(user ? 'Sign out' : 'Sign in')}</button>
          </nav>
          <div className="nav-actions">
            <button className="language-button" lang={ar ? 'en' : 'ar'} aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'} onClick={() => switchLanguage(ar ? 'en' : 'ar')} type="button">{ar ? 'English' : 'العربية'}</button>
            {themeButton}
            <button className="sign-in-button account-button" onClick={() => user ? void signOut() : showAccount()} type="button">{t(user ? 'Sign out' : 'Sign in')}</button>
            <button
              className="menu-button"
              aria-label={t('Toggle navigation')}
              aria-expanded={menuOpen}
              aria-controls="main-nav"
              onClick={() => setMenuOpen(!menuOpen)}
              type="button"
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <section className="hero" id="discover">
        <SitePhoto className="hero-image" src={photos.hero} alt={say('Travelers riding camels near the pyramids of Giza', 'مسافرون يركبون الجمال قرب أهرامات الجيزة')} eager />
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="eyebrow eyebrow--light"><Icon name="sparkles" size={16} /> {t('Your Egypt, intelligently planned')}</div>
          <h1>{say('See more of Egypt.', 'اكتشف المزيد من مصر.')}<br /><em>{say('Waste less time.', 'ووفّر وقتك.')}</em></h1>
          <p className="hero-copy">
            {say('Tell us your dates and what you love. Spot It builds a day-by-day itinerary around your interests.', 'حدّد مواعيدك واهتماماتك، وسنقترح لك برنامجًا يوميًا يناسبك.')}
          </p>
          <div className="trust-line">
            <span><Icon name="shield" size={18} /> {say('Curated local picks', 'أماكن محلية مختارة')}</span>
            <span><Icon name="route" size={18} /> {t('Less backtracking')}</span>
            <span><Icon name="sparkles" size={18} /> {t('Made for you')}</span>
          </div>
        </div>

        <aside id="planner" className="planner-card" aria-label={t('Plan your Egypt trip')}>
          <div className="planner-top">
            <span className="planner-icon"><Icon name="sparkles" /></span>
            <div>
              <small>SPOT IT AI</small>
              <h2>{t('Let’s plan your Egypt')}</h2>
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="destination">{t('Where are you staying?')}</label>
            <div className="city-picker">
              <Icon name="location" size={18} />
              <select
                id="destination"
                onChange={(event) => setSelectedCity(event.target.value as City)}
                value={selectedCity}
              >
                {cities.map((city) => <option key={city} value={city}>{t(city)}</option>)}
              </select>
            </div>
          </div>

          <div className="segment-control">
            <button className={tripMode === 'duration' ? 'active' : ''} aria-pressed={tripMode === 'duration'} onClick={() => { setTripMode('duration'); setPlanError(false) }} type="button">{t('I know the duration')}</button>
            <button className={tripMode === 'dates' ? 'active' : ''} aria-pressed={tripMode === 'dates'} onClick={() => setTripMode('dates')} type="button">{t('I have dates')}</button>
          </div>

          {tripMode === 'duration' ? (
            <div className="field-group">
              <label>{t('How long are you staying?')}</label>
              <div className="stepper">
                <button aria-label={t('Decrease trip length')} disabled={days === 1} onClick={() => setDays(days - 1)} type="button">−</button>
                <strong>{say(`${days} ${days === 1 ? 'day' : 'days'}`, `${days} يوم`)}</strong>
                <button aria-label={t('Increase trip length')} disabled={days === 14} onClick={() => setDays(days + 1)} type="button">+</button>
              </div>
            </div>
          ) : (
            <div className="date-grid">
              <label>{t('Arrival')}<input type="date" value={arrival} onChange={(event) => setArrival(event.target.value)} /></label>
              <label>{t('Departure')}<input type="date" min={arrival} value={departure} onChange={(event) => setDeparture(event.target.value)} /></label>
            </div>
          )}

          <div className="field-group">
            <label>{t('What are you into?')}</label>
            <div className="chips">
              {interests.map((interest) => (
                <button
                  className={selectedInterests.includes(interest) ? 'chip chip--active' : 'chip'}
                  key={interest}
                  aria-pressed={selectedInterests.includes(interest)}
                  onClick={() => toggleInterest(interest)}
                  type="button"
                >
                  {selectedInterests.includes(interest) && <Icon name="check" size={14} />}
                  {t(interest)}
                </button>
              ))}
            </div>
          </div>

          {planError && <p role="alert" className="mb-3 text-sm">{say('Choose arrival and departure dates 1–14 days apart.', 'اختر تاريخَي وصول ومغادرة يفصل بينهما يوم إلى ١٤ يومًا.')}</p>}
          <button className="primary-button" onClick={generatePlan} type="button">
            {t(generated ? 'Refresh plan' : 'Create my smart trip')}
            <Icon name="arrow" size={18} />
          </button>
          <p className="privacy-note"><Icon name="shield" size={14} /> {t('You’re always in control of your data.')}</p>
        </aside>
      </section>

      <section className="itinerary-section" id="itinerary">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><Icon name="route" size={16} /> {t('SMART ITINERARIES')}</div>
            <h2>{planLabel}</h2>
            <p>{say('Stops are grouped by proximity. When the local catalog runs out, we leave free time instead of repeating places.', 'نجمع المحطات القريبة معًا. وعندما تنتهي الأماكن المتاحة، نترك لك وقتًا حرًا بدلًا من تكرارها.')}</p>
          </div>
          <button
            className={isEditingPlan ? 'outline-button outline-button--active' : 'outline-button'}
            onClick={() => setIsEditingPlan(!isEditingPlan)}
            type="button"
          >
            {t(isEditingPlan ? 'Close editor' : 'Edit this plan')}
            <Icon name={isEditingPlan ? 'close' : 'sparkles'} size={17} />
          </button>
        </div>

        {isEditingPlan && (
          <div className="plan-editor">
            <div className="plan-editor__heading">
              <span className="planner-icon"><Icon name="sparkles" /></span>
              <div>
                <small>{t('QUICK EDIT')}</small>
                <h3>{t('Shape this trip around you')}</h3>
                <p>{say('Apply your choices to build another route.', 'طبّق اختياراتك لإنشاء مسار آخر.')}</p>
              </div>
            </div>
            <div className="plan-editor__duration">
              <label>{t('Trip length')}</label>
              <div className="stepper">
                <button aria-label={t('Decrease trip length')} disabled={days === 1} onClick={() => { setTripMode('duration'); setDays(days - 1) }} type="button">−</button>
                <strong>{say(`${days} ${days === 1 ? 'day' : 'days'}`, `${days} يوم`)}</strong>
                <button aria-label={t('Increase trip length')} disabled={days === 14} onClick={() => { setTripMode('duration'); setDays(days + 1) }} type="button">+</button>
              </div>
            </div>
            <div className="plan-editor__city">
              <label htmlFor="editor-city">{t('Base city')}</label>
              <div className="city-picker">
                <Icon name="location" size={18} />
                <select id="editor-city" onChange={(event) => setSelectedCity(event.target.value as City)} value={selectedCity}>
                  {cities.map((city) => <option key={city} value={city}>{t(city)}</option>)}
                </select>
              </div>
            </div>
            <div className="plan-editor__interests">
              <label>{t('Interests')}</label>
              <div className="chips">
                {interests.map((interest) => (
                  <button
                    className={selectedInterests.includes(interest) ? 'chip chip--active' : 'chip'}
                    key={interest}
                    aria-pressed={selectedInterests.includes(interest)}
                    onClick={() => toggleInterest(interest)}
                    type="button"
                  >
                    {selectedInterests.includes(interest) && <Icon name="check" size={14} />}
                    {t(interest)}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="primary-button plan-editor__apply"
              onClick={() => {
                setTripMode('duration')
                setPlanError(false)
                applyPlan(selectedCity, days)
                setIsEditingPlan(false)
              }}
              type="button"
            >
              {t('Update my plan')} <Icon name="arrow" size={18} />
            </button>
          </div>
        )}

        <div className="itinerary-layout">
          <div className="day-list">
            {tripDays.map((day, dayIndex) => (
              <button
                aria-label={`${dayLabel(dayIndex)}: ${dayTitle(day)}`}
                aria-pressed={selectedDay === dayIndex}
                className={selectedDay === dayIndex ? 'day-card day-card--active' : 'day-card'}
                key={dayIndex}
                onClick={() => selectDay(dayIndex)}
                type="button"
              >
                <span className="day-number"><span>{t('Day')}</span>{dayIndex + 1}</span>
                <span className="day-details">
                  <span className="day-meta"><span>{t(plan.city)}</span><span>{countLabel(day.stops.length + (customStops[dayIndex]?.length ?? 0))}</span></span>
                  <strong className="day-title">{dayTitle(day)}</strong>
                  {selectedDay === dayIndex && (
                    <span className="timeline">
                      {[...day.stops, ...(customStops[dayIndex] ?? [])].slice(0, 3).map((stop, index) => (
                        <span key={index}><b>{stop.time}</b>{ar ? stop.arabic : stop.name}</span>
                      ))}
                      {day.stops.length + (customStops[dayIndex]?.length ?? 0) > 3 && (
                        <span className="timeline-more">
                          + {countLabel(day.stops.length + (customStops[dayIndex]?.length ?? 0) - 3)}
                        </span>
                      )}
                    </span>
                  )}
                </span>
                <span className="round-button" aria-hidden="true"><Icon name="chevron" /></span>
              </button>
            ))}
          </div>

          <MapPortal active={isMapFullscreen} dialogRef={mapDialog} close={toggleMapFullscreen} label={say('Expanded trip map', 'خريطة الرحلة الموسّعة')}>
            <div
              className={isMapFullscreen ? 'map-panel map-panel--google map-panel--fullscreen' : 'map-panel map-panel--google'}
              aria-label={`${dayLabel(selectedDay)} · ${t(plan.city)}`}
            >
            {isMapFullscreen && (
              <button autoFocus className="map-exit-button" onClick={toggleMapFullscreen} type="button">
                <Icon name="close" size={20} /> {t('Exit map')}
              </button>
            )}
            <div className="map-toolbar">
              <span><Icon name="map" size={17} /> {dayLabel(selectedDay)} · {countLabel(mappedCount)}</span>
              <div className="map-toolbar__actions">
                <button aria-label={t('Zoom out')} onClick={() => setMapZoom((value) => value - 1)} type="button"><Icon name="minus" size={15} /></button>
                <button aria-label={t('Zoom in')} onClick={() => setMapZoom((value) => value + 1)} type="button"><Icon name="plus" size={15} /></button>
                <button ref={isMapFullscreen ? undefined : mapToggle} aria-label={t(isMapFullscreen ? 'Exit full screen map' : 'Open full screen map')} onClick={toggleMapFullscreen} type="button">
                  <Icon name={isMapFullscreen ? 'minimize' : 'maximize'} size={15} />
                </button>
              </div>
            </div>
            <TripMap
              onSelect={(index) => {
                setSelectedStop(index)
                setMapView('stops')
              }}
              selectedIndex={selectedStop}
              stops={currentStops}
              zoom={mapZoom}
              center={cityCenters[plan.city]}
              language={language}
            />
            <div className="spot-map-layer">
              <small>{t('SPOT IT LAYER')}</small>
              {(['stops', 'essentials', 'dining'] as const).map((view, index) => (
                <button key={view} className={mapView === view ? 'active' : ''} aria-pressed={mapView === view} onClick={() => { setMapView(view); setRouteCollapsed(false) }} type="button"><Icon name={(['sparkles', 'hospital', 'restaurant'] as const)[index]} size={15} /> {t(['Curated stops', 'Essentials', 'Dining'][index])}</button>
              ))}
            </div>
            <div className={routeCollapsed ? 'route-stop-list route-stop-list--collapsed' : 'route-stop-list'}>
              <button
                className="route-collapse-button"
                aria-label={t(routeCollapsed ? 'Show route instructions' : 'Collapse route instructions')}
                aria-expanded={!routeCollapsed}
                onClick={() => setRouteCollapsed(!routeCollapsed)}
                type="button"
              >
                <Icon name="chevron" size={17} />
              </button>
              {!routeCollapsed && <>
              <div className="route-stop-list__heading">
                <span><small>{dayLabel(selectedDay)}</small><strong>{mapView === 'stops' ? dayTitle(currentDay) : t(mapView === 'dining' ? 'Dining' : 'Essentials')}</strong></span>
                {mapView === 'stops' && <b>{countLabel(currentStops.length)}</b>}
              </div>
              {mapView !== 'stops' ? (
                <div className="grid gap-2 px-1 text-sm">
                  <p>{say('Search close to your selected stop.', 'ابحث بالقرب من المحطة المحدّدة.')}</p>
                  {(mapView === 'dining' ? ['restaurants'] : ['hospital', 'pharmacy', 'ATM']).map((query) => (
                    <a className="outline-button" key={query} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query} near ${currentStops[selectedStop]?.lat != null ? `${currentStops[selectedStop].lat},${currentStops[selectedStop].lng}` : `${plan.city}, Egypt`}`)}`}>
                      {query === 'restaurants' ? t('Dining') : query === 'hospital' ? t('Hospital') : query === 'pharmacy' ? t('Pharmacy') : say('ATM', 'صراف آلي')}
                    </a>
                  ))}
                </div>
              ) : <>
              {!currentStops.length && <p className="p-2 text-sm">{say('No stops scheduled. Add your own below.', 'لا توجد محطات مجدولة. يمكنك إضافة محطة أدناه.')}</p>}
              {currentStops.map((stop, stopIndex) => (
                <button
                  className={selectedStop === stopIndex ? 'route-stop route-stop--active' : 'route-stop'}
                  key={`${stop.name}-${stopIndex}`}
                  aria-pressed={selectedStop === stopIndex}
                  onClick={() => {
                    setSelectedStop(stopIndex)
                    setMapView('stops')
                  }}
                  type="button"
                >
                  <span className="route-stop__number">{stopIndex + 1}</span>
                  <span><small>{stop.time}{stop.lat == null && ` · ${say('Not pinned', 'بلا دبوس')}`}</small><strong>{ar ? stop.arabic : stop.name}</strong></span>
                  {stop.lat != null && <Icon name="location" size={15} />}
                </button>
              ))}
              {addingStop ? (
                <div className="add-stop-form">
                  <input
                    aria-label={t('New stop name')}
                    autoFocus
                    onChange={(event) => setNewStopName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') addStop()
                    }}
                    placeholder={t('Search or type a place')}
                    maxLength={100}
                    value={newStopName}
                  />
                  <input aria-label={t('Stop time')} onChange={(event) => setNewStopTime(event.target.value)} type="time" value={newStopTime} />
                  <button onClick={addStop} type="button">{t('Add')}</button>
                  <button onClick={() => setAddingStop(false)} type="button">{t('Cancel')}</button>
                </div>
              ) : (
                <button className="add-stop-button" onClick={() => setAddingStop(true)} type="button">
                  <Icon name="plus" size={15} /> {t('Add another stop')}
                </button>
              )}
              </>}
              </>}
            </div>
            </div>
          </MapPortal>
        </div>
      </section>

      <section className="services-section" id="services">
        <div className="section-heading section-heading--compact">
          <div>
            <div className="eyebrow"><Icon name="shield" size={16} /> {t('EXPLORE WITH CONFIDENCE')}</div>
            <h2>{t('Everything you need,')}<br /><em>{t('wherever you are.')}</em></h2>
          </div>
          <p>{say('Find useful local services and hear from travelers who’ve planned with Spot It.', 'اعثر على الخدمات القريبة واقرأ تجارب من خططوا لرحلاتهم مع سبوت إت.')}</p>
        </div>
        <div className="service-grid">
          <article className="service-card service-card--green">
            <span className="service-icon"><Icon name="shield" size={26} /></span>
            <small>{say('TRAVELER INSIGHTS', 'تجارب المسافرين')}</small>
            <h3>{say('Learn from other travelers', 'استفد من تجارب المسافرين')}</h3>
            <p>{say('Read traveler reviews or share what worked for you.', 'اقرأ تقييمات المسافرين أو شارك ما أعجبك في تجربتك.')}</p>
            <a className="mt-5 inline-flex min-h-11 items-center font-bold text-[#ead9aa] underline" href="#reviews">{say('Read reviews', 'اقرأ التقييمات')}</a>
          </article>
          <article className="service-card">
            <span className="service-icon"><Icon name="hospital" size={26} /></span>
            <small>{say('NEARBY ESSENTIALS', 'خدمات قريبة')}</small>
            <h3>{say('Find essentials nearby', 'اعثر على الخدمات القريبة')}</h3>
            <p>{say('Use the map to look for hospitals, pharmacies, cash machines, and places to eat.', 'استخدم الخريطة للبحث عن المستشفيات والصيدليات وأجهزة الصراف الآلي والمطاعم.')}</p>
            <div className="utility-row">
              <span><Icon name="hospital" size={18} /> {t('Hospital')}</span>
              <span><Icon name="pharmacy" size={18} /> {t('Pharmacy')}</span>
              <span><Icon name="restaurant" size={18} /> {t('Dining')}</span>
            </div>
          </article>
          <article className="service-card service-card--image" id="community">
            <SitePhoto src={photos.redSea} alt={say('Egypt’s Red Sea coast', 'ساحل البحر الأحمر في مصر')} />
            <div className="image-card-content">
              <span className="service-icon"><Icon name="users" size={26} /></span>
              <small>{t('Community')}</small>
              <h3>{say('Share your Egypt experience', 'شارك تجربتك في مصر')}</h3>
              <p>{say('Help the next traveler know what to expect.', 'ساعد المسافرين الآخرين على معرفة ما ينتظرهم.')}</p>
              <a className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold underline" href="#reviews">{t('Reviews')} <Icon name="arrow" size={17} /></a>
            </div>
          </article>
        </div>
      </section>

      <section className="destination-section">
        <div className="section-heading">
          <div><div className="eyebrow"><Icon name="compass" size={16} /> {t('BEYOND THE OBVIOUS')}</div><h2>{t('Egypt has more to show you.')}</h2></div>
          <button className="outline-button" onClick={() => setShowAllPlaces(!showAllPlaces)} type="button">
            {t(showAllPlaces ? 'Close all places' : 'Discover all places')} <Icon name={showAllPlaces ? 'close' : 'arrow'} size={17} />
          </button>
        </div>
        <div className="destination-grid">
          {([
            ['Alexandria', 'Alexandria', photos.alexandria, 'COASTAL CITY', 'Sea air, old-world cafés & stories'],
            ['Hurghada', 'Hurghada', photos.redSea, 'RED SEA', 'Coral gardens & desert horizons'],
            ['Cairo', 'Greater Cairo', photos.pyramids, 'TIMELESS ICON', 'Ancient wonders, living culture'],
          ] as const).map(([city, title, photo, badge, description]) => (
            <article key={city}>
              <SitePhoto src={photo} alt={t(title)} />
              <a href="#itinerary" className="destination-link" onClick={(event) => { event.preventDefault(); openCityPlan(city) }}>
                <div className="destination-overlay"><span>{t(badge)}</span><h3>{t(title)}</h3><p>{t(description)}</p><strong>{say('Build a plan', 'خطّط لرحلتك')} <Icon name="arrow" size={14} /></strong></div>
              </a>
            </article>
          ))}
        </div>
        {showAllPlaces && (
          <div className="place-explorer">
            <div><small>{t('Choose your base')}</small><h3>{t('Where in Egypt should we plan next?')}</h3><p>{say('Choose a city to see nearby stops, dining, and essentials.', 'اختر مدينة لعرض الأماكن والمطاعم والخدمات القريبة.')}</p></div>
            <div className="place-explorer__grid">
              {cities.map((city) => (
                <button key={city} onClick={() => openCityPlan(city)} type="button">
                  <span><Icon name="location" size={17} /></span>
                  <strong>{t(city)}</strong>
                  <small>{say(`${cityPlaces[city].length} curated places`, `${cityPlaces[city].length} من الأماكن المختارة`)}</small>
                  <Icon name="arrow" size={16} />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <Reviews language={language} signedIn={!!user} onSignIn={showAccount} />

      <footer>
        <Logo light />
        <p>{t('Your smarter way to experience Egypt.')}</p>
        <div><button className="min-h-11 underline" type="button" onClick={() => setConsentVisible(true)}>{t('Privacy')}</button><a href="#services">{t('Local services')}</a></div>
        <span>© {new Date().getFullYear()} Spot It</span>
      </footer>

      <button className="chat-launcher" aria-label={chatOpen ? t('Close chat') : say('Open help chat', 'افتح محادثة المساعدة')} aria-expanded={chatOpen} onClick={() => setChatOpen(!chatOpen)} type="button">
        <Icon name={chatOpen ? 'close' : 'message'} size={22} />
      </button>
      {chatOpen && (
        <aside className="chat-panel" aria-label="Spot It assistant">
          <div className="chat-header">
            <span className="planner-icon"><Icon name="sparkles" /></span>
            <div><small>{t('SPOT IT ASSISTANT')}</small><strong>{t('How can I help?')}</strong></div>
            <button aria-label={t('Close chat')} onClick={() => setChatOpen(false)} type="button"><Icon name="close" size={18} /></button>
          </div>
          <div className="chat-messages" role="log">
            <p className="chat-message">{say('Hi! I can help you use the planner and map.', 'أهلًا! يمكنني مساعدتك في استخدام مخطّط الرحلة والخريطة.')}</p>
            {chatMessages.map((message, index) => (
              <p dir="auto" className={message.from === 'user' ? 'chat-message chat-message--user' : 'chat-message'} key={`${message.from}-${index}`}>{ar && message.arabic ? message.arabic : message.text}</p>
            ))}
          </div>
          <div className="chat-suggestions">
            {[say('How do I add a stop?', 'كيف أضيف محطة؟'), say('Make the map bigger', 'كيف أكبر الخريطة؟'), say('Find a pharmacy', 'أين أجد صيدلية؟')].map((suggestion) => (
              <button key={suggestion} onClick={() => sendChatMessage(suggestion)} type="button">{suggestion}</button>
            ))}
          </div>
          <div className="chat-input">
            <input
              aria-label={say('Ask the Spot It assistant', 'اسأل مساعد سبوت إت')}
              onChange={(event) => setChatInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && sendChatMessage()}
              placeholder={t('Ask about your trip...')}
              value={chatInput}
            />
            <button aria-label={t('Send message')} onClick={() => sendChatMessage()} type="button"><Icon name="arrow" size={17} /></button>
          </div>
        </aside>
      )}

      {consentVisible && (
        <div className="consent-banner" role="region" aria-label={say('Privacy preferences', 'تفضيلات الخصوصية')}>
          <span className="consent-icon"><Icon name="sparkles" /></span>
          <div>
            <strong>{say('Your privacy preferences', 'تفضيلات الخصوصية')}</strong>
            <p>{say('Spot It uses a cookie for sign-in and browser storage for your preferences. The map loads from an external provider.', 'يستخدم سبوت إت ملف تعريف ارتباط لتسجيل الدخول، ويحفظ تفضيلاتك في المتصفح. تُحمّل الخريطة من مزوّد خارجي.')}</p>
          </div>
          <div className="consent-actions">
            <button onClick={() => { localStorage.setItem('spot-it-consent', 'essential'); setConsentVisible(false) }} type="button">{say('Got it', 'حسنًا')}</button>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
