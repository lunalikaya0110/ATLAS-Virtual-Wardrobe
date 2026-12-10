
import { useEffect, useMemo, useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import {
  CalendarDays, Heart, Plus, Search, Shirt, Sparkles, Shield,
  Menu, X, Trash2, Pencil, WandSparkles, ChevronLeft,
  ChevronRight, Check, Ban, Languages, LayoutDashboard,
  ClipboardCheck
} from "lucide-react";
import { useAuth } from "./contexts/AuthContext";
import AuthScreen from "./components/AuthScreen";

const WARDROBE_API = `${import.meta.env.VITE_API_URL}/api/wardrobe`;
const TOKEN_KEY = "atlas_token";

type ApiGarment = {
  id: string;
  name: string;
  category_name?: string | null;
  description?: string | null;
  image_url?: string | null;
  color?: string | null;
  season?: string | null;
  moderation_status?: "pending" | "approved" | "rejected";
  created_at?: string;
};

function mapGarment(row: ApiGarment, favorite = false): Item {
  return {
    id: String(row.id),
    name: row.name,
    category: row.category_name || "",
    color: row.color || "",
    season: row.season || "",
    description: row.description || "",
    image: row.image_url || "",
    favorite,
    createdAt: row.created_at || new Date().toISOString(),
    status: row.moderation_status || "pending"
  };
}

async function wardrobeRequest(path = "", options: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${WARDROBE_API}${path}`, {
    ...options,
    headers
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Ошибка запроса (${response.status})`);
  }
  return data;
}

type Lang = "ru" | "tj" | "en";

type Item = {
  id: string;
  name: string;
  category: string;
  color: string;
  season: string;
  description: string;
  image: string;
  favorite: boolean;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
};

type Outfit = {
  id: string;
  name: string;
  items: string[];
  date: string;
};

type Plan = {
  id: string;
  date: string;
  outfitId: string;
};

type Store = {
  items: Item[];
  outfits: Outfit[];
  plans: Plan[];
  language: Lang;
};

