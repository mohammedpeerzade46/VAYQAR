-- Enums
CREATE TYPE reservation_status AS ENUM ('pending', 'approved', 'rejected', 'completed');
CREATE TYPE order_status AS ENUM ('pending_confirmation', 'confirmed', 'preparing', 'completed', 'cancelled');
CREATE TYPE notification_type AS ENUM ('new_order', 'reservation_request', 'admin_alert');
CREATE TYPE analytics_event_type AS ENUM ('page_view', 'menu_item_click', 'add_to_cart', 'remove_from_cart', 'checkout_started', 'whatsapp_redirect', 'reservation_submitted');

-- Admins Table
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Categories Table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Menu Items Table
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    availability BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Orders Table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    special_notes TEXT,
    order_status order_status NOT NULL DEFAULT 'pending_confirmation',
    whatsapp_redirected_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Order Items Table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    item_price DECIMAL(10, 2) NOT NULL,
    item_notes TEXT
);

-- Reservations Table
CREATE TABLE reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    guest_count INTEGER NOT NULL CHECK (guest_count > 0),
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    special_message TEXT,
    reservation_status reservation_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Notifications Table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_type notification_type NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Gallery Images Table
CREATE TABLE gallery_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL,
    image_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Analytics Events Table
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type analytics_event_type NOT NULL,
    page_url TEXT,
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
    session_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Storage Buckets Configuration (Note: Insert statements for buckets)
INSERT INTO storage.buckets (id, name, public) VALUES 
('banner-images', 'banner-images', true),
('hero-images', 'hero-images', true),
('gallery-images', 'gallery-images', true),
('menu-images', 'menu-images', true);

-- Row Level Security (RLS)
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Public read policies for content
CREATE POLICY "Public read access for categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read access for menu_items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public read access for gallery_images" ON gallery_images FOR SELECT USING (true);
CREATE POLICY "Public can insert orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can insert order_items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can insert reservations" ON reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can insert analytics_events" ON analytics_events FOR INSERT WITH CHECK (true);

-- Admin full access policies
CREATE POLICY "Admins have full access to admins" ON admins FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to categories" ON categories FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to menu_items" ON menu_items FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to orders" ON orders FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to order_items" ON order_items FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to reservations" ON reservations FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to notifications" ON notifications FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to gallery_images" ON gallery_images FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
CREATE POLICY "Admins have full access to analytics_events" ON analytics_events FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));

-- Storage access policies
CREATE POLICY "Public read access to buckets" ON storage.objects FOR SELECT USING (bucket_id IN ('banner-images', 'hero-images', 'gallery-images', 'menu-images'));
CREATE POLICY "Admin write access to buckets" ON storage.objects FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
