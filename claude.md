# Keno - Project Context

## Overview
Keno is a secure, real-time chat application built with Nuxt 4, featuring end-to-end encryption, AI-powered features, and video calling capabilities.

## Tech Stack
- **Frontend**: Nuxt 4, Vue 3, Nuxt UI, Pinia, VueUse
- **Backend**: Nitro server, Prisma ORM, PostgreSQL
- **Real-time**: Socket.IO (via Nuxt module)
- **Auth**: JWT (access + refresh tokens), bcrypt
- **AI**: Anthropic Claude, OpenAI (transcription, smart replies, summaries)
- **Video Calls**: WebRTC (peer-to-peer)

## Project Structure
```
keno/
├── app/                    # Nuxt 4 app directory
│   ├── components/         # Vue components
│   │   └── IncomingCallModal.vue
│   ├── composables/        # useAuth, useSocket, useAI, useWebRTC
│   ├── layouts/            # default, auth, call
│   ├── modules/            # Nuxt modules
│   │   └── socket.io/      # Socket.IO server module
│   ├── pages/              # Routes
│   │   ├── auth/           # login, register, forgot-password
│   │   ├── chat/[id].vue   # Chat conversation
│   │   ├── call/[id].vue   # Video call UI
│   │   ├── contacts.vue    # Contact management
│   │   └── settings.vue    # Settings hub
│   └── stores/             # Pinia stores
│       ├── auth.ts         # User auth state
│       ├── chat.ts         # Conversations & messages
│       ├── contacts.ts     # Contact list
│       └── call.ts         # Call state & media
├── server/
│   ├── api/                # API routes
│   │   ├── auth/           # Auth endpoints (working)
│   │   ├── contacts/       # Contact endpoints (complete)
│   │   ├── messages/       # Message endpoints (complete)
│   │   ├── calls/          # Call endpoints (working)
│   │   └── ai/             # AI endpoints (working)
│   └── utils/
│       ├── auth.ts         # Auth helpers, JWT
│       ├── database.ts     # Prisma client
│       └── ai.ts           # AI service (Claude/OpenAI)
├── prisma/
│   └── schema.prisma       # Full data model
└── shared/                 # Shared types & constants
    ├── constants/
    │   └── events.ts       # Socket event constants
    └── types/
        └── call.ts         # Call type definitions
```

## Current Implementation Status

### Completed (Working)
- User registration & login with JWT tokens
- Session management with device tracking
- Contact list, search, add/remove contacts
- AI backend (transcribe, translate, summarize, smart-reply)
- Chat UI (conversation list, message display)
- Auth middleware
- **Socket.IO server** (signaling for calls, messages, presence)
- **Video/Voice calling** (WebRTC peer-to-peer)
- **Call API endpoints** (initiate, accept, decline, end)
- **Call UI page** with controls and participant display
- **Incoming call modal** with accept/decline
- **Contact endpoints** (delete, update, block, unblock)
- **Messages REST API** (conversations CRUD, messages, send)
- **Presence indicators** with tooltip and last seen info
- **Call invite links** (create room, join via link, no contacts needed)

### Not Implemented
- Collaboration tools (whiteboard, docs)
- Call recording/transcription integration
- Screen sharing track replacement in WebRTC

## Current Session Progress

### Video Calling Implementation
**Status**: Complete

**Completed**:
1. [x] CLAUDE.md created
2. [x] Socket.IO server setup (`server/routes/_ws.ts`)
3. [x] Socket events constants (`shared/constants/events.ts`)
4. [x] Call API endpoints (`server/api/calls/`)
5. [x] WebRTC composable (`app/composables/useWebRTC.ts`)
6. [x] Call UI page (`app/pages/call/[id].vue`)
7. [x] Wire up call buttons in chat page
8. [x] Incoming call modal component

### Contact & Message Features Implementation
**Status**: Complete

**Completed**:
1. [x] Contact endpoints (delete, update, block, unblock)
2. [x] Messages REST API (conversations list/create, messages fetch, send)
3. [x] PresenceIndicator component with tooltips and last seen

### Call Invite Links Implementation
**Status**: Complete