const KEY = "atlas_student_project_v2";
const dict = {
  ru: {
    administrator: "Администратор",
    personalSpace: "ЛИЧНОЕ ПРОСТРАНСТВО",
    yourCloset: "ВАШ ГАРДЕРОБ",
    overview: "Главная",
    wardrobe: "Мой гардероб",
    outfits: "Мои образы",
    calendar: "Календарь",
    favorites: "Избранное",
    admin: "Панель администратора",
    sections: "МЕНЮ",
    guest: "Пользователь",
    search: "Поиск по гардеробу…",
    welcome: "Ваш гардероб — ваш стиль",
    welcomeSub: "Храните вещи, собирайте комплекты и планируйте образы на каждый день.",
    add: "Добавить вещь",
    allItems: "Все вещи",
    recent: "Недавно добавленные",
    total: "ВЕЩЕЙ В ГАРДЕРОБЕ",
    fav: "В ИЗБРАННОМ",
    looks: "СОЗДАНО ОБРАЗОВ",
    saved: "Сохранено на этом устройстве",
    favoritesSub: "Вещи, которые вам особенно нравятся.",
    wardrobeSub: "Добавляйте и упорядочивайте личные вещи.",
    outfitsSub: "Собирайте комплекты из вещей своего гардероба.",
    calendarSub: "Назначайте сохранённые образы на конкретные дни.",
    name: "Название",
    category: "Категория",
    color: "Цвет",
    season: "Сезон",
    photo: "Фотография вещи",
    description: "Описание",
    choosePhoto: "Выбрать фотографию",
    photoHint: "JPG, PNG или WEBP. Максимальный размер — 3 МБ.",
    save: "Сохранить",
    cancel: "Отмена",
    edit: "Редактировать вещь",
    addItem: "Новая вещь",
    top: "Верх",
    bottom: "Низ",
    dress: "Платье",
    shoes: "Обувь",
    outer: "Верхняя одежда",
    accessory: "Аксессуар",
    allSeason: "Всесезонный",
    spring: "Весна",
    summer: "Лето",
    autumn: "Осень",
    winter: "Зима",
    namePlaceholder: "Например, белая рубашка",
    colorPlaceholder: "Например, бежевый",
    descPlaceholder: "Дополнительная информация…",
    empty: "Пока здесь ничего нет",
    emptySub: "Добавьте первую вещь, чтобы начать собирать гардероб.",
    deleteConfirm: "Удалить эту вещь?",
    added: "Вещь добавлена на проверку администратору",
    updated: "Изменения сохранены",
    deleted: "Вещь удалена",
    badFile: "Выберите изображение JPG, PNG или WEBP размером до 3 МБ.",
    moderation: "Модерация фотографий",
    moderationSub: "Проверяйте новые фотографии перед публикацией в общем каталоге.",
    pending: "Ожидает проверки",
    approved: "Одобрено",
    rejected: "Отклонено",
    approve: "Одобрить",
    reject: "Отклонить",
    noPending: "Нет фотографий на проверке.",
    adminIntro: "Управление контентом и проверка пользовательских фотографий.",
    usersItems: "Всего вещей",
    pendingCount: "На проверке",
    outfitsCount: "Образы",
    outfitName: "Название образа",
    outfitPlaceholder: "Например, повседневный образ",
    selectItems: "Выберите вещи",
    saveOutfit: "Сохранить образ",
    savedOutfits: "Сохранённые образы",
    noOutfits: "Пока нет сохранённых образов.",
    monthNames: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
    week: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    planned: "Образ на выбранную дату",
    chooseOutfit: "Выберите образ",
    addToDate: "Запланировать",
    noPlans: "На эту дату пока ничего не запланировано.",
    planSaved: "Образ добавлен в календарь",
    today: "Сегодня",
    roleNote: "Демонстрационное переключение ролей для учебного проекта. Это не система реальной авторизации.",
    imageSafety: "Файлы проверяются по типу и размеру, а новые фотографии поступают на ручную проверку. Автоматическое распознавание содержания не реализовано.",
    removePlan: "Убрать из календаря",
    language: "Язык",
    noImage: "Без фотографии",
    adminOnly: "Этот раздел доступен администратору.",
    profile: "Личный профиль",
    signOut: "Выйти из аккаунта"
  },
  tj: {
    administrator: "Маъмур",
    personalSpace: "ФАЗОИ ШАХСӢ",
    yourCloset: "ҶЕВОНИ ШУМО",
    overview: "Саҳифаи асосӣ",
    wardrobe: "Ҷевони ман",
    outfits: "Тарҳҳои ман",
    calendar: "Тақвим",
    favorites: "Маҳбуб",
    admin: "Панели маъмур",
    sections: "МЕНЮ",
    guest: "Истифодабаранда",
    search: "Ҷустуҷӯ дар ҷевон…",
    welcome: "Ҷевони шумо — услуби шумо",
    welcomeSub: "Либосҳоро нигоҳ доред, маҷмӯа созед ва намуди ҳаррӯзаро ба нақша гиред.",
    add: "Иловаи либос",
    allItems: "Ҳамаи либосҳо",
    recent: "Либосҳои охирин",
    total: "ЛИБОС ДАР ҶЕВОН",
    fav: "ДАР МАҲБУБ",
    looks: "ТАРҲҲОИ СОХТАШУДА",
    saved: "Дар ин дастгоҳ нигоҳ дошта шудааст",
    favoritesSub: "Либосҳое, ки ба шумо писанданд.",
    wardrobeSub: "Либосҳои шахсии худро илова ва тартиб диҳед.",
    outfitsSub: "Аз либосҳои ҷевони худ маҷмӯа созед.",
    calendarSub: "Тарҳҳои нигоҳдоштаро ба рӯзҳои муайян таъин кунед.",
    name: "Ном",
    category: "Категория",
    color: "Ранг",
    season: "Фасл",
    photo: "Акси либос",
    description: "Тавсиф",
    choosePhoto: "Интихоби акс",
    photoHint: "JPG, PNG ё WEBP. Андозаи ҳадди аксар — 3 МБ.",
    save: "Нигоҳ доштан",
    cancel: "Бекор кардан",
    edit: "Таҳрири либос",
    addItem: "Либоси нав",
    top: "Болопӯш",
    bottom: "Поён",
    dress: "Курта",
    shoes: "Пойафзол",
    outer: "Либоси гарм",
    accessory: "Лавозимот",
    allSeason: "Ҳама фаслҳо",
    spring: "Баҳор",
    summer: "Тобистон",
    autumn: "Тирамоҳ",
    winter: "Зимистон",
    namePlaceholder: "Масалан, куртаи сафед",
    colorPlaceholder: "Масалан, беж",
    descPlaceholder: "Маълумоти иловагӣ…",
    empty: "Ҳоло чизе нест",
    emptySub: "Барои оғоз либоси аввалро илова кунед.",
    deleteConfirm: "Ин либосро нест кунед?",
    added: "Либос барои санҷиши маъмур фиристода шуд",
    updated: "Тағйирот нигоҳ дошта шуд",
    deleted: "Либос нест карда шуд",
    badFile: "Акси JPG, PNG ё WEBP то 3 МБ интихоб кунед.",
    moderation: "Санҷиши аксҳо",
    moderationSub: "Пеш аз нашр аксҳои нави истифодабарандагонро санҷед.",
    pending: "Дар интизори санҷиш",
    approved: "Тасдиқ шуд",
    rejected: "Рад шуд",
    approve: "Тасдиқ кардан",
    reject: "Рад кардан",
    noPending: "Акси интизори санҷиш нест.",
    adminIntro: "Идоракунии мундариҷа ва санҷиши аксҳои истифодабарандагон.",
    usersItems: "Ҳамаи либосҳо",
    pendingCount: "Дар санҷиш",
    outfitsCount: "Тарҳҳо",
    outfitName: "Номи тарҳ",
    outfitPlaceholder: "Масалан, тарҳи ҳаррӯза",
    selectItems: "Либосҳоро интихоб кунед",
    saveOutfit: "Нигоҳ доштани тарҳ",
    savedOutfits: "Тарҳҳои нигоҳдошташуда",
    noOutfits: "Ҳоло тарҳи нигоҳдошташуда нест.",
    monthNames: ["Январ", "Феврал", "Март", "Апрел", "Май", "Июн", "Июл", "Август", "Сентябр", "Октябр", "Ноябр", "Декабр"],
    week: ["Дш", "Сш", "Чш", "Пш", "Ҷм", "Шб", "Як"],
    planned: "Тарҳ барои санаи интихобшуда",
    chooseOutfit: "Тарҳро интихоб кунед",
    addToDate: "Ба нақша гирифтан",
    noPlans: "Барои ин сана ҳоло тарҳ нест.",
    planSaved: "Тарҳ ба тақвим илова шуд",
    today: "Имрӯз",
    roleNote: "Иваз кардани нақшҳо барои лоиҳаи таълимӣ аст. Ин низоми воқеии воридшавӣ нест.",
    imageSafety: "Файлҳо аз рӯи намуд ва андоза санҷида мешаванд ва аксҳои нав ба санҷиши дастӣ фиристода мешаванд. Шинохти автоматии муҳтаво амалӣ нашудааст.",
    removePlan: "Аз тақвим хориҷ кардан",
    language: "Забон",
    noImage: "Бе акс",
    adminOnly: "Ин бахш танҳо барои маъмур дастрас аст.",
    profile: "Профили шахсӣ",
    signOut: "Баромадан аз ҳисоб"
  },
  en: {
    administrator: "Administrator",
    personalSpace: "PERSONAL SPACE",
    yourCloset: "YOUR WARDROBE",
    overview: "Overview",
    wardrobe: "My wardrobe",
    outfits: "My outfits",
    calendar: "Calendar",
    favorites: "Favorites",
    admin: "Admin panel",
    sections: "MENU",
    guest: "User",
    search: "Search wardrobe…",
    welcome: "Your wardrobe, your style",
    welcomeSub: "Keep your pieces, build outfits and plan what to wear every day.",
    add: "Add item",
    allItems: "All items",
    recent: "Recently added",
    total: "WARDROBE ITEMS",
    fav: "FAVORITES",
    looks: "OUTFITS CREATED",
    saved: "Saved on this device",
    favoritesSub: "Pieces you love most.",
    wardrobeSub: "Add and organize your personal clothing.",
    outfitsSub: "Build combinations from your wardrobe.",
    calendarSub: "Schedule saved outfits for specific days.",
    name: "Name",
    category: "Category",
    color: "Color",
    season: "Season",
    photo: "Item photo",
    description: "Description",
    choosePhoto: "Choose photo",
    photoHint: "JPG, PNG or WEBP. Maximum size — 3 MB.",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit item",
    addItem: "New item",
    top: "Tops",
    bottom: "Bottoms",
    dress: "Dresses",
    shoes: "Shoes",
    outer: "Outerwear",
    accessory: "Accessories",
    allSeason: "All seasons",
    spring: "Spring",
    summer: "Summer",
    autumn: "Autumn",
    winter: "Winter",
    namePlaceholder: "For example, white shirt",
    colorPlaceholder: "For example, beige",
    descPlaceholder: "Additional details…",
    empty: "Nothing here yet",
    emptySub: "Add your first item to start building your wardrobe.",
    deleteConfirm: "Delete this item?",
    added: "Item submitted for admin review",
    updated: "Changes saved",
    deleted: "Item deleted",
    badFile: "Choose a JPG, PNG or WEBP image up to 3 MB.",
    moderation: "Photo moderation",
    moderationSub: "Review new user photos before publishing them.",
    pending: "Pending review",
    approved: "Approved",
    rejected: "Rejected",
    approve: "Approve",
    reject: "Reject",
    noPending: "No photos are waiting for review.",
    adminIntro: "Manage content and review user-submitted photos.",
    usersItems: "Total items",
    pendingCount: "Pending review",
    outfitsCount: "Outfits",
    outfitName: "Outfit name",
    outfitPlaceholder: "For example, everyday outfit",
    selectItems: "Select items",
    saveOutfit: "Save outfit",
    savedOutfits: "Saved outfits",
    noOutfits: "No saved outfits yet.",
    monthNames: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    planned: "Outfit for selected date",
    chooseOutfit: "Choose outfit",
    addToDate: "Schedule",
    noPlans: "Nothing is scheduled for this date yet.",
    planSaved: "Outfit added to calendar",
    today: "Today",
    roleNote: "Role switching is a demonstration feature for this student project. It is not real authentication.",
    imageSafety: "Files are checked by type and size, and new photos are sent for manual review. Automatic content recognition is not implemented.",
    removePlan: "Remove from calendar",
    language: "Language",
    noImage: "No photo",
    adminOnly: "This section is available to administrators only.",
    profile: "Personal profile",
    signOut: "Sign out"
  }
};
const seed: Store = {
  language: "ru",
  items: [],
  outfits: [],
  plans: []
};

