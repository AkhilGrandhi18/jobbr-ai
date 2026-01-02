import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      institutionName,
      city,
      district,
      affiliatedUnder,
      state,
      country,
      emailDomain,
      password,
    } = body;

    // Validate required fields
    if (!institutionName || !city || !district || !affiliatedUnder || !state || !country || !emailDomain || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      );
    }

    // Validate email domain format
    const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
    const trimmedDomain = emailDomain.trim().toLowerCase();
    if (!domainRegex.test(trimmedDomain)) {
      return NextResponse.json(
        { error: "Please enter a valid email domain (e.g., example.edu)" },
        { status: 400 }
      );
    }

    // Create server-side Supabase client (bypasses RLS)
    const supabaseServer = createServerClient();

    // Check if email domain already exists
    const { data: existing } = await supabaseServer
      .from("institutions")
      .select("id")
      .eq("email_domain", trimmedDomain)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "This email domain is already registered" },
        { status: 400 }
      );
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Insert institution
    const { data: institution, error } = await supabaseServer
      .from("institutions")
      .insert({
        institution_name: institutionName.trim(),
        city: city.trim(),
        district: district.trim(),
        affiliated_under: affiliatedUnder.trim(),
        state: state.trim(),
        country: country.trim(),
        email_domain: trimmedDomain,
        password_hash: passwordHash,
        subscription_status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Error registering institution:", error);
      return NextResponse.json(
        { error: error.message || "Failed to register institution" },
        { status: 500 }
      );
    }

    // Remove password_hash from response
    const { password_hash, ...institutionResponse } = institution;

    return NextResponse.json({
      institution: institutionResponse,
      message: "Institution registered successfully. Please contact our team to complete payment.",
    });
  } catch (error: any) {
    console.error("Error in institution registration:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}



