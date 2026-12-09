"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = {
  error?: string;
  // Echo typed values back so the form doesn't clear after an error
  values?: { email?: string; display_name?: string; username?: string };
};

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
  if (password.length < 6) return { error: "Password must be at least 6 characters.", values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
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
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Wrong email or password.", values: { email } };

  redirect("/");
}

// Public demo account created by supabase/seed.sql. Not a secret: anyone can try it.
const DEMO_EMAIL = "demo@wanderdemo.test";
const DEMO_PASSWORD = "wanderdemo";

export async function logInDemo(): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
  if (error) return { error: "The demo account isn't set up yet. Run supabase/seed.sql first." };
  redirect("/");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
