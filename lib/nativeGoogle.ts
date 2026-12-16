import { Capacitor } from "@capacitor/core";

/** True when running inside the Capacitor Android shell instead of a browser. */
export const isNativeApp = () => Capacitor.isNativePlatform();

let initializedFor = "";

/**
 * Native Google sign-in. Returns an ID token whose audience is the web client id,
 * so the API verifies it exactly like a token from the browser flow.
 */
export async function nativeGoogleCredential(webClientId: string): Promise<string> {
  const { SocialLogin } = await import("@capgo/capacitor-social-login");
  if (initializedFor !== webClientId) {
    await SocialLogin.initialize({ google: { webClientId } });
    initializedFor = webClientId;
  }
  const res = await SocialLogin.login({ provider: "google", options: { scopes: ["email", "profile"] } });
  const result = res.result as { idToken?: string | null };
  if (!result.idToken) throw new Error("Google did not return an ID token.");
  return result.idToken;
}

/** Renders a plain "Continue with Google" button into `el` (the browser button does not work in a WebView). */
export function mountNativeGoogleButton(
  el: HTMLElement,
  webClientId: string,
  onCredential: (credential: string) => void,
  onError?: (message: string) => void,
) {
  el.replaceChildren();
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = "Continue with Google";
  b.style.cssText =
    "display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border:1px solid #dadce0;border-radius:999px;background:#fff;color:#3c4043;font:500 14px system-ui,sans-serif;cursor:pointer";
  b.onclick = async () => {
    b.disabled = true;
    try {
      onCredential(await nativeGoogleCredential(webClientId));
    } catch (e) {
      const m = (e as Error)?.message ?? "";
      if (!/cancel/i.test(m)) onError?.(m || "Google sign-in failed.");
    } finally {
      b.disabled = false;
    }
  };
  el.appendChild(b);
}
