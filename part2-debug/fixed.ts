import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();

interface BookingRequest {
  studentId: string;
  teacherId: string;
  slot: string; // ISO datetime string
  subject: string;
}

export const bookSession = functions.https.onCall(
  // FIX 1 (async/await): the original handler was not `async` and never awaited
  // `.get()`, so `existing` was a Promise, `existing.docs` was `undefined`, and
  // `undefined.length` threw a 500 on every call — or, in looser setups, the
  // duplicate-slot check silently never ran. `.add()` wasn't awaited either, so
  // the function returned `{ success: true }` before the write finished and Cloud
  // Functions could terminate the instance mid-write: the client saw "booked"
  // while no booking ever landed in Firestore. Both calls are now awaited.
  async (data: BookingRequest, context) => {
    // FIX 4 (security): the original never inspected `context.auth`. Any anonymous
    // client on the internet could invoke this endpoint and write arbitrary
    // documents into Firestore (spam bookings, squatting on teachers' slots), and
    // any signed-in user could book sessions under someone else's `studentId`.
    // We now require a signed-in caller and force the booking to belong to them.
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be signed in to book a session."
      );
    }
    if (data.studentId !== context.auth.uid) {
      throw new functions.https.HttpsError(
        "permission-denied",
        "You can only book sessions for your own account."
      );
    }

    // FIX 3 (typing/validation): TypeScript annotations are erased at runtime —
    // `onCall` passes whatever the client sends straight through as `data`. In the
    // original, a request missing fields (or with the wrong types) would flow into
    // Firestore as bookings full of `undefined`, and `doc(undefined)` even throws.
    // Types describe intent; they don't validate. Validate the payload explicitly.
    const { teacherId, slot, subject } = data ?? {};
    if (!teacherId || !slot || !subject) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "teacherId, slot and subject are required."
      );
    }
    if (typeof slot !== "string" || Number.isNaN(Date.parse(slot))) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "slot must be a valid ISO datetime string."
      );
    }

    const booking = {
      studentId: data.studentId,
      teacherId,
      slot,
      subject,
      status: "confirmed",
      // Server time is authoritative in Cloud Functions; client instance clocks
      // can be skewed. (`new Date()` works but is instance-local time.)
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // FIX 2 (logic): the original queried for conflicts under
    // `teachers/{teacherId}/bookings` but wrote new bookings to the *top-level*
    // `bookings` collection — the check looked in a place where bookings were
    // never stored, so it could never detect a conflict and double-booking was
    // guaranteed. The query now targets the same collection that is written to.
    // On top of that, a plain read-then-write is racy: two concurrent requests for
    // the same slot could both read "no conflict" and both write. Wrapping the
    // check and the write in a transaction makes the read consistent and retries
    // automatically under contention.
    try {
      await db.runTransaction(async (tx) => {
        const conflictQuery = db
          .collection("bookings")
          .where("teacherId", "==", teacherId)
          .where("slot", "==", slot);
        const existing = await tx.get(conflictQuery);
        if (!existing.empty) {
          throw new functions.https.HttpsError(
            "already-exists",
            "Slot already booked"
          );
        }
        tx.set(db.collection("bookings").doc(), booking);
      });
    } catch (err) {
      // Re-throw HttpsErrors as-is (they carry the client-facing message);
      // anything else is an unexpected server failure.
      if (err instanceof functions.https.HttpsError) {
        throw err;
      }
      throw new functions.https.HttpsError("internal", "Could not create booking.");
    }

    return { success: true };
  }
);
