import { NextResponse } from "next/server";
import { clientServer } from "@/lib/supabase/server";

/** Esce da questo dispositivo soltanto: gli altri restano collegati. */
export async function POST(richiesta: Request) {
  const supabase = await clientServer();
  await supabase.auth.signOut({ scope: "local" });
  // 303: dopo un POST il browser deve ripartire con un GET.
  return NextResponse.redirect(new URL("/", richiesta.url), 303);
}
