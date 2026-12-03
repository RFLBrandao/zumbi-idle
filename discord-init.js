// Official Discord Embedded App SDK (self-hosted locally to comply with Discord CSP)
import { DiscordSDK } from './discord-sdk.js';

(async () => {
  const DISCORD_CLIENT_ID = '1578092829949825239';
  const params = new URLSearchParams(window.location.search);

  if (!params.has('frame_id') || !params.has('instance_id')) {
    return;
  }

  try {
    const discordSdk = new DiscordSDK(DISCORD_CLIENT_ID);
    await discordSdk.ready();
    console.log('[Discord Activity] Official SDK ready!', {
      channelId: discordSdk.channelId,
      guildId: discordSdk.guildId,
    });
  } catch (err) {
    console.error('[Discord Activity] SDK init failed:', err);
  }
})();
