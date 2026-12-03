// Zero-dependency Discord Activity handshake (works inside Discord's strict CSP sandbox!)
(() => {
  const DISCORD_CLIENT_ID = '1578092829949825239';
  const params = new URLSearchParams(window.location.search);
  const frameId = params.get('frame_id');
  const instanceId = params.get('instance_id');

  if (!frameId || !instanceId) return;

  // Send Discord Embedded App SDK HANDSHAKE (opcode 0) directly to parent window
  // No external CDN imports needed, so Discord's CSP will never block it!
  try {
    const handshakePayload = {
      v: 1,
      encoding: 'json',
      client_id: DISCORD_CLIENT_ID,
      frame_id: frameId,
    };
    window.parent.postMessage([0, handshakePayload], '*');
    console.log('[Discord Activity] Handshake sent!', { frameId, instanceId });
  } catch (err) {
    console.warn('[Discord Activity] Handshake error:', err);
  }
})();
