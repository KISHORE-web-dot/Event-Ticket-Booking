import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";


export default function Debug() {
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]); // Added this state
    const [error, setError] = useState("");
    const { currentUser } = useAuth(); // Get current user

    useEffect(() => {
        async function fetchData() {
            try {
                // Fetch Users
                const userSnapshot = await getDocs(collection(db, "users"));
                setUsers(userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

                // Fetch Bookings
                const bookingSnapshot = await getDocs(collection(db, "bookings"));
                setBookings(bookingSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

            } catch (err) {
                console.error(err);
                setError(err.message);
            }
        }
        fetchData();
    }, []);

    return (
        <div className="p-8 space-y-8">
            <h1 className="text-2xl font-bold">Debug Dashboard</h1>

            {/* Current User Info */}
            <div className="bg-blue-50 p-4 rounded border border-blue-200">
                <h2 className="font-bold text-blue-800">Current Logged In User</h2>
                <p><strong>UID:</strong> {currentUser ? currentUser.uid : "Not Logged In"}</p>
                <p><strong>Email:</strong> {currentUser ? currentUser.email : "-"}</p>
            </div>

            {error && <div className="bg-red-100 p-4 text-red-700">{error}</div>}

            {/* Bookings List */}
            <div>
                <h2 className="text-xl font-bold mb-2">All Bookings (Raw Data)</h2>
                <div className="bg-white shadow rounded overflow-auto max-h-96">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Event Name</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">User ID (In Booking)</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">User Name</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {bookings.map(b => (
                                <tr key={b.id} className={b.userId === currentUser?.uid ? "bg-green-50" : ""}>
                                    <td className="px-4 py-2 text-xs font-mono">{b.id}</td>
                                    <td className="px-4 py-2 text-sm">{b.eventName}</td>
                                    <td className="px-4 py-2 text-xs font-mono">{b.userId}</td>
                                    <td className="px-4 py-2 text-sm">{b.userName}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Users List */}
            <div>
                <h2 className="text-xl font-bold mb-2">All Users</h2>
                <div className="bg-white shadow rounded overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UID</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.uid}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
