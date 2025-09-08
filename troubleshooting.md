# Troubleshooting Guide

This document contains solutions to common issues encountered during development.

## Environment Variable Issues

### Error: "DATABASE_URL is not set at runtime"

**Problem**: Application throws runtime error about missing DATABASE_URL environment variable.

**Root Cause**: The application architecture mentions database integration for future scalability, but the current implementation doesn't actually use a database. However, some deployment platforms, development tools, or dependencies may expect this environment variable to be present.

**Solution**:
1. Add `DATABASE_URL` to the environment configuration in `src/lib/env.ts`:
   ```typescript
   interface AppEnvironment {
     // ... other properties
     DATABASE_URL: string | undefined
   }
   
   export const env: AppEnvironment = {
     // ... other properties
     DATABASE_URL: process.env.DATABASE_URL, // Optional - for future database integration
   }
   ```

2. Add DATABASE_URL to `.env.example`:
   ```env
   # Database Configuration (Optional - for future database integration)
   # Currently not used, but included to prevent runtime errors
   DATABASE_URL=postgresql://username:password@localhost:5432/claude_buddy
   ```

3. Add DATABASE_URL to your local `.env.local` file with a placeholder value:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/claude_buddy
   ```

**Note**: The DATABASE_URL is currently optional and not used by the application. It's included to prevent runtime errors from deployment platforms or development tools that expect this variable to be present.

**Future Implementation**: When database integration is actually implemented, this placeholder can be replaced with a real database connection string and proper validation can be added.

---

*Last Updated: $(date)*
*Issue Resolved: DATABASE_URL runtime error*
