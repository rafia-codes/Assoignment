# Deployment checklist (Vercel)

1. Create a public GitHub repository and push the project.
2. Import the repository into Vercel.
3. Add environment variables from `.env.example` in Vercel project settings.
4. Create Supabase project and run `supabase/schema.sql`.
5. Set `NEXT_PUBLIC_APP_URL` to the production URL.
6. Deploy and verify the build logs.
7. Test manual calculation, AI intake, fallback with no key, report saving, public report access and email delivery.
8. Run Lighthouse on the deployed mobile page and record actual scores in README.

Do not expose `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY` or `RESEND_API_KEY` to client-side code. Vercel deployment alone does not configure these services.
