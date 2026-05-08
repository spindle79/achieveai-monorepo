# Supabase Storage

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

- `@supabase/supabase-js`: v2.45.0 (tested)
- `@supabase/ssr`: v0.5.1 (tested)

## Overview

Supabase Storage provides S3-compatible object storage with built-in CDN, image transformations, and Row Level Security (RLS) integration.

**Use this when:**
- You're already using Supabase
- You need simple file uploads
- You want RLS for file access control
- You need image transformations

**Skip this if:**
- You need advanced S3 features
- You're not using Supabase
- You need multi-cloud storage

## Prerequisites

- [ ] Supabase project created
- [ ] Storage bucket created in Supabase Dashboard

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/src/lib/storage/` - Upload utilities
- `packages/api/src/` - Signed URL generation
- `apps/web/src/app/api/upload/` - Upload API route

**Key decision:** Handle uploads from frontend directly to Supabase Storage using signed URLs for security. Backend generates presigned URLs for private files.

## Integration Steps

### 1. Create Storage Bucket

**In Supabase Dashboard:**
1. Go to Storage
2. Click "New Bucket"
3. Name: `uploads`
4. Public: `false` (for private files) or `true` (for public files)
5. Create bucket

### 2. Set Up RLS Policies

**In Supabase SQL Editor:**

```sql
-- Allow authenticated users to upload
CREATE POLICY "Users can upload own files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to read own files
CREATE POLICY "Users can read own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete own files
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'uploads' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

**See:** [Supabase Storage RLS](https://supabase.com/docs/guides/storage/security/access-control)

### 3. Create Upload Utility

**Location:** `apps/web/src/lib/storage/upload.ts`

```typescript
import { createClient } from '@/lib/supabase/client';

export async function uploadFile(
  file: File,
  bucket: string = 'uploads'
) {
  const supabase = createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Create unique file path
  const fileExt = file.name.split('.').pop();
  const fileName = `${user.id}/${Date.now()}.${fileExt}`;

  // Upload file
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw error;

  return {
    path: data.path,
    url: supabase.storage.from(bucket).getPublicUrl(data.path).data.publicUrl,
  };
}

export async function deleteFile(path: string, bucket: string = 'uploads') {
  const supabase = createClient();

  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);

  if (error) throw error;
}
```

### 4. Create Upload Component

**Location:** `apps/web/src/components/FileUpload.tsx`

```typescript
'use client';

import { useState } from 'react';
import { uploadFile } from '@/lib/storage/upload';
import { Button } from '@achieveai/ui';

export function FileUpload() {
  const [uploading, setUploading] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { url } = await uploadFile(file);
      setFileUrl(url);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleUpload}
        disabled={uploading}
        accept="image/*"
      />
      {uploading && <p>Uploading...</p>}
      {fileUrl && <img src={fileUrl} alt="Uploaded file" />}
    </div>
  );
}
```

### 5. Generate Signed URLs (Server-Side)

**Location:** `packages/api/src/routers/storage.ts`

```typescript
import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Server-side only
);

export const storageRouter = router({
  getSignedUrl: protectedProcedure
    .input(z.object({ path: z.string() }))
    .query(async ({ input, ctx }) => {
      const { data, error } = await supabase.storage
        .from('uploads')
        .createSignedUrl(input.path, 3600); // 1 hour expiry

      if (error) throw error;

      return { url: data.signedUrl };
    }),

  createUploadUrl: protectedProcedure
    .input(z.object({
      fileName: z.string(),
      contentType: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const path = `${ctx.user.id}/${Date.now()}-${input.fileName}`;

      const { data, error } = await supabase.storage
        .from('uploads')
        .createSignedUploadUrl(path);

      if (error) throw error;

      return {
        uploadUrl: data.signedUrl,
        path: data.path,
      };
    }),
});
```

### 6. Image Transformations

```typescript
const { data } = supabase.storage
  .from('uploads')
  .getPublicUrl('path/to/image.jpg', {
    transform: {
      width: 400,
      height: 300,
      resize: 'cover',
      quality: 80,
    },
  });

// URL: https://...supabase.co/.../image.jpg?width=400&height=300&resize=cover&quality=80
```

**See:** [Image Transformations](https://supabase.com/docs/guides/storage/serving/image-transformations)

### 7. Direct Upload with Presigned URL

**Frontend:**
```typescript
'use client';

import { trpc } from '@/lib/trpc';

export function DirectUpload() {
  const createUploadUrl = trpc.storage.createUploadUrl.useMutation();

  const handleUpload = async (file: File) => {
    // Get presigned URL from backend
    const { uploadUrl, path } = await createUploadUrl.mutateAsync({
      fileName: file.name,
      contentType: file.type,
    });

    // Upload directly to Supabase
    await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    // File uploaded at `path`
    console.log('Uploaded to:', path);
  };

  return <input type="file" onChange={(e) => handleUpload(e.target.files![0])} />;
}
```

## Security Considerations

- [x] Use RLS policies for access control
- [x] Service role key only on server
- [ ] Validate file types and sizes
- [ ] Scan uploads for malware
- [ ] Set appropriate CORS policies
- [ ] Implement rate limiting

## Testing Strategy

### Manual Testing

- [ ] Upload file through UI
- [ ] Verify file appears in bucket
- [ ] Test RLS policies (try accessing other user's files)
- [ ] Test image transformations
- [ ] Test signed URLs

## Common Issues & Solutions

### Issue 1: "Policy violation"

**Symptom:** Upload fails with RLS error

**Solution:** Ensure RLS policies allow the operation for the authenticated user

### Issue 2: CORS Errors

**Symptom:** Browser blocks upload

**Solution:** Add allowed origins in Supabase Dashboard > Storage > Configuration

### Issue 3: Large File Upload Fails

**Symptom:** Upload times out

**Solution:** Use resumable uploads for files >6MB

## Monitoring & Observability

**Supabase Dashboard provides:**
- Storage usage
- Request metrics
- Bandwidth usage

**Monitor:**
- Storage quota
- Upload success rate
- Bandwidth costs

## Performance Considerations

- Use image transformations to serve optimized images
- Enable caching headers
- Use CDN (built-in with Supabase)
- Implement lazy loading for images

## Rollback Strategy

1. Export files from Supabase Storage
2. Remove upload functionality
3. Switch to alternative storage

## References

- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [Image Transformations](https://supabase.com/docs/guides/storage/serving/image-transformations)
- [Access Control](https://supabase.com/docs/guides/storage/security/access-control)

## Maintenance Notes

**Watch for:**
- Storage quota limits
- Pricing changes
- RLS policy updates

**Update this template when:**
- Supabase Storage API changes
- New transformation features added
