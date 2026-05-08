# AWS S3 File Storage

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `@aws-sdk/client-s3`: v3.712.0 (tested)
- `@aws-sdk/s3-request-presigner`: v3.712.0 (tested)

## Overview

AWS S3 provides scalable, durable object storage with advanced features like lifecycle policies, versioning, and cross-region replication.

**Use this when:**
- You need enterprise-grade storage
- You want advanced S3 features
- You're already using AWS
- You need global CDN (CloudFront)

**Skip this if:**
- You want simplicity (use Supabase Storage)
- You're not comfortable with AWS configuration

## Prerequisites

- [ ] AWS account created
- [ ] S3 bucket created
- [ ] IAM user with S3 access
- [ ] Access key and secret key

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/storage/` - New package for S3 client
- `packages/api/src/` - Generate presigned URLs
- `apps/web/src/` - Upload components

**Key decision:** Use presigned URLs for direct client-to-S3 uploads to avoid bandwidth costs and reduce server load.

## Integration Steps

### 1. Create S3 Bucket

**In AWS Console:**
1. Go to S3 > Create bucket
2. Name: `achieveai-uploads`
3. Region: `us-east-1` (or nearest)
4. Block all public access: Enabled
5. Versioning: Optional
6. Create bucket

### 2. Create IAM User

**In AWS Console:**
1. Go to IAM > Users > Create user
2. Name: `achieveai-s3-uploader`
3. Attach policies:
   - `AmazonS3FullAccess` (or create custom policy)
4. Create access key
5. Save access key ID and secret

**Custom policy (recommended):**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::achieveai-uploads/*"
    }
  ]
}
```

### 3. Configure CORS

**In S3 Bucket > Permissions > CORS:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

### 4. Create Storage Package

```bash
mkdir -p packages/storage
cd packages/storage
pnpm init
```

**Install dependencies:**
```bash
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

### 5. Configure Environment Variables

**Add to:** `.env.local`

```bash
AWS_S3_BUCKET=achieveai-uploads
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

### 6. Create S3 Client

**Location:** `packages/storage/src/s3.ts`

```typescript
import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export const BUCKET_NAME = process.env.AWS_S3_BUCKET!;
```

### 7. Create Upload Utilities

**Location:** `packages/storage/src/index.ts`

```typescript
import { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, BUCKET_NAME } from './s3';

export async function generatePresignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn: number = 3600
) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn });
  return url;
}

export async function generatePresignedDownloadUrl(
  key: string,
  expiresIn: number = 3600
) {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn });
  return url;
}

export async function uploadFile(
  key: string,
  file: Buffer,
  contentType: string
) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: file,
    ContentType: contentType,
  });

  await s3Client.send(command);

  return {
    key,
    url: `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
  };
}

export async function deleteFile(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  await s3Client.send(command);
}
```

### 8. Create tRPC Router

**Location:** `packages/api/src/routers/storage.ts`

```typescript
import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { generatePresignedUploadUrl, generatePresignedDownloadUrl } from '@achieveai/storage';

export const storageRouter = router({
  getUploadUrl: protectedProcedure
    .input(
      z.object({
        fileName: z.string(),
        contentType: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const key = `uploads/${ctx.user.id}/${Date.now()}-${input.fileName}`;

      const uploadUrl = await generatePresignedUploadUrl(
        key,
        input.contentType,
        3600
      );

      return {
        uploadUrl,
        key,
      };
    }),

  getDownloadUrl: protectedProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input, ctx }) => {
      // Verify user owns this file
      if (!input.key.startsWith(`uploads/${ctx.user.id}/`)) {
        throw new Error('Unauthorized');
      }

      const downloadUrl = await generatePresignedDownloadUrl(input.key);
      return { downloadUrl };
    }),
});
```

### 9. Create Upload Component

**Location:** `apps/web/src/components/S3Upload.tsx`

```typescript
'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@achieveai/ui';

export function S3Upload() {
  const [uploading, setUploading] = useState(false);
  const [fileKey, setFileKey] = useState<string | null>(null);

  const getUploadUrl = trpc.storage.getUploadUrl.useMutation();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Get presigned URL from backend
      const { uploadUrl, key } = await getUploadUrl.mutateAsync({
        fileName: file.name,
        contentType: file.type,
      });

      // Upload directly to S3
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!response.ok) throw new Error('Upload failed');

      setFileKey(key);
      console.log('File uploaded:', key);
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
      />
      {uploading && <p>Uploading...</p>}
      {fileKey && <p>Uploaded: {fileKey}</p>}
    </div>
  );
}
```

### 10. Set Up CloudFront (Optional CDN)

**In AWS Console:**
1. Go to CloudFront > Create distribution
2. Origin domain: Your S3 bucket
3. Origin access: Origin access control
4. Create distribution

**Update presigned URLs to use CloudFront:**
```typescript
const CDN_DOMAIN = 'https://d123456.cloudfront.net';

export async function generateCdnUrl(key: string) {
  return `${CDN_DOMAIN}/${key}`;
}
```

**See:** [CloudFront with S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DownloadDistS3AndCustomOrigins.html)

## Security Considerations

- [x] Use IAM policies for least privilege
- [x] Block public S3 access
- [x] Use presigned URLs with expiration
- [ ] Validate file types and sizes
- [ ] Scan uploads for malware
- [ ] Enable S3 versioning for recovery
- [ ] Use S3 bucket policies

## Testing Strategy

### Manual Testing

- [ ] Generate presigned upload URL
- [ ] Upload file directly to S3
- [ ] Verify file in S3 bucket
- [ ] Generate presigned download URL
- [ ] Download file

## Common Issues & Solutions

### Issue 1: CORS Errors

**Symptom:** Browser blocks S3 requests

**Solution:** Configure CORS on S3 bucket (step 3)

### Issue 2: Access Denied

**Symptom:** Upload/download fails with 403

**Solution:**
- Check IAM permissions
- Verify presigned URL hasn't expired
- Ensure bucket policy allows operations

### Issue 3: Slow Uploads

**Symptom:** Large files upload slowly

**Solution:** Implement multipart upload for files >100MB

## Monitoring & Observability

**AWS CloudWatch provides:**
- Request metrics
- Error rates
- Storage metrics

**Monitor:**
- Storage costs
- Bandwidth usage
- Request counts
- Error rates

## Performance Considerations

- Use CloudFront CDN for global distribution
- Enable S3 Transfer Acceleration for large files
- Implement multipart upload for files >100MB
- Use appropriate storage class (Standard, IA, Glacier)
- Set lifecycle policies to archive old files

## Rollback Strategy

1. Download files from S3
2. Switch to alternative storage
3. Delete S3 bucket
4. Remove AWS credentials

## References

- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [S3 Presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html)
- [CloudFront](https://docs.aws.amazon.com/cloudfront/)

## Maintenance Notes

**Watch for:**
- AWS SDK updates
- S3 pricing changes
- Security best practices
- New S3 features

**Update this template when:**
- AWS SDK v4 releases
- S3 API changes
- CloudFront integration patterns evolve
