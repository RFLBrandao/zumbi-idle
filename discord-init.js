// Discord Activity Embedded App SDK integration
// Works seamlessly both inside Discord Activities and in normal browsers.
(async () => {
  const DISCORD_CLIENT_ID = '1578092829949825239';
  const params = new URLSearchParams(window.location.search);
  const isInsideDiscord = params.has('frame_id') && params.has('instance_id');

  if (!isInsideDiscord) return;

  try {
    const { DiscordSDK } = await import('https://esm.sh/@discord/embedded-app-sdk@1.9.0');
    const discordSdk = new DiscordSDK(DISCORD_CLIENT_ID);
    await discordSdk.ready();
    console.log('[Discord Activity] SDK ready!', {
      channelId: discordSdk.channelId,
      guildId: discordSdk.guildId,
    });
  } catch (err) {
    console.warn('[Discord Activity] SDK init skipped/fallback:', err);
  }
})();
