import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "es.sergisilvestre.booking",
  appName: "Booking",
  webDir: "out",
  android: { allowMixedContent: false },
  plugins: {
    SplashScreen: { launchShowDuration: 0, backgroundColor: "#ffffff" },
  },
};

export default config;
