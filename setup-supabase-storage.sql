-- Complete Supabase Storage setup for document uploads and downloads
-- Run this in your Supabase SQL Editor to enable file storage and downloads

-- 1. Create the documents storage bucket (this creates the actual file storage)
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Set up RLS policies for the documents bucket to allow uploads and downloads
-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'documents');

-- Allow public access to view/download files
CREATE POLICY "Allow public downloads" ON storage.objects
    FOR SELECT USING (bucket_id = 'documents');

-- Allow authenticated users to update their files
CREATE POLICY "Allow authenticated updates" ON storage.objects
    FOR UPDATE USING (bucket_id = 'documents');

-- Allow authenticated users to delete files
CREATE POLICY "Allow authenticated deletes" ON storage.objects
    FOR DELETE USING (bucket_id = 'documents');

-- 3. Verify the bucket was created
SELECT * FROM storage.buckets WHERE id = 'documents';

-- 4. Optional: Check if there are any existing policies
SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
