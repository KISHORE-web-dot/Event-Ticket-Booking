import { useState } from "react";
import { db, storage } from "../firebase";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useNavigate } from "react-router-dom";

export default function AddEvent() {
    const [name, setName] = useState("");
    const [venue, setVenue] = useState("");
    const [date, setDate] = useState("");
    const [price, setPrice] = useState("");
    const [totalSeats, setTotalSeats] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleImageChange = (e) => {
        if (e.target.files[0]) {
            setImage(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let imageUrl = "";

            if (image) {
                const imageRef = ref(storage, `events/${Date.now()}_${image.name}`);
                const snapshot = await uploadBytes(imageRef, image);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            await addDoc(collection(db, "events"), {
                name,
                venue,
                date,
                price: parseFloat(price),
                totalSeats: parseInt(totalSeats),
                bookedSeats: 0,
                description,
                imageUrl,
                createdAt: new Date().toISOString()
            });

            navigate("/admin");
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Error adding event");
        }
        setLoading(false);
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-6">Add New Event</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-gray-700">Event Name</label>
                    <input
                        type="text"
                        className="w-full border p-2 rounded"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-700">Date & Time</label>
                        <input
                            type="datetime-local"
                            className="w-full border p-2 rounded"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700">Venue</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded"
                            value={venue}
                            onChange={(e) => setVenue(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-700">Price ($)</label>
                        <input
                            type="number"
                            min="0"
                            className="w-full border p-2 rounded"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700">Total Seats</label>
                        <input
                            type="number"
                            min="1"
                            className="w-full border p-2 rounded"
                            value={totalSeats}
                            onChange={(e) => setTotalSeats(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-gray-700">Description</label>
                    <textarea
                        className="w-full border p-2 rounded"
                        rows="3"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                </div>

                <div>
                    <label className="block text-gray-700">Event Image</label>
                    <input
                        type="file"
                        accept="image/*"
                        className="w-full"
                        onChange={handleImageChange}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                >
                    {loading ? "Adding Event..." : "Add Event"}
                </button>
            </form>
        </div>
    );
}
