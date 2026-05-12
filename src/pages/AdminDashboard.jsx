import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { collection, query, orderBy, onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { Link } from "react-router-dom";
import { Trash2, PlusCircle, QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";

export default function AdminDashboard() {
    const { currentUser } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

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

    async function handleDelete(id) {
        if (confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
            try {
                await deleteDoc(doc(db, "events", id));
            } catch (error) {
                console.error("Error deleting event:", error);
            }
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <Link to="/admin/add-event" className="flex items-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Add Event
                </Link>
            </div>

            {loading ? (
                <p>Loading events...</p>
            ) : events.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-lg shadow">
                    <p className="text-gray-500 text-lg">No events found. Start by creating one!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map(event => (
                        <div key={event.id} className="bg-white rounded-lg shadow overflow-hidden flex flex-col">
                            {event.imageUrl && (
                                <img src={event.imageUrl} alt={event.name} className="w-full h-48 object-cover" />
                            )}
                            <div className="p-4 flex-1">
                                <h3 className="text-xl font-bold mb-2">{event.name}</h3>
                                <p className="text-gray-600 text-sm mb-1">{new Date(event.date).toLocaleString()}</p>
                                <p className="text-gray-600 text-sm mb-3">{event.venue}</p>
                                <div className="flex justify-between items-center text-sm font-medium text-gray-900 mb-4">
                                    <span>${event.price}</span>
                                    <span>{event.bookedSeats}/{event.totalSeats} Seats</span>
                                </div>

                                {/* Event QR Code logic can go here (e.g., link to booking page) */}
                                <div className="flex justify-center mb-4">
                                    <QRCodeCanvas value={`https://yourapp.com/book/${event.id}`} size={100} />
                                </div>

                            </div>
                            <div className="bg-gray-50 px-4 py-3 border-t flex justify-end">
                                <button
                                    onClick={() => handleDelete(event.id)}
                                    className="text-red-600 hover:text-red-800 flex items-center"
                                >
                                    <Trash2 className="w-4 h-4 mr-1" />
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
