-- 1. Пользователи
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    avatar_url TEXT,
    language VARCHAR(5) NOT NULL DEFAULT 'ru'
        CHECK (language IN ('ru', 'en', 'tg')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Категории одежды
CREATE TABLE IF NOT EXISTS clothing_categories (
    id SERIAL PRIMARY KEY,
    name_ru VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    name_tg VARCHAR(100) NOT NULL
);

-- 3. Вещи пользователя
CREATE TABLE IF NOT EXISTS garments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES clothing_categories(id),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    color VARCHAR(50),
    season VARCHAR(30),
    size VARCHAR(30),
    brand VARCHAR(100),
    moderation_status VARCHAR(20) DEFAULT 'pending'
        CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Образы
CREATE TABLE IF NOT EXISTS outfits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Состав образов
CREATE TABLE IF NOT EXISTS outfit_items (
    outfit_id UUID REFERENCES outfits(id) ON DELETE CASCADE,
    garment_id UUID REFERENCES garments(id) ON DELETE CASCADE,
    PRIMARY KEY (outfit_id, garment_id)
);

-- 6. Календарь образов
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    outfit_id UUID REFERENCES outfits(id) ON DELETE SET NULL,
    event_date DATE NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_garments_user
    ON garments(user_id);

CREATE INDEX IF NOT EXISTS idx_outfits_user
    ON outfits(user_id);

CREATE INDEX IF NOT EXISTS idx_calendar_user_date
    ON calendar_events(user_id, event_date);