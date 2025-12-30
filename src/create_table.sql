-- 1. tags テーブル (外部キー参照されるため先に作成)
CREATE TABLE tags (
    tag_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL
);

-- 2. users テーブル
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    email VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(256) NOT NULL
);

-- 3. logs テーブル
CREATE TABLE logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id),
    event_name VARCHAR(50) NOT NULL,
    place VARCHAR(50),
    seat VARCHAR(50),
    date DATE,
    rating INTEGER CHECK (rating >= 0 AND rating <= 10),
    memo TEXT,
    tags_1 UUID REFERENCES tags(tag_id),
    tags_2 UUID REFERENCES tags(tag_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. photos テーブル
CREATE TABLE photos (
    photo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id),
    log_id UUID NOT NULL REFERENCES logs(log_id),
    file_path TEXT NOT NULL
);

-- 5. application テーブル
CREATE TABLE application (
    app_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id),
    app_date DATE,
    result_date TIMESTAMP WITH TIME ZONE,
    event_date TIMESTAMP WITH TIME ZONE,
    event_name VARCHAR(50),
    amount INTEGER DEFAULT 0,
    pay_flg BOOLEAN DEFAULT FALSE
);