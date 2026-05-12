import { useState } from "react";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function Scanner() {
    const [ticketId, setTicketId] = useState("");
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [scanning, setScanning] = useState(false);

    // Note: Implementing a real camera scanner requires handling browser permissions and 'html5-qrcode'.
    // For this MVP, we will allow manual entry of Ticket ID (which is encoded in the QR) for verification.
    // We can add the camera later if requested.

    async function handleVerify(e) {
        e.preventDefault();
        setError("");
        setResult(null);
        setScanning(true);

        try {
            // 1. Check if booking exists
            const bookingRef = doc(db, "bookings", ticketId);
            const bookingSnap = await getDoc(bookingRef);

            if (!bookingSnap.exists()) {
                setError("Invalid Ticket ID. Booking not found.");
                setScanning(false);
                return;
            }

            const bookingData = bookingSnap.data();

            // 2. Check status
            if (bookingData.status === "used") {
                setError("Warning: Ticket already used/scanned!");
                setResult(bookingData);
            } else {
                // 3. Update status to used
                await updateDoc(bookingRef, {
                    status: "used",
                    scannedAt: new Date().toISOString()
                });
                setResult({ ...bookingData, status: "used" });
            }

        } catch (err) {
            setError("Error verifying ticket: " + err.message);
        }
        setScanning(false);
    }

    return (
        <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Ticket Scanner / Verifier</h2>

            <form onSubmit={handleVerify} className="mb-6">
                <label className="block text-gray-700 mb-2">Enter Ticket ID</label>
                <div className="flex bg-gray-100 rounded">
                    <input
                        type="text"
                        className="flex-grow bg-transparent p-2 outline-none"
                        placeholder="Paste ID from QR Code..."
                        value={ticketId}
                        onChange={(e) => setTicketId(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        disabled={scanning}
                        className="bg-blue-600 text-white px-4 py-2 rounded-r font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                        Verify
                    </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">In a real app, this would use the camera to scan the QR code automatically.</p>
            </form>

            {error && (
                <div className={`p-4 rounded mb-4 ${error.includes("Warning") ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-700"}`}>
                    {error}
                </div>
            )}

            {result && (
                <div className="bg-green-50 border border-green-200 p-4 rounded">
                    <h3 className="text-lg font-bold text-green-800 mb-2">Ticket Valid!</h3>
                    <p><strong>Event ID:</strong> {result.eventId}</p>
                    <p><strong>User ID:</strong> {result.userId}</p>
                    <p><strong>Seats:</strong> {result.seatCount}</p>
                    <p className="mt-2 text-sm text-gray-600">Ticket marked as USED.</p>
                </div>
            )}
        </div>
    );
}
