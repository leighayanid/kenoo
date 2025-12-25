# Keno

> Free messaging and calls for friends and family. Simple, reliable, and private.

Keno is a modern, real-time communication platform built with Nuxt 4, featuring end-to-end encryption, video calling, and AI-powered features. Designed with a clean, minimal interface inspired by Google Meet and Claude Code.

## ✨ Features

### Core Communication
- **Instant Messaging** - Real-time chat with typing indicators, read receipts, and reactions
- **Voice & Video Calls** - HD quality calls with up to 50 participants
- **Group Chats** - Create groups with up to 300 members
- **Video Conferencing** - Start instant meetings or generate shareable invite links

### Privacy & Security
- **End-to-End Encryption** - All messages and calls are encrypted
- **Private by Default** - Your conversations stay between you and your contacts
- **Self-Hosted** - Full control over your data

### Smart Features
- **AI Translation** - Translate messages in real-time
- **Smart Replies** - AI-powered quick response suggestions
- **Message Summaries** - Automatic conversation summaries
- **Transcription** - Audio and video call transcription

### Additional Features
- **Contact Management** - Add, organize, and manage your contacts
- **Presence Indicators** - See who's online and active
- **Cross-Platform** - Works seamlessly across devices
- **Dark Mode** - Full dark mode support

## 🚀 Tech Stack

**Frontend**
- [Nuxt 4](https://nuxt.com/) - Vue 3 framework with SSR
- [Nuxt UI](https://ui.nuxt.com/) - Beautiful UI components
- [Pinia](https://pinia.vuejs.org/) - State management
- [VueUse](https://vueuse.org/) - Composition utilities
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS

**Backend**
- [Nitro](https://nitro.unjs.io/) - Server engine
- [Prisma](https://www.prisma.io/) - Database ORM
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Socket.IO](https://socket.io/) - Real-time communication

**Authentication**
- JWT (JSON Web Tokens)
- Refresh token rotation
- Device session tracking

**AI Services**
- [Anthropic Claude](https://www.anthropic.com/) - AI features
- [OpenAI](https://openai.com/) - Transcription

**Video/Audio**
- WebRTC - Peer-to-peer video/audio calls
- STUN/TURN servers for NAT traversal

## 📦 Installation

### Prerequisites

- Node.js 18+
- PostgreSQL database
- pnpm (recommended) or npm

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/keno"

# JWT Secrets
JWT_SECRET="your-secret-key-change-in-production"
JWT_REFRESH_SECRET="your-refresh-secret-change-in-production"

# AI Services (Optional)
OPENAI_API_KEY=""
ANTHROPIC_API_KEY=""

# App Settings
NUXT_PUBLIC_APP_NAME="Keno"
SOCKET_URL="http://localhost:3000"
```

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nexuschat
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Setup database**
   ```bash
   pnpm db:push
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   ```
   http://localhost:3000
   ```

## 🏗️ Project Structure

```
nexuschat/
├── app/                    # Nuxt 4 app directory
│   ├── components/         # Vue components
│   │   ├── IncomingCallModal.vue
│   │   ├── PresenceIndicator.vue
│   │   └── KenoLogo.vue
│   ├── composables/        # Composables
│   │   ├── useAuth.ts
│   │   ├── useSocket.ts
│   │   ├── useWebRTC.ts
│   │   └── useAI.ts
│   ├── layouts/            # Layouts
│   │   ├── default.vue
│   │   ├── auth.vue
│   │   └── call.vue
│   ├── modules/            # Nuxt modules
│   │   └── socket.io/      # Socket.IO server module
│   ├── pages/              # Routes
│   │   ├── index.vue       # Landing page
│   │   ├── chats.vue       # Dashboard (Google Meet style)
│   │   ├── auth/           # Authentication pages
│   │   ├── call/           # Video call pages
│   │   ├── contacts.vue    # Contact management
│   │   └── settings.vue    # Settings
│   └── stores/             # Pinia stores
│       ├── auth.ts
│       ├── chat.ts
│       ├── contacts.ts
│       └── call.ts
├── server/
│   ├── api/                # API routes
│   │   ├── auth/           # Authentication
│   │   ├── contacts/       # Contacts
│   │   ├── messages/       # Messages
│   │   ├── calls/          # Video calls
│   │   └── ai/             # AI features
│   └── utils/
│       ├── auth.ts         # JWT helpers
│       ├── database.ts     # Prisma client
│       └── ai.ts           # AI service
├── prisma/
│   └── schema.prisma       # Database schema
└── shared/                 # Shared types
    ├── constants/
    └── types/
```

## 🎯 Usage

### Creating a Meeting

1. Navigate to `/chats` (Dashboard)
2. Click **"New meeting"** to start an instant call
3. Or click **"Create meeting link"** to generate a shareable link

### Joining a Meeting

- Enter a meeting code on the dashboard
- Or click on a shared meeting link

### Messaging

1. Add contacts via the Contacts page
2. Start a conversation from the Chats sidebar
3. Send messages, photos, and voice notes

### Video Calls

- Click the video icon in any conversation
- Or start a meeting from the dashboard
- Video calls support up to 50 participants

## 🛠️ Development

### Database Commands

```bash
# Generate Prisma client
pnpm db:generate

# Push schema changes
pnpm db:push

# Run migrations
pnpm db:migrate

# Open Prisma Studio
pnpm db:studio
```

### Build Commands

```bash
# Development
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Generate static site
pnpm generate
```

## 🎨 Design Philosophy

Keno follows a clean, minimal design inspired by:
- **Google Meet** - Video-first dashboard with instant meeting creation
- **Claude Code** - Clean typography, no gradients, solid colors only
- **Viber** - Warm, consumer-friendly purple branding

### Design Principles
- Solid colors over gradients
- Generous whitespace
- Clear typography hierarchy
- Subtle hover states
- Accessible contrast ratios

## 🔒 Security Features

- **End-to-End Encryption** - Messages and calls are encrypted
- **JWT Authentication** - Secure token-based auth with refresh tokens
- **Device Sessions** - Track and manage active sessions
- **Password Hashing** - bcrypt for secure password storage
- **HTTPS Required** - Secure connections only in production

## 📝 License

[Add your license here]

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ using Nuxt 4 and modern web technologies**