**Completed**:
1. [x] Added inviteCode, roomName, isOpen fields to Call model
2. [x] Create room endpoint (`POST /api/calls/create-room`)
3. [x] Get room info by code (`GET /api/calls/join/[code]`)
4. [x] Join room endpoint (`POST /api/calls/join/[code]`)
5. [x] Join call page (`/call/join/[code]`)
6. [x] Create room page (`/call/new`)
7. [x] WebSocket room join handler

## Key Files Reference

### Authentication
- `server/utils/auth.ts` - JWT generation, password hashing
- `server/api/auth/login.post.ts` - Login endpoint
- `server/api/auth/register.post.ts` - Registration endpoint
- `app/stores/auth.ts` - Auth state management

### Real-time
- `app/modules/socket.io/index.ts` - Socket.IO server module with auth, messages, presence, call signaling
- `app/composables/useSocket.ts` - Socket.IO client with event handling
- `shared/constants/events.ts` - Socket event constants

### Video Calls
- `server/api/calls/initiate.post.ts` - Start a new call
- `server/api/calls/[id]/accept.post.ts` - Accept incoming call
- `server/api/calls/[id]/decline.post.ts` - Decline call
- `server/api/calls/[id]/end.post.ts` - End active call
- `server/api/calls/create-room.post.ts` - Create call room with invite link
- `server/api/calls/join/[code].get.ts` - Get room info by invite code
- `server/api/calls/join/[code].post.ts` - Join room by invite code
- `app/stores/call.ts` - Call state (streams, participants, settings)
- `app/composables/useWebRTC.ts` - WebRTC peer connections, ICE, signaling
- `app/pages/call/[id].vue` - Call UI with controls
- `app/pages/call/new.vue` - Create new call room
- `app/pages/call/join/[code].vue` - Join call via invite link
- `app/components/IncomingCallModal.vue` - Incoming call notification

### Contacts
- `server/api/contacts/index.get.ts` - List contacts
- `server/api/contacts/index.post.ts` - Add contact
- `server/api/contacts/search.get.ts` - Search users
- `server/api/contacts/[contactId].delete.ts` - Remove contact
- `server/api/contacts/[contactId].patch.ts` - Update contact (nickname, favorite)
- `server/api/contacts/[contactId]/block.post.ts` - Block user
- `server/api/contacts/[contactId]/unblock.post.ts` - Unblock user
- `app/stores/contacts.ts` - Contacts state management
- `app/components/PresenceIndicator.vue` - Real-time presence indicator

### Messages
- `server/api/messages/conversations.get.ts` - List conversations
- `server/api/messages/conversations.post.ts` - Create conversation
- `server/api/messages/[conversationId].get.ts` - Get messages for conversation
- `server/api/messages/send.post.ts` - Send message
- `app/stores/chat.ts` - Chat state management

## Database Schema (Key Models)

```prisma
model User {
  id, email, username, passwordHash, status, publicKey, privateKeyEnc
  sessions, contacts, messages, conversations, calls
}

model Conversation {
  id, type (DIRECT/GROUP/CHANNEL), name, isEncrypted
  members, messages, calls
}

model Message {
  id, conversationId, senderId, content, contentType, replyToId
  reactions, attachments
}

model Call {
  id, conversationId, initiatorId, type (VOICE/VIDEO), status
  participants, recordingUrl, transcription, summary
}
```

## Environment Variables
```env
DATABASE_URL=postgresql://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
NUXT_PUBLIC_APP_NAME="Keno"
OPENAI_API_KEY=...      # For transcription
ANTHROPIC_API_KEY=...   # For AI features
```

## Commands
```bash
npm run dev          # Start dev server
npx prisma studio    # Database GUI
npx prisma db push   # Push schema changes
```

## Notes for Continuation
- Socket.IO is implemented as a Nuxt module in `app/modules/socket.io/index.ts`
- Socket.IO uses the `nuxt.hook('listen')` to attach to the HTTP server
- Client connects via `socket.io-client` in `app/composables/useSocket.ts`
- WebRTC needs STUN servers for NAT traversal
- Call signaling flow: offer -> answer -> ICE candidates
- Environment variable `SOCKET_URL` configures Socket.IO client URL (defaults to `http://localhost:3000`)