function readStore(accountId = "guest"): Store {
  try {
    const raw = localStorage.getItem(`${KEY}_${accountId}`);

    if (!raw) return seed;

    const value = JSON.parse(raw);

    return {
      ...seed,
      ...value,
      items: (value.items || []).map((item: Item) => ({
        ...item,
        status: item.status || "approved"
      })),
      plans: value.plans || []
    };
  } catch {
    return seed;
  }
}

function AppContent() {
  const { user, logout } = useAuth();
  const accountId = user?.id ?? "guest";

  const [store, setStore] = useState<Store>(() => readStore(accountId));
  const [page, setPage] = useLocation();
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<Item | null>(null);
  const [notice, setNotice] = useState("");
  const admin = user?.role === "admin";

  const [outfitName, setOutfitName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [photo, setPhoto] = useState("");
  const [month, setMonth] = useState(() => new Date());
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10));
  const [planOutfit, setPlanOutfit] = useState("");

  const t = dict[store.language];
  const [moderationItems, setModerationItems] = useState<Item[]>([]);
  const [loadingWardrobe, setLoadingWardrobe] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadWardrobe() {
      setLoadingWardrobe(true);
      try {
        const data = await wardrobeRequest();
        if (cancelled) return;
        const previous = readStore(accountId).items;
        const favorites = new Map(previous.map(item => [item.id, item.favorite]));
        const items = (data.items || []).map((row: ApiGarment) =>
          mapGarment(row, favorites.get(String(row.id)) || false)
        );
        setStore(current => ({ ...current, items }));
      } catch (error) {
        if (!cancelled) toastError(error);
      } finally {
        if (!cancelled) setLoadingWardrobe(false);
      }
    }
    loadWardrobe();
    return () => { cancelled = true; };
  }, [accountId]);

  useEffect(() => {
    if (!admin) {
      setModerationItems([]);
      return;
    }
    let cancelled = false;
    wardrobeRequest("/admin/pending")
      .then(data => {
        if (!cancelled) setModerationItems((data.items || []).map((row: ApiGarment) => mapGarment(row)));
      })
      .catch(error => {
        if (!cancelled) toastError(error);
      });
    return () => { cancelled = true; };
  }, [admin]);

  function toastError(error: unknown) {
    const message = error instanceof Error ? error.message : "Не удалось выполнить запрос";
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4000);
  }

  useEffect(() => {
    localStorage.setItem(`${KEY}_${accountId}`, JSON.stringify(store));
  }, [store, accountId]);

  const toast = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  const approved = store.items.filter(item => item.status === "approved");

  const visible = useMemo(
    () =>
      approved.filter(
        item =>
          (page !== "/favorites" || item.favorite) &&
          `${item.name} ${item.category} ${item.color}`
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [approved, page, query]
  );

  const nav = [
    ["/", t.overview, Sparkles],
    ["/wardrobe", t.wardrobe, Shirt],
    ["/outfits", t.outfits, WandSparkles],
    ["/calendar", t.calendar, CalendarDays],
    ["/favorites", t.favorites, Heart],
    ...(admin ? [["/admin", t.admin, Shield] as const] : [])
  ] as const;

  function toggleFavorite(id: string) {
    setStore(store => ({
      ...store,
      items: store.items.map(item =>
        item.id === id
          ? { ...item, favorite: !item.favorite }
          : item
      )
    }));
  }

  async function removeItem(id: string) {
    if (!confirm(t.deleteConfirm)) return;
    try {
      await wardrobeRequest(`/${encodeURIComponent(id)}`, { method: "DELETE" });
      setStore(current => ({
        ...current,
        items: current.items.filter(item => item.id !== id),
        outfits: current.outfits.map(outfit => ({
          ...outfit,
          items: outfit.items.filter(itemId => itemId !== id)
        }))
      }));
      setModerationItems(current => current.filter(item => item.id !== id));
      toast(t.deleted);
    } catch (error) {
      toastError(error);
    }
  }

  async function handlePhoto(file?: File) {
    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 3 * 1024 * 1024
    ) {
      toast(t.badFile);
      return;
    }

    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    setPhoto(data);
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || "").trim(),
      category_name: String(form.get("category") || ""),
      color: String(form.get("color") || ""),
      season: String(form.get("season") || ""),
      description: String(form.get("description") || ""),
      image_url: photo || edit?.image || ""
    };

    try {
      const data = await wardrobeRequest(edit ? `/${encodeURIComponent(edit.id)}` : "", {
        method: edit ? "PUT" : "POST",
        body: JSON.stringify(payload)
      });
      const savedItem = mapGarment(data.item, edit?.favorite || false);
      setStore(current => ({
        ...current,
        items: edit
          ? current.items.map(oldItem => oldItem.id === edit.id ? savedItem : oldItem)
          : [savedItem, ...current.items]
      }));
      setModal(false);
      setEdit(null);
      setPhoto("");
      toast(edit ? t.updated : t.added);
    } catch (error) {
      toastError(error);
    }
  }

  function openEditor(item: Item | null) {
    setEdit(item);
    setPhoto(item?.image || "");
    setModal(true);
  }

  function saveOutfit() {
    if (!outfitName.trim() || !selected.length) {
      toast(t.selectItems);
      return;
    }

    setStore(store => ({
      ...store,
      outfits: [
        {
          id: crypto.randomUUID(),
          name: outfitName.trim(),
          items: selected,
          date: ""
        },
        ...store.outfits
      ]
    }));

    setOutfitName("");
    setSelected([]);
    toast(t.updated);
  }

  async function moderate(id: string, status: "approved" | "rejected") {
    try {
      await wardrobeRequest(`/${encodeURIComponent(id)}/moderation`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      setModerationItems(current => current.filter(item => item.id !== id));
      toast(status === "approved" ? t.approved : t.rejected);
    } catch (error) {
      toastError(error);
    }
  }

  const title = nav.find(item => item[0] === page)?.[1] || t.overview;

  return (
    <div className="shell">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="brandmark">
          <div className="brand-icon">✳</div>
          <div>
            <strong>ATLAS</strong>
            <small>VIRTUAL WARDROBE</small>
          </div>
          <button
            className="icon-btn mobile-close"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>

        <p className="nav-label">{t.sections}</p>

        <nav>
          {nav.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className={`nav-link ${page === href ? "active" : ""}`}
              onClick={() => setMobile(false)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="user-mini">
            <div className="avatar">
              {(user?.name || "?").slice(0, 1).toUpperCase()}
            </div>
            <div className="user-meta">
              <b>{user?.name || t.guest}</b>
              <span>{user?.email || ""}</span>
            </div>
          </div>

          {admin && (
            <div className="role-switch">
              <Shield size={15} />
              {t.administrator}
            </div>
          )}

          <button className="role-switch" onClick={logout}>
            {t.signOut}
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>

          <div className="crumb">
            <span>ATLAS</span> / <b>{title}</b>
          </div>

          <div className="top-actions">
            <div className="profile-top">
              <span className="avatar">
                {(user?.name || "?").slice(0, 1).toUpperCase()}
              </span>
              <span>{user?.name || t.guest}</span>
            </div>

            {page !== "/calendar" && page !== "/admin" && (
              <label className="search">
                <Search size={15} />
                <input
                  placeholder={t.search}
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                />
              </label>
            )}

            <Languages size={16} />

            <select
              className="language-select"
              aria-label={t.language}
              value={store.language}
              onChange={event =>
                setStore(store => ({
                  ...store,
                  language: event.target.value as Lang
                }))
              }
            >
              <option value="ru">Русский</option>
              <option value="tj">Тоҷикӣ</option>
              <option value="en">English</option>
            </select>
          </div>
        </header>

        <section className="content">
          <Switch>
            <Route path="/">
              <div className="welcome-line">
                <div>
                  <p className="eyebrow">{t.personalSpace}</p>
                  <h1>{t.welcome}</h1>
                  <p className="muted">{t.welcomeSub}</p>
                </div>

                <button
                  className="primary"
                  onClick={() => openEditor(null)}
                >
                  <Plus size={16} />
                  {t.add}
                </button>
              </div>

              <div className="hero-panel">
                <div>
                  <span className="mini-eyebrow">ATLAS</span>
                  <h2>{t.welcome}</h2>
                  <p>{t.welcomeSub}</p>
                  <Link href="/wardrobe">{t.allItems} →</Link>
                </div>
                <div className="hero-rosette">✳</div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span>{t.total}</span>
                  <strong>{approved.length}</strong>
                  <small>{t.saved}</small>
                </div>

                <div className="stat-card">
                  <span>{t.fav}</span>
                  <strong>
                    {approved.filter(item => item.favorite).length}
                  </strong>
                  <small>{t.favorites}</small>
                </div>

                <div className="stat-card">
                  <span>{t.looks}</span>
                  <strong>{store.outfits.length}</strong>
                  <small>{t.savedOutfits}</small>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <p className="eyebrow">{t.yourCloset}</p>
                  <h2>{t.recent}</h2>
                </div>
                <Link href="/wardrobe">{t.allItems} →</Link>
              </div>

              <ItemGrid
                items={approved.slice(0, 4)}
                t={t}
                onEdit={openEditor}
                onDelete={removeItem}
                onFavorite={toggleFavorite}
              />
            </Route>

            <Route path="/wardrobe">
              {loadingWardrobe ? <div className="empty-panel"><p>Загрузка гардероба...</p></div> : <>
              <Heading
                title={t.wardrobe}
                subtitle={t.wardrobeSub}
                action={() => openEditor(null)}
                actionLabel={t.add}
              />
              <ItemGrid
                items={visible}
                t={t}
                onEdit={openEditor}
                onDelete={removeItem}
                onFavorite={toggleFavorite}
              />
              </>}
            </Route>

            <Route path="/favorites">
              <Heading
                title={t.favorites}
                subtitle={t.favoritesSub}
              />
              <ItemGrid
                items={visible}
                t={t}
                onEdit={openEditor}
                onDelete={removeItem}
                onFavorite={toggleFavorite}
              />
            </Route>

            <Route path="/outfits">
              <Heading
                title={t.outfits}
                subtitle={t.outfitsSub}
              />

              <div className="builder">
                <label>
                  {t.outfitName}
                  <input
                    value={outfitName}
                    onChange={event => setOutfitName(event.target.value)}
                    placeholder={t.outfitPlaceholder}
                  />
                </label>

                <h3>{t.selectItems}</h3>

                <div className="builder-items">
                  {approved.map(item => (
                    <label
                      key={item.id}
                      className="builder-choice"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(item.id)}
                        onChange={event =>
                          setSelected(current =>
                            event.target.checked
                              ? [...current, item.id]
                              : current.filter(id => id !== item.id)
                          )
                        }
                      />
                      <span>{item.name}</span>
                    </label>
                  ))}
                </div>

                <button className="primary" onClick={saveOutfit}>
                  {t.saveOutfit}
                </button>
              </div>

              <div className="section-heading">
                <h2>{t.savedOutfits}</h2>
              </div>

              {store.outfits.length ? (
                <div className="heritage-grid">
                  {store.outfits.map(outfit => (
                    <article className="heritage-card" key={outfit.id}>
                      <div>
                        <h3>{outfit.name}</h3>
                        <p>
                          {outfit.items
                            .map(id => store.items.find(item => item.id === id)?.name)
                            .filter(Boolean)
                            .join(" · ")}
                        </p>

                        <button
                          className="text-button"
                          onClick={() =>
                            setStore(store => ({
                              ...store,
                              outfits: store.outfits.filter(
                                item => item.id !== outfit.id
                              ),
                              plans: store.plans.filter(
                                plan => plan.outfitId !== outfit.id
                              )
                            }))
                          }
                        >
                          <Trash2 size={14} />
                          {t.removePlan}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty t={t} />
              )}
            </Route>

            <Route path="/calendar">
              <Heading
                title={t.calendar}
                subtitle={t.calendarSub}
              />

              <CalendarView
                month={month}
                setMonth={setMonth}
                day={day}
                setDay={setDay}
                store={store}
                t={t}
                planOutfit={planOutfit}
                setPlanOutfit={setPlanOutfit}
                onPlan={() => {
                  if (!planOutfit) {
                    toast(t.chooseOutfit);
                    return;
                  }

                  setStore(store => ({
                    ...store,
                    plans: [
                      ...store.plans.filter(
                        plan =>
                          !(
                            plan.date === day &&
                            plan.outfitId === planOutfit
                          )
                      ),
                      {
                        id: crypto.randomUUID(),
                        date: day,
                        outfitId: planOutfit
                      }
                    ]
                  }));

                  toast(t.planSaved);
                }}
                onRemove={id =>
                  setStore(store => ({
                    ...store,
                    plans: store.plans.filter(plan => plan.id !== id)
                  }))
                }
              />
            </Route>

            <Route path="/admin">
              {admin ? (
                <>
                  <Heading
                    title={t.admin}
                    subtitle={t.adminIntro}
                  />

                  <div className="stats-grid">
                    <div className="stat-card">
                      <span>{t.usersItems}</span>
                      <strong>{store.items.length}</strong>
                    </div>

                    <div className="stat-card">
                      <span>{t.pendingCount}</span>
                      <strong>
                        {moderationItems.length}
                      </strong>
                    </div>

                    <div className="stat-card">
                      <span>{t.outfitsCount}</span>
                      <strong>{store.outfits.length}</strong>
                    </div>
                  </div>

                  <div className="admin-card">
                    <h2>{t.moderation}</h2>
                    <p className="muted">{t.moderationSub}</p>

                    <div className="admin-list">
                      {moderationItems.map(item => (
                          <div className="admin-item" key={item.id}>
                            {item.image ? (
                              <img src={item.image} alt={item.name} />
                            ) : (
                              <div className="item-placeholder">
                                <Shirt />
                              </div>
                            )}

                            <div className="grow">
                              <b>{item.name}</b>
                              <p className="hint">
                                {item.category} · {item.color}
                              </p>
                              <span className="status-pill">
                                {t.pending}
                              </span>
                            </div>

                            <div className="admin-actions">
                              <button
                                className="primary"
                                onClick={() => moderate(item.id, "approved")}
                              >
                                <Check size={14} />
                                {t.approve}
                              </button>

                              <button
                                className="role-switch"
                                onClick={() => moderate(item.id, "rejected")}
                              >
                                <Ban size={14} />
                                {t.reject}
                              </button>
                            </div>
                          </div>
                        ))}

                      {moderationItems.length === 0 && (
                        <p className="empty-state">{t.noPending}</p>
                      )}
                    </div>

                    <p className="hint">{t.imageSafety}</p>
                  </div>


                </>
              ) : (
                <div className="empty-panel">
                  <Shield />
                  <h3>{t.adminOnly}</h3>
                </div>
              )}
            </Route>
          </Switch>
        </section>
      </main>

      {modal && (
        <div className="modal-backdrop">
          <form className="item-modal" onSubmit={saveItem}>
            <div className="modal-head">
              <h2>{edit ? t.edit : t.addItem}</h2>

              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setModal(false);
                  setEdit(null);
                  setPhoto("");
                }}
              >
                <X />
              </button>
            </div>

            <label>
              {t.name}
              <input
                name="name"
                required
                maxLength={80}
                defaultValue={edit?.name || ""}
                placeholder={t.namePlaceholder}
              />
            </label>

            <div className="form-grid">
              <label>
                {t.category}
                <select
                  name="category"
                  defaultValue={edit?.category || t.top}
                >
                  {[t.top, t.bottom, t.dress, t.shoes, t.outer, t.accessory].map(
                    item => <option key={item}>{item}</option>
                  )}
                </select>
              </label>

              <label>
                {t.color}
                <input
                  name="color"
                  defaultValue={edit?.color || ""}
                  placeholder={t.colorPlaceholder}
                />
              </label>

              <label>
                {t.season}
                <select
                  name="season"
                  defaultValue={edit?.season || t.allSeason}
                >
                  {[t.allSeason, t.spring, t.summer, t.autumn, t.winter].map(
                    item => <option key={item}>{item}</option>
                  )}
                </select>
              </label>
            </div>

            <label>
              {t.photo}
              <div className="file-picker">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={event => handlePhoto(event.target.files?.[0])}
                />
              </div>

              <span className="hint">{t.photoHint}</span>

              {photo && (
                <img
                  className="photo-preview"
                  src={photo}
                  alt="Preview"
                />
              )}
            </label>

            <label>
              {t.description}
              <textarea
                name="description"
                rows={3}
                defaultValue={edit?.description || ""}
                placeholder={t.descPlaceholder}
              />
            </label>

            <p className="hint">{t.imageSafety}</p>

            <div className="admin-actions">
              <button
                type="button"
                className="role-switch"
                onClick={() => {
                  setModal(false);
                  setEdit(null);
                  setPhoto("");
                }}
              >
                {t.cancel}
              </button>

              <button className="primary wide">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {notice && <div className="toast">{notice}</div>}
    </div>
  );
}

function Heading({
  title,
  subtitle,
  action,
  actionLabel
}: {
  title: string;
  subtitle: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">ATLAS</p>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
      </div>

      {action && (
        <button className="primary" onClick={action}>
          <Plus size={16} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function ItemGrid({
  items,
  onEdit,
  onDelete,
  onFavorite,
  t
}: {
  items: Item[];
  onEdit: (item: Item) => void;
  onDelete: (id: string) => void;
  onFavorite: (id: string) => void;
  t: typeof dict[Lang];
}) {
  return items.length ? (
    <div className="item-grid">
      {items.map(item => (
        <article className="item-card" key={item.id}>
          {item.image ? (
            <img src={item.image} alt={item.name} />
          ) : (
            <div className="item-placeholder">
              <Shirt size={32} />
            </div>
          )}

          <div className="item-info">
            <b>{item.name}</b>
            <span>{item.category} · {item.color || "—"}</span>

            <div className="item-actions">
              <button
                title={t.favorites}
                onClick={() => onFavorite(item.id)}
              >
                <Heart
                  size={15}
                  fill={item.favorite ? "currentColor" : "none"}
                />
              </button>

              <button
                title={t.edit}
                onClick={() => onEdit(item)}
              >
                <Pencil size={15} />
              </button>

              <button
                title={t.removePlan}
                onClick={() => onDelete(item.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <Empty t={t} />
  );
}

function Empty({ t }: { t: typeof dict[Lang] }) {
  return (
    <div className="empty-panel">
      <Shirt />
      <h3>{t.empty}</h3>
      <p>{t.emptySub}</p>
    </div>
  );
}

function CalendarView({
  month,
  setMonth,
  day,
  setDay,
  store,
  t,
  planOutfit,
  setPlanOutfit,
  onPlan,
  onRemove
}: {
  month: Date;
  setMonth: (date: Date) => void;
  day: string;
  setDay: (date: string) => void;
  store: Store;
  t: typeof dict[Lang];
  planOutfit: string;
  setPlanOutfit: (id: string) => void;
  onPlan: () => void;
  onRemove: (id: string) => void;
}) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const previousDays = new Date(year, monthIndex, 0).getDate();

  const cells = Array.from({ length: 42 }, (_, index) => {
    const number = index - first + 1;

    if (number < 1) {
      return { d: previousDays + number, month: -1, date: "" };
    }

    if (number > days) {
      return { d: number - days, month: 1, date: "" };
    }

    return {
      d: number,
      month: 0,
      date: `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(number).padStart(2, "0")}`
    };
  });

  const plans = store.plans.filter(plan => plan.date === day);

  return (
    <>
      <div className="calendar-toolbar">
        <button onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}>
          <ChevronLeft size={17} />
        </button>

        <h2>{t.monthNames[monthIndex]} {year}</h2>

        <button onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}>
          <ChevronRight size={17} />
        </button>
      </div>

      <div className="calendar-grid">
        {t.week.map(weekday => (
          <div className="calendar-weekday" key={weekday}>
            {weekday}
          </div>
        ))}

        {cells.map((cell, index) => (
          <button
            key={index}
            className={`calendar-day ${cell.month !== 0 ? "muted" : ""} ${cell.date === day ? "selected" : ""} ${cell.date === new Date().toISOString().slice(0, 10) ? "today" : ""} ${store.plans.some(plan => plan.date === cell.date) ? "has-plan" : ""}`}
            onClick={() => cell.date && setDay(cell.date)}
          >
            <b>{cell.d}</b>

            {store.plans
              .filter(plan => plan.date === cell.date)
              .slice(0, 2)
              .map(plan => (
                <small key={plan.id}>
                  {store.outfits.find(outfit => outfit.id === plan.outfitId)?.name || t.outfits}
                </small>
              ))}
          </button>
        ))}
      </div>

      <div className="calendar-planner">
        <div>
          <h3>{t.planned}</h3>
          <p className="hint">{day}</p>

          {plans.length ? (
            plans.map(plan => (
              <div className="admin-item" key={plan.id}>
                <div className="grow">
                  <b>
                    {store.outfits.find(outfit => outfit.id === plan.outfitId)?.name || "—"}
                  </b>
                  <p className="hint">
                    {store.outfits
                      .find(outfit => outfit.id === plan.outfitId)
                      ?.items
                      .map(id => store.items.find(item => item.id === id)?.name)
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                <button
                  className="role-switch"
                  onClick={() => onRemove(plan.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          ) : (
            <p className="empty-state">{t.noPlans}</p>
          )}
        </div>

        <div>
          <h3>{t.addToDate}</h3>

          <label>
            {t.chooseOutfit}
            <select
              value={planOutfit}
              onChange={event => setPlanOutfit(event.target.value)}
            >
              <option value="">—</option>
              {store.outfits.map(outfit => (
                <option value={outfit.id} key={outfit.id}>
                  {outfit.name}
                </option>
              ))}
            </select>
          </label>

          <button
            className="primary"
            style={{ marginTop: 14 }}
            onClick={onPlan}
          >
            {t.addToDate}
          </button>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-icon">✳</div>
          <h2>ATLAS</h2>
          <p>Загрузка вашего пространства...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <AppContent />;
}