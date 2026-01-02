import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { emailDomain } = await request.json();

    if (!emailDomain) {
      return NextResponse.json(
        { error: "Email domain is required" },
        { status: 400 }
      );
    }

    // Create server-side Supabase client (bypasses RLS)
    const supabaseServer = createServerClient();

    const { data, error } = await supabaseServer
      .from("institutions")
      .select("id")
      .eq("email_domain", emailDomain.trim().toLowerCase())
      .single();

    if (error && error.code !== "PGRST116") {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      exists: !!data,
    });
  } catch (error: any) {
    console.error("Error checking domain:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}



