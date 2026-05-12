import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { QRCodeCanvas } from "qrcode.react";

export default function MyBookings() {
    const { currentUser } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "bookings"),
            where("userId", "==", currentUser.uid)
            // orderBy("timestamp", "desc") // Temporarily removed to debug Index issue
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const bookingsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            // Sort by Date Descending (Client-side to avoid Index issues)
            bookingsData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            setBookings(bookingsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching bookings:", error);
            setLoading(false);
            // If it's a missing index error, Firestore usually logs a link to the console.
            // We can also alert the user if needed.
            if (error.code === 'failed-precondition') {
                alert("Database Index Required! Check the console for a link to create it.");
            }
        });
        return unsubscribe;
    }, [currentUser]);

    return (
        <div className="max-w-5xl mx-auto py-8 px-4">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center bg-clip-text">My Ticket Collection</h1>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            ) : bookings.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
                    <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
                        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path></svg>
                    </div>
                    <p className="text-gray-500 text-xl font-medium">You haven't booked any tickets yet.</p>
                    <p className="text-gray-400 mt-2">Explore events and grab your first seat!</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {bookings.map(booking => (
                        <div key={booking.id} className="relative bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row border border-gray-100 transition-all hover:shadow-2xl hover:-translate-y-1">
                            {/* Left Side: Event Details */}
                            <div className="flex-1 p-8 relative">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-bold text-indigo-600 tracking-wider uppercase mb-1">Event Ticket</p>
                                        <h3 className="text-3xl font-black text-gray-900 mb-2">{booking.eventName}</h3>
                                        <p className="text-gray-500 font-medium flex items-center gap-2">
                                            <span className="bg-gray-100 px-2 py-1 rounded text-xs text-gray-700">ID: {booking.id.slice(0, 8)}...</span>
                                        </p>
                                    </div>
                                    <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${booking.status === 'booked' ? 'bg-green-100 text-green-700 border border-green-200' :
                                        booking.status === 'used' ? 'bg-gray-100 text-gray-600 border border-gray-200' :
                                            'bg-red-100 text-red-700 border border-red-200'
                                        }`}>
                                        {booking.status}
                                    </div>
                                </div>

                                <div className="mt-8 grid grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Date</p>
                                        <p className="text-lg font-semibold text-gray-800">{new Date(booking.timestamp).toLocaleDateString()}</p>
                                        <p className="text-sm text-gray-500">{new Date(booking.timestamp).toLocaleTimeString([], { timeStyle: 'short' })}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Attendee</p>
                                        <p className="text-lg font-semibold text-gray-800 capitalize">{booking.userName || "Guest"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Seats</p>
                                        <p className="text-lg font-semibold text-gray-800">{booking.seatCount} <span className="text-sm font-normal text-gray-500">Admit One</span></p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Total Price</p>
                                        <p className="text-lg font-semibold text-gray-800">Paid</p>
                                    </div>
                                </div>

                                {/* Decorative Circles for ticket cutout effect */}
                                <div className="absolute -right-4 top-1/2 w-8 h-8 bg-gray-50 rounded-full transform -translate-y-1/2 z-10 hidden md:block"></div>
                            </div>

                            {/* Separator Line */}
                            <div className="w-full md:w-px h-px md:h-auto bg-gray-200 md:border-l-2 md:border-dashed border-gray-300 relative">
                                <div className="absolute left-0 top-1/2 transform -translate-x-1/2 w-6 h-6 bg-gray-100 rounded-full hidden md:block -mt-3"></div>
                            </div>

                            {/* Right Side: QR Code */}
                            <div className="bg-gray-50 p-8 flex flex-col items-center justify-center md:w-72 border-l border-dashed border-gray-200 relative">
                                <div className="absolute -left-4 top-1/2 w-8 h-8 bg-gray-50 rounded-full transform -translate-y-1/2 z-10 hidden md:block border-r border-gray-200"></div>

                                <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 mb-3">
                                    <QRCodeCanvas value={booking.id} size={140} level="H" />
                                </div>
                                <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">Scan at Entrance</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
