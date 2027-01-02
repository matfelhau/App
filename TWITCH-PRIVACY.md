# MAYA and Twitch: privacy

MAYA can show when streamers you choose are live on Twitch. This is optional, and nothing is asked of Twitch before you connect it in Settings.

**What MAYA asks for.** The sign-in has no permissions (scopes). MAYA can't see who you follow, your e-mail, your chat or your subscriptions, and can't do anything on your behalf. It sends the names of the streamers in your list to the official Twitch API, and gets back what is public about them: whether they are live, the title, category, number of viewers, pictures, schedule and earlier broadcasts.

**What is stored, and where.** Everything stays on your PC. There is no MAYA server, and nothing is shared with anyone else.

- The sign-in is stored encrypted, outside the data file. The page that shows MAYA never gets to read it.
- The names in your list, and who you have turned notifications off for, are stored until you remove them.
- When a stream started, and the notification about it, are stored encrypted for up to 24 hours. They are never part of the data file or its backups.
- Schedules, earlier broadcasts, names and profile pictures are stored encrypted for up to 24 hours, so your list shows at once. Anything older is deleted while MAYA is open, or the next time it starts, if it was closed.
- Titles, numbers of viewers and pictures of the streams are only kept in memory, and are gone when MAYA closes.

**How to delete it.** Settings, Connections, Disconnect. MAYA then asks Twitch to cancel the sign-in, and deletes it together with everything that came from Twitch. You can also remove MAYA on Twitch, under Settings, Connections. MAYA then deletes the same the next time it asks Twitch.

Questions: open an issue in this repository. MAYA is not made by or affiliated with Twitch.
