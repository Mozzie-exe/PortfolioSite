<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/17e3f692-dec9-48e9-9519-7ed687685236

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Admin setup (required after the security update)

Admin sign-in now uses Firebase Authentication. No password lives in the code any more.

1. Firebase Console > Authentication > Sign-in method: enable **Email/Password**.
2. Authentication > Users > **Add user**: create your admin account, then copy its **User UID**.
3. In `firestore.rules`, replace `ADMIN_UID_HERE` with that UID and publish the rules
   (Firestore Database > Rules, paste the file, **Publish**).
4. Optional, only if you deploy the Express API (Vercel): set the `ADMIN_PASSWORD`
   environment variable. Uploads through `/api/upload` need it. See `.env.example`.

Visitors can read games, like them and count downloads. Everything else needs the admin account.
