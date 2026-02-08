import React, { useEffect, useState } from 'react';
import { getPendingUsers, approveUser, rejectUser } from '../api/authApi';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Check, X } from 'lucide-react';

const AdminDashboard = () => {
    const [pendingUsers, setPendingUsers] = useState([]);

    useEffect(() => {
        loadPendingUsers();
    }, []);

    const loadPendingUsers = async () => {
        try {
            const response = await getPendingUsers();
            setPendingUsers(response.data);
        } catch (error) {
            console.error("Failed to load pending users", error);
        }
    };

    const handleApprove = async (id) => {
        try {
            await approveUser(id);
            alert("User approved!");
            loadPendingUsers();
        } catch (error) {
            console.error("Failed to approve user", error);
        }
    };

    const handleReject = async (id) => {
        try {
            await rejectUser(id);
            alert("User rejected.");
            loadPendingUsers();
        } catch (error) {
            console.error("Failed to reject user", error);
        }
    };

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8">Admin Dashboard - Pending Approvals</h1>

            {pendingUsers.length === 0 ? (
                <p className="text-slate-500">No pending users.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pendingUsers.map(user => (
                        <Card key={user.id} className="bg-white shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-xl font-bold">
                                    {user.name}
                                </CardTitle>
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.role === 'DRIVER' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                    {user.role}
                                </span>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2 text-sm text-slate-600">
                                    <p><strong>Email:</strong> {user.email}</p>
                                    <p><strong>Phone:</strong> {user.phoneNumber}</p>
                                    <p><strong>DOB:</strong> {user.dateOfBirth}</p>

                                    {user.role === 'DRIVER' && user.vehicle && (
                                        <div className="mt-4 p-2 bg-slate-50 rounded">
                                            <p className="font-semibold mb-1">Vehicle Details:</p>
                                            <p>{user.vehicle.company} {user.vehicle.model} ({user.vehicle.yearOfModel})</p>
                                            <p>Reg: {user.vehicle.registrationNumber}</p>
                                        </div>
                                    )}

                                    <div className="flex gap-2 mt-4">
                                        <a href={`http://localhost:8080${user.aadharCardUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline text-xs">View Aadhar</a>
                                        {user.role === 'DRIVER' && (
                                            <a href={`http://localhost:8080${user.drivingLicenseUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline text-xs">View License</a>
                                        )}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 mt-6">
                                    <Button variant="destructive" size="sm" onClick={() => handleReject(user.id)}>
                                        <X className="w-4 h-4 mr-1" /> Reject
                                    </Button>
                                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(user.id)}>
                                        <Check className="w-4 h-4 mr-1" /> Approve
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
