"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = {
  error?: string;
  // Echo typed values back so the form doesn't clear after an error
  values?: { email?: string; display_name?: string; username?: string };
};

/**
 * Supabase requires passwords of 6+ characters. To let people pick ANY password
 * (even one character), we add the same fixed ending before sending it to Supabase.
 * The user never sees or types this part.
 */
function toSupabasePassword(password: string) {
  return password + "#Ww1-wander";
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const values = { email, display_name: displayName, username };
  if (!displayName) return { error: "Please enter your name.", values };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return { error: "Username must be 3–20 characters: letters, numbers or _.", values };
  }
  if (!password) return { error: "Please enter a password.", values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password: toSupabasePassword(password),
    options: { data: { username, display_name: displayName } },
  });

  if (error) {
    // The profile trigger fails if the username already exists.
    if (error.message.toLowerCase().includes("database error")) {
      return { error: "That username is taken. Try another one.", values };
    }
    if (error.message.toLowerCase().includes("already registered")) {
      return { error: "An account with that email already exists. Try logging in.", values };
    }
    return { error: error.message, values };
  }

  redirect("/onboarding");
}

export async function logIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  let { error } = await supabase.auth.signInWithPassword({ email, password: toSupabasePassword(password) });
  if (error && password.length >= 6) {
    // Accounts made before this change stored the password as typed.
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  }
  if (error) return { error: "Wrong email or password.", values: { email } };

  redirect("/");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
