import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await signOut();
        navigate("/login");
    };

    return (
        <nav className="bg-blue-600 text-white p-4 shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-xl font-bold">RideWithMe</Link>
                <div className="space-x-4">
                    {!user ? (
                        <>
                            <Link to="/login" className="hover:underline">Login</Link>
                            <Link to="/signup" className="hover:underline">Signup</Link>
                        </>
                    ) : (
                        <>
                            <span className="font-semibold">Hello, {user.email} ({user.role})</span>
                            {user.role === "DRIVER" && (
                                <Link to="/create-ride" className="hover:underline">Create Ride</Link>
                            )}
                            <Link to="/my-rides" className="hover:underline">My Rides</Link>
                            <Link to="/search" className="hover:underline">Search Rides</Link>
                            <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600">Logout</button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
