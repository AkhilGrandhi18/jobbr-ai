import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { emailDomain, password } = await request.json();

    if (!emailDomain || !password) {
      return NextResponse.json(
        { error: "Email domain and password are required" },
        { status: 400 }
      );
    }

    // Create server-side Supabase client (bypasses RLS)
    const supabaseServer = createServerClient();

    // Get institution by email domain
    const { data, error } = await supabaseServer
      .from("institutions")
      .select("*")
      .eq("email_domain", emailDomain.trim().toLowerCase())
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: "Institution not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: error.message || "Failed to login" },
        { status: 500 }
      );
    }

    // Verify password
    const isValid = await bcrypt.compare(password, data.password_hash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 }
      );
    }

    // Remove password_hash from response
    const { password_hash, ...institution } = data;

    return NextResponse.json({
      institution,
      message: "Login successful",
    });
  } catch (error: any) {
    console.error("Error in institution login:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}



