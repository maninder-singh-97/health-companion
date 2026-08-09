# Wellness Tracker 🏥

AI-powered personal health journal. Track your wellness and get AI-powered summaries.

## ✨ Features

- **Health Logging** - Click body parts to log health entries
- **Track Patterns** - Log severity (1-10), triggers, and notes
- **AI Summaries** - Get AI-powered summaries of your wellness data (like ChatGPT for your journal)
- **PDF Export** - Download your wellness summary as PDF
- **Private** - Your data stays yours. No selling, no sharing.
- **Secure** - Firebase authentication + per-user Firestore access rules

## 🛠️ Tech Stack

- **Frontend:** React + Next.js (TypeScript)
- **Backend:** Next.js API Routes
- **Database:** Firebase Firestore
- **Authentication:** Firebase Auth (Email + Google)
- **AI:** Groq (Llama 3.1 8B)
- **PDF:** jsPDF
- **Styling:** Tailwind CSS

## 🚀 Live Demo

[Your Vercel URL here]

## 📖 How to Use

1. **Sign Up** - Email or Google login
2. **Log Entries** - Click body parts on SVG diagram
3. **Add Details** - Enter severity (1-10), type, and description
4. **Track** - Go to Calendar view to see patterns
5. **Generate Summary** - Fill profile → Create Wellness Summary
6. **Export** - Download PDF to keep records

## 🏠 Local Setup

```bash
# Clone repo
git clone https://github.com/maninder-singh-97/health-companion
cd health-companion

# Install dependencies
npm install

# Create .env.local with:
GROQ_API_KEY=your_groq_api_key_here
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_service_account_client_email
FIREBASE_PRIVATE_KEY="your_firebase_service_account_private_key"

# Run dev server
npm run dev

# Open http://localhost:3000
```

Note: the Firebase **client** config (API key, auth domain, etc.) is hardcoded in `app/components/firebase-config.ts` rather than read from env vars — that's intentional, since Firebase web app keys are meant to be public and identify the project, not authenticate it (access control is enforced by Firestore Security Rules, not by keeping this key secret). The four env vars above are the ones that actually matter: `GROQ_API_KEY` for the AI summary, and the three `FIREBASE_*` service-account credentials used server-side to verify sign-in tokens.

## 📱 Features in Detail

### Tracking
- Log health entries for 29+ body parts
- Front/back body view toggle
- Severity scale (1-10)
- Issue types: Skin, Bone, Muscle, Other

### Analysis
- View entries by date in Calendar
- See patterns over time
- Track multiple symptoms
- Identify trends (improving/worsening/stable/insufficient data)

### AI Summaries
- AI-powered wellness summary (like ChatGPT)
- Summarizes patterns from your data
- Conversational, not medical
- Export as PDF

## ⚠️ Disclaimer

This is a personal wellness journal with AI summarization.

- NOT a medical device
- NOT medical advice
- NOT a replacement for healthcare providers
- For personal tracking only

Always consult qualified healthcare providers for health concerns.

## 🔒 Privacy

- ✅ Your data is yours
- ✅ No data selling
- ✅ No third-party sharing
- ✅ Download/delete anytime
- [Full Privacy Policy](./PRIVACY_POLICY.md)

## 📋 Terms

[Full Terms of Service](./TERMS_OF_SERVICE.md)

## 🤝 Contributing

Found a bug? Have ideas? Open an issue or submit a PR!

## 📧 Contact

Questions? Issues? [your-email@example.com]

## 📄 License

MIT License - feel free to use this project

---

Built with ❤️ for personal wellness tracking
