import { NextResponse } from "next/server";
import { db } from "../../../lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: Request) {
  let isContact = false;
  try {
    const body = await req.json();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const source =
      typeof body?.source === "string" ? body.source.trim() || "unknown" : "unknown";
    isContact = source === "contact";

    if (!email || email.length > 254 || !isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Invalid email address." },
        { status: 400 }
      );
    }

    // A contact request is not consent to receive newsletter updates.
    // Use a separate, deduplicated collection without changing subscribers.
    if (isContact) {
      await db.collection("contact-inquiries").doc(encodeURIComponent(email)).set(
        {
          email,
          source: "contact",
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      return NextResponse.json({ success: true });
    }

    // Firestore creates the collection automatically on first write
    await db.collection("subscribers").doc(email).set(
      {
        email,
        source,
        subscribed: true,
        updatedAt: FieldValue.serverTimestamp(),
        createdAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(isContact ? "Contact request error:" : "Subscribe error:", error);
    return NextResponse.json(
      {
        success: false,
        error: isContact ? "Failed to submit contact request." : "Failed to subscribe.",
      },
      { status: 500 }
    );
  }
}
