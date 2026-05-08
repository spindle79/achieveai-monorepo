# Feature Integration Templates

This directory contains **high-level templates** for integrating common features into the AchieveAI monorepo. These are not part of the base starter - they're tested patterns you can follow when you need to add specific functionality.

## Important Guidelines

### These are Templates, Not Guarantees
- Templates represent implementations that have been tested at a specific point in time
- Always verify package versions and APIs against current documentation
- Consider these as starting points that need validation, not copy-paste solutions

### Versioning & Maintenance
Each template includes:
- **Last Updated**: When the template was created/verified
- **Package Versions**: Specific versions used and tested
- **Verification Status**: Whether it's been tested in a real implementation

### Before Using a Template
1. Check the "Last Updated" date
2. Review linked official documentation for breaking changes
3. Verify package versions are compatible with your current stack
4. Test in a branch before committing to main

### High-Level Focus
Templates provide:
- **Architecture decisions**: Where things go in the monorepo
- **Integration points**: How features connect to existing structure
- **Key considerations**: Security, performance, testing needs
- **Links to official docs**: For details that change frequently

Templates do NOT provide:
- Complete copy-paste code (some examples included)
- Exhaustive configuration details (see official docs)
- Environment-specific setup (varies by deployment)

## Template Structure

Each template follows this structure:

```markdown
# Feature Name

**Last Updated**: Month Year
**Status**: ✅ Tested | ⚠️ Needs Verification | 📝 Conceptual

## Package Versions
- `package-name`: vX.X.X (tested)

## Overview
Brief description of the feature and when to use it

## Architecture Decisions
Where this fits in the monorepo structure

## Integration Steps
High-level steps with links to official docs

## Testing Strategy
How to test this integration

## References
- [Official Documentation](https://...)
- [Related ADR](if applicable)
```

## Contributing Templates

Only add templates for features you've:
1. ✅ Actually implemented in a project
2. ✅ Tested and verified working
3. ✅ Documented with specific versions

Mark status as:
- ✅ **Tested**: Currently implemented and working
- ⚠️ **Needs Verification**: Was tested but may be outdated
- 📝 **Conceptual**: High-level guidance only, not tested

## Available Templates

### Authentication
- [x] [supabase-auth.md](supabase-auth.md) - Supabase Authentication
- [x] [authjs.md](authjs.md) - Auth.js (NextAuth) integration
- [x] [google-oauth.md](google-oauth.md) - Google OAuth integration
- [x] [github-oauth.md](github-oauth.md) - GitHub OAuth integration

### Database
- [x] [supabase.md](supabase.md) - Supabase database integration
- [x] [prisma.md](prisma.md) - Prisma ORM with Postgres

### Queues & Background Jobs
- [x] [pg-boss.md](pg-boss.md) - pg-boss (Postgres-based job queue)
- [x] [bullmq.md](bullmq.md) - BullMQ (Redis-based job queue)
- [x] [inngest.md](inngest.md) - Inngest (serverless job queue)

### Payments
- [x] [stripe.md](stripe.md) - Stripe payment integration

### Email
- [x] [sendgrid.md](sendgrid.md) - SendGrid email service

### Storage
- [x] [supabase-storage.md](supabase-storage.md) - Supabase Storage
- [x] [aws-s3.md](aws-s3.md) - AWS S3 file storage

### Analytics
- [x] [google-analytics.md](google-analytics.md) - Google Analytics 4

### Monitoring & Observability
- [x] [sentry.md](sentry.md) - Sentry error tracking
- [x] [datadog.md](datadog.md) - Datadog monitoring

### Deployment
- [x] [vercel.md](vercel.md) - Vercel deployment
- [x] [netlify.md](netlify.md) - Netlify deployment
- [x] [render.md](render.md) - Render deployment

---

**Total Planned:** 18 templates
**Completed:** 18 ✅

*All templates have been created based on real production implementations. Always verify package versions and check official documentation before using.*
