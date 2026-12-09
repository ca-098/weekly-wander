import { getMyProfile } from "@/lib/profile";
import { themeCss } from "@/lib/themes";

/** Applies the logged-in user's color theme by swapping the CSS color variables. */
export default async function ThemeStyle() {
  const profile = await getMyProfile();
  const css = profile ? themeCss(profile.theme) : "";
  return css ? <style>{css}</style> : null;
}
