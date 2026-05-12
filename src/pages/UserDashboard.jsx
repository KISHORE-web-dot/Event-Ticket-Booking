import { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, query, orderBy, onSnapshot, runTransaction, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function UserDashboard() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bookingEvent, setBookingEvent] = useState(null); // Event being booked
    const [seatCount, setSeatCount] = useState(1);
    // New state for user details
    const [bookingName, setBookingName] = useState("");
    const [bookingEmail, setBookingEmail] = useState("");

    const [bookingLoading, setBookingLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const eventsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setEvents(eventsData);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const handleBookClick = (event) => {
        setBookingEvent(event);
        setSeatCount(1);
        // Pre-fill with current user details if available
        if (auth.currentUser) {
            setBookingName(auth.currentUser.displayName || "");
            setBookingEmail(auth.currentUser.email || "");
        }
    };

    const confirmBooking = async (e) => {
        e.preventDefault();
        if (!bookingEvent) return;
        setBookingLoading(true);

        try {
            const eventRef = doc(db, "events", bookingEvent.id);

            await runTransaction(db, async (transaction) => {
                const eventDoc = await transaction.get(eventRef);
                if (!eventDoc.exists()) {
                    throw "Event does not exist!";
                }

                const data = eventDoc.data();
                const newBookedSeats = (data.bookedSeats || 0) + parseInt(seatCount);

                if (newBookedSeats > data.totalSeats) {
                    throw "Not enough seats available!";
                }

                // 1. Update event seats
                transaction.update(eventRef, { bookedSeats: newBookedSeats });

                // 2. Create Booking
                const bookingRef = doc(collection(db, "bookings"));
                const ticketId = bookingRef.id;
                const bookingData = {
                    ticketId, // For easy reference
                    eventId: bookingEvent.id,
                    userId: auth.currentUser.uid,
                    userName: bookingName || "Anonymous", // Use form value
                    userEmail: bookingEmail || "No Email", // Use form value
                    eventName: bookingEvent.name,
                    seatCount: parseInt(seatCount),
                    status: 'booked',
                    timestamp: new Date().toISOString(),
                    // Encoded data for QR
                    qrCodeData: JSON.stringify({
                        ticketId,
                        userId: auth.currentUser.uid,
                        eventId: bookingEvent.id
                    })
                };

                transaction.set(bookingRef, bookingData);
            });

            alert("Booking Successful!");
            setBookingEvent(null);
            navigate("/my-bookings");
        } catch (error) {
            console.error("Booking Transaction Failed: ", error);
            // Show detailed error if available
            let errorMessage = "Booking failed: ";
            if (error.code === 'permission-denied') {
                errorMessage += "You do not have permission to book. Please check your internet or try creating a new account.";
            } else {
                errorMessage += (typeof error === 'string' ? error : error.message);
            }
            alert(errorMessage);
        }
        setBookingLoading(false);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="text-center py-10">
                <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-2">
                    Discover & Book Events
                </h1>
                <p className="text-gray-500 text-lg">Secure your spot for the hottest events in town</p>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : events.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                    <p className="text-gray-500 text-xl">No events available at the moment.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
                    {events.map(event => {
                        const availableSeats = event.totalSeats - (event.bookedSeats || 0);
                        const isSoldOut = availableSeats === 0;

                        return (
                            <div key={event.id} className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 flex flex-col border border-gray-100">
                                <div className="relative h-56 overflow-hidden">
                                    {event.imageUrl ? (
                                        <img
                                            src={event.imageUrl}
                                            alt={event.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                            <span className="text-white text-3xl font-bold opacity-30">Event</span>
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                                        ${event.price}
                                    </div>
                                    {isSoldOut && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                                            <span className="text-white font-bold text-xl tracking-widest border-2 border-white px-4 py-2 rounded">SOLD OUT</span>
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-2xl font-bold text-gray-900 leading-tight">{event.name}</h3>
                                    </div>

                                    <div className="space-y-2 mb-6 text-gray-600 text-sm flex-1">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            <span>{new Date(event.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                            <span>{event.venue}</span>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-gray-400 uppercase font-semibold">Availability</span>
                                            <span className={`font-bold ${availableSeats > 5 ? "text-green-600" : "text-amber-600"}`}>
                                                {availableSeats} Seats left
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handleBookClick(event)}
                                            disabled={isSoldOut}
                                            className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Booking Modal */}
            {bookingEvent && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-6 max-w-sm w-full">
                        <h2 className="text-xl font-bold mb-4">Book: {bookingEvent.name}</h2>
                        <form onSubmit={confirmBooking}>
                            <div className="mb-4 space-y-3">
                                <div>
                                    <label className="block text-gray-700 mb-1 text-sm">Your Name</label>
                                    <input
                                        type="text"
                                        className="w-full border p-2 rounded"
                                        value={bookingName}
                                        onChange={(e) => setBookingName(e.target.value)}
                                        required
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1 text-sm">Your Email</label>
                                    <input
                                        type="email"
                                        className="w-full border p-2 rounded"
                                        value={bookingEmail}
                                        onChange={(e) => setBookingEmail(e.target.value)}
                                        required
                                        placeholder="Enter your email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 mb-1 text-sm">Number of Seats</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max={bookingEvent.totalSeats - (bookingEvent.bookedSeats || 0)}
                                        value={seatCount}
                                        onChange={(e) => setSeatCount(e.target.value)}
                                        className="w-full border p-2 rounded"
                                        required
                                    />
                                </div>
                                <p className="text-sm font-semibold text-gray-800 mt-2 text-right">
                                    Total Price: ${(seatCount * bookingEvent.price).toFixed(2)}
                                </p>
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setBookingEvent(null)}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={bookingLoading}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {bookingLoading ? "Booking..." : "Confirm Booking"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
