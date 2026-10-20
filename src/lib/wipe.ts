/** Remove every piece of on-device data this app has stored. */
export function wipeEverything() {
  if (typeof window === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith("nsh.")) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

/**
 * Delete Everything for the whole session, in a fixed order:
 * 1. revoke stored AI consent + settle waiters (no new AI request can pass)
 * 2. cancel running queries  3. clear the in-memory query cache
 * 4. stop and clear read-aloud audio  5. remove nsh.* storage
 * 6. remove the legacy saved query cache  7. reload, so no screen keeps its own state.
 * Aborting in the browser does not recall anything already sent to a server.
 */
export async function wipeSession(
  queryClient: { cancelQueries: () => Promise<void>; clear: () => void },
  reload: () => void = () => window.location.reload(),
) {
  const [{ revokeAiConsentForWipe }, { clearVoiceCache }, { purgeStoredQueryCache }] =
    await Promise.all([import("./ai-consent"), import("./voice"), import("./query-persist")]);
  revokeAiConsentForWipe();
  try {
    await queryClient.cancelQueries();
  } catch {
    /* ignore */
  }
  queryClient.clear();
  clearVoiceCache();
  wipeEverything();
  purgeStoredQueryCache();
  reload();
}
