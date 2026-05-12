import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
    const { currentUser, userRole, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    async function handleLogout() {
        try {
            await logout();
            navigate("/login");
        } catch (error) {
            console.error("Failed to log out", error);
        }
    }

    if (!currentUser) return null;

    return (
        <nav className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <Link to={userRole === 'admin' ? '/admin' : '/dashboard'} className="flex-shrink-0 flex items-center">
                            <span className="font-bold text-xl text-blue-600">EventBooker</span>
                            {/* DEBUG: Show Role */}
                            <span className="ml-2 text-xs bg-gray-200 px-2 py-1 rounded">Role: {userRole || 'none'}</span>
                        </Link>
                    </div>

                    <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
                        {userRole === 'admin' ? (
                            <>
                                <Link to="/admin" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md font-medium">Dashboard</Link>
                                <Link to="/admin/add-event" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md font-medium">Add Event</Link>
                                <Link to="/admin/scan" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md font-medium">Scanner</Link>
                            </>
                        ) : (
                            <>
                                <Link to="/dashboard" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md font-medium">Events</Link>
                                <Link to="/my-bookings" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md font-medium">My Bookings</Link>
                            </>
                        )}

                        <button
                            onClick={handleLogout}
                            className="flex items-center text-gray-500 hover:text-red-600 px-3 py-2 rounded-md font-medium"
                        >
                            <LogOut className="h-5 w-5 mr-1" />
                            Logout
                        </button>
                    </div>

                    <div className="-mr-2 flex items-center sm:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            {isOpen && (
                <div className="sm:hidden">
                    <div className="pt-2 pb-3 space-y-1">
                        {userRole === 'admin' ? (
                            <>
                                <Link to="/admin" className="block text-gray-700 hover:text-blue-600 block px-3 py-2 rounded-md text-base font-medium">Dashboard</Link>
                                <Link to="/admin/add-event" className="block text-gray-700 hover:text-blue-600 block px-3 py-2 rounded-md text-base font-medium">Add Event</Link>
                                <Link to="/admin/scan" className="block text-gray-700 hover:text-blue-600 block px-3 py-2 rounded-md text-base font-medium">Scanner</Link>
                            </>
                        ) : (
                            <>
                                <Link to="/dashboard" className="block text-gray-700 hover:text-blue-600 block px-3 py-2 rounded-md text-base font-medium">Events</Link>
                                <Link to="/my-bookings" className="block text-gray-700 hover:text-blue-600 block px-3 py-2 rounded-md text-base font-medium">My Bookings</Link>
                            </>
                        )}
                        <button
                            onClick={handleLogout}
                            className="block w-full text-left text-gray-500 hover:text-red-600 px-3 py-2 rounded-md text-base font-medium"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
}
