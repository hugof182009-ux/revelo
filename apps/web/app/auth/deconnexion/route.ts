import { NextResponse, type NextRequest } from "next/server";
import { authEnabled } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";

/** Déconnexion en POST seulement, pour qu'un simple lien ou une image ne puisse pas la déclencher. */
export async function POST(request: NextRequest) {
  if (authEnabled) {
    const supabase = await getServerSupabase();
    await supabase.auth.signOut();
  }
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), { status: 303 });
}
