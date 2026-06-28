-- Create featured_items table for landing page hero carousel
CREATE TABLE IF NOT EXISTS public.featured_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    image_url TEXT NOT NULL,
    popup_cards JSONB NOT NULL DEFAULT '[]'::jsonb,
    linked_menu_item TEXT,
    is_visible BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.featured_items ENABLE ROW LEVEL SECURITY;

-- Read policy
CREATE POLICY "Public read access for featured_items" ON public.featured_items FOR SELECT USING (true);

-- Admin policy
CREATE POLICY "Admins have full access to featured_items" ON public.featured_items FOR ALL USING (auth.uid() IN (SELECT auth_user_id FROM admins));
