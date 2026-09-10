import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.mmlegacyholdings.nextsoberhour",
  appName: "Next Sober Hour",
  // Required by the CLI even though the app is served from `server.url`.
  webDir: "dist",
  // The app is server-rendered, so the Android shell loads the published site
  // instead of a frozen copy of it. Every Lovable publish reaches phones
  // immediately, with no Play Store resubmission.
  server: {
    url: "https://www.nextsoberhourapp.com",
    allowNavigation: [
      "www.nextsoberhourapp.com",
      "nextsoberhourapp.com",
      "visual-sober-guide.lovable.app",
    ],
    androidScheme: "https",
    cleartext: false,
  },
  android: {
    backgroundColor: "#1a1f26",
    allowMixedContent: false,
  },
  backgroundColor: "#1a1f26",
};

export default config;
