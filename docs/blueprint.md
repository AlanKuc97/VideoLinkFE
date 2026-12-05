# **App Name**: VideoLink

## Core Features:

- User Registration: User registration with email, name, password, and date of birth fields.
- User Login: User login with email and password fields, securely storing tokens.
- Location Acquisition: Acquire user's geographical location (latitude and longitude) to find potential partners.
- Partner Search: Create a "search user" instance, indicating the user is looking for a chat partner. Polling mechanism that obtains search-user-id and stores to retrieve a matched partner
- Video Chat: Enables video and audio communication between users, including signaling using WebRTC, video elements to display the partner's video stream, controls for muting/unmuting.
- Error Handling: Display a message if the user's request has an error, with different ways of fixing the issue.

## Style Guidelines:

- Dark only: deep night background (#160729) with a soft purple, magenta and coral glow.
- Palette (Tailwind `brand-*`): violet #3B146B (cards, nav), purple #7B208F (borders), magenta #C9349B (selected
  interests), coral pink #F36A78 (focus, main gradient), coral #F87572 (end call, errors), orange #FF9B55 (radius,
  next match), warm yellow #FFB458 (status, accents), lavender #D4C6E6 (body text).
- Main actions use the magenta → coral pink → orange gradient; "Next" uses orange → yellow.
- Fonts: 'Plus Jakarta Sans' for everything, 'Inter' as fallback.
- Frosted glass cards (rounded-3xl), pill-shaped interest tags, a rippling radar while searching.
