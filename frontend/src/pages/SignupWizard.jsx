import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser, uploadFile } from '../api/authApi';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Check, ChevronRight, ChevronLeft } from 'lucide-react';

// Steps
const STEPS = [
    { id: 'role', title: 'Role' },
    { id: 'personal', title: 'Personal' },
    { id: 'address', title: 'Address' },
    { id: 'education', title: 'Education' },
    { id: 'documents', title: 'Documents' },
    { id: 'vehicle', title: 'Vehicle' }, // Only for Driver
];

const SignupWizard = () => {
    const navigate = useNavigate();
    const { signUp } = useAuth();

    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        role: '', // 'RIDER' or 'DRIVER'
        email: '',
        password: '',
        name: '', // first + last
        firstName: '',
        lastName: '',
        phoneNumber: '',
        dob: '',
        gender: '',

        address: '',

        education: {
            tenth: { institution: '', year: '', percentage: '' },
            twelfth: { institution: '', year: '', percentage: '' },
            graduation: { institution: '', year: '', percentage: '' },
        },

        documents: {
            aadhar: null,
            pan: null,
            license: null, // Driver only
        },

        vehicle: {
            company: '',
            model: '',
            regNo: '',
            rcNo: '',
            insuranceNo: '',
            year: '',
            hasAc: false,
            audioSystem: '',
            kmDriven: '',
            color: '',
            images: [],
        }
    });

    const steps = formData.role === 'RIDER'
        ? STEPS.filter(s => s.id !== 'vehicle')
        : STEPS;

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleSubmit();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNestedChange = (section, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: { ...prev[section], [field]: value }
        }));
    };

    // File Upload Helper
    const handleFileUpload = async (section, field, file) => {
        if (!file) return;
        try {
            const response = await uploadFile(file);
            const fileUrl = response.data; // URL returned from backend
            setFormData(prev => ({
                ...prev,
                [section]: { ...prev[section], [field]: fileUrl }
            }));
        } catch (error) {
            console.error("File upload failed", error);
            alert("File upload failed");
        }
    };

    const handleSubmit = async () => {
        try {
            // First create supabase auth user (or use existing logic if this replaces signup)
            // Ideally, we register with Supabase first to get UUID
            const { data: authData, error: authError } = await signUp(formData.email, formData.password);

            if (authError) throw authError;

            // Prepare Request Object for Backend
            const backendRequest = {
                id: authData.user.id,
                email: formData.email,
                name: `${formData.firstName} ${formData.lastName}`,
                role: formData.role,
                phoneNumber: formData.phoneNumber,
                dateOfBirth: formData.dob,
                gender: formData.gender,
                address: formData.address,
                aadharCardUrl: formData.documents.aadhar,
                panCardUrl: formData.documents.pan,
                drivingLicenseUrl: formData.documents.license,

                educationDetails: [
                    { level: '10th', institutionName: formData.education.tenth.institution, passingYear: formData.education.tenth.year, percentage: formData.education.tenth.percentage },
                    { level: '12th', institutionName: formData.education.twelfth.institution, passingYear: formData.education.twelfth.year, percentage: formData.education.twelfth.percentage },
                    { level: 'Graduation', institutionName: formData.education.graduation.institution, passingYear: formData.education.graduation.year, percentage: formData.education.graduation.percentage },
                ],

                vehicleDetails: formData.role === 'DRIVER' ? {
                    company: formData.vehicle.company,
                    model: formData.vehicle.model,
                    registrationNumber: formData.vehicle.regNo,
                    rcNumber: formData.vehicle.rcNo,
                    insuranceNumber: formData.vehicle.insuranceNo,
                    yearOfModel: parseInt(formData.vehicle.year),
                    hasAc: formData.vehicle.hasAc,
                    audioSystem: formData.vehicle.audioSystem,
                    kmDriven: parseInt(formData.vehicle.kmDriven),
                    color: formData.vehicle.color,
                    imageUrls: formData.vehicle.images
                } : null
            };

            await registerUser(backendRequest);
            alert("Registration successful! Please check your email for approval.");
            navigate('/login');

        } catch (error) {
            console.error("Registration failed", error);
            alert("Registration failed: " + error.message);
        }
    };

    const renderStep = () => {
        const stepId = steps[currentStep].id;

        switch (stepId) {
            case 'role':
                return (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-center">I want to...</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <Card
                                className={`cursor-pointer hover:border-teal-500 transition-all ${formData.role === 'RIDER' ? 'border-teal-500 ring-2 ring-teal-500/20' : ''}`}
                                onClick={() => handleChange('role', 'RIDER')}
                            >
                                <CardContent className="flex flex-col items-center justify-center p-6">
                                    <span className="text-4xl mb-2">🧑‍🚀</span>
                                    <h3 className="font-semibold text-lg">Rider</h3>
                                </CardContent>
                            </Card>
                            <Card
                                className={`cursor-pointer hover:border-blue-500 transition-all ${formData.role === 'DRIVER' ? 'border-blue-500 ring-2 ring-blue-500/20' : ''}`}
                                onClick={() => handleChange('role', 'DRIVER')}
                            >
                                <CardContent className="flex flex-col items-center justify-center p-6">
                                    <span className="text-4xl mb-2">🚗</span>
                                    <h3 className="font-semibold text-lg">Drive</h3>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                );

            case 'personal':
                return (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>First Name</Label>
                                <Input value={formData.firstName} onChange={(e) => handleChange('firstName', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Last Name</Label>
                                <Input value={formData.lastName} onChange={(e) => handleChange('lastName', e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Password</Label>
                            <Input type="password" value={formData.password} onChange={(e) => handleChange('password', e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Date of Birth</Label>
                                <Input type="date" value={formData.dob} onChange={(e) => handleChange('dob', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Gender</Label>
                                <select
                                    className="w-full h-10 px-3 rounded-md border border-slate-200 bg-white text-sm"
                                    value={formData.gender}
                                    onChange={(e) => handleChange('gender', e.target.value)}
                                >
                                    <option value="">Select</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Contact No</Label>
                            <Input type="tel" value={formData.phoneNumber} onChange={(e) => handleChange('phoneNumber', e.target.value)} />
                        </div>
                    </div>
                );

            case 'address':
                return (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Full Address</Label>
                            <textarea
                                className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={formData.address}
                                onChange={(e) => handleChange('address', e.target.value)}
                                placeholder="Street, City, State, Zip Code"
                            />
                        </div>
                    </div>
                );

            case 'education':
                return (
                    <div className="space-y-6">
                        {['tenth', 'twelfth', 'graduation'].map((level) => (
                            <div key={level} className="space-y-2 border-b pb-4">
                                <h4 className="font-semibold capitalize">{level === 'graduation' ? 'Graduation' : level + ' Standard'}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    <Input placeholder="Institution Name" value={formData.education[level].institution} onChange={(e) => setFormData(p => ({ ...p, education: { ...p.education, [level]: { ...p.education[level], institution: e.target.value } } }))} />
                                    <Input placeholder="Passing Year" value={formData.education[level].year} onChange={(e) => setFormData(p => ({ ...p, education: { ...p.education, [level]: { ...p.education[level], year: e.target.value } } }))} />
                                    <Input placeholder="Percentage" value={formData.education[level].percentage} onChange={(e) => setFormData(p => ({ ...p, education: { ...p.education, [level]: { ...p.education[level], percentage: e.target.value } } }))} />
                                </div>
                            </div>
                        ))}
                    </div>
                );

            case 'documents':
                return (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label>Aadhar Card</Label>
                            <div className="flex items-center gap-2">
                                <Input type="file" onChange={(e) => handleFileUpload('documents', 'aadhar', e.target.files[0])} />
                                {formData.documents.aadhar && <Check className="text-green-500 w-5 h-5" />}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>PAN Card</Label>
                            <div className="flex items-center gap-2">
                                <Input type="file" onChange={(e) => handleFileUpload('documents', 'pan', e.target.files[0])} />
                                {formData.documents.pan && <Check className="text-green-500 w-5 h-5" />}
                            </div>
                        </div>
                        {formData.role === 'DRIVER' && (
                            <div className="space-y-2">
                                <Label>Driving License</Label>
                                <div className="flex items-center gap-2">
                                    <Input type="file" onChange={(e) => handleFileUpload('documents', 'license', e.target.files[0])} />
                                    {formData.documents.license && <Check className="text-green-500 w-5 h-5" />}
                                </div>
                            </div>
                        )}
                    </div>
                );

            case 'vehicle':
                return (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Company (Make)</Label>
                                <Input value={formData.vehicle.company} onChange={(e) => handleNestedChange('vehicle', 'company', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Model</Label>
                                <Input value={formData.vehicle.model} onChange={(e) => handleNestedChange('vehicle', 'model', e.target.value)} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Registration No</Label>
                                <Input value={formData.vehicle.regNo} onChange={(e) => handleNestedChange('vehicle', 'regNo', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>RC Number</Label>
                                <Input value={formData.vehicle.rcNo} onChange={(e) => handleNestedChange('vehicle', 'rcNo', e.target.value)} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Insurance No</Label>
                                <Input value={formData.vehicle.insuranceNo} onChange={(e) => handleNestedChange('vehicle', 'insuranceNo', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Year</Label>
                                <Input type="number" value={formData.vehicle.year} onChange={(e) => handleNestedChange('vehicle', 'year', e.target.value)} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>KM Driven</Label>
                                <Input type="number" value={formData.vehicle.kmDriven} onChange={(e) => handleNestedChange('vehicle', 'kmDriven', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Color</Label>
                                <Input value={formData.vehicle.color} onChange={(e) => handleNestedChange('vehicle', 'color', e.target.value)} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Audio System</Label>
                            <Input value={formData.vehicle.audioSystem} onChange={(e) => handleNestedChange('vehicle', 'audioSystem', e.target.value)} />
                        </div>

                        <div className="flex items-center gap-2">
                            <input type="checkbox" checked={formData.vehicle.hasAc} onChange={(e) => handleNestedChange('vehicle', 'hasAc', e.target.checked)} className="h-4 w-4" />
                            <Label>Has AC?</Label>
                        </div>

                        <div className="space-y-2">
                            <Label>Vehicle Images (Upload 4-5)</Label>
                            <Input type="file" multiple onChange={async (e) => {
                                const files = Array.from(e.target.files);
                                // Upload all and get URLs
                                const urls = [];
                                for (const file of files) {
                                    const res = await uploadFile(file);
                                    urls.push(res.data);
                                }
                                handleNestedChange('vehicle', 'images', urls);
                            }} />
                            {formData.vehicle.images.length > 0 && <span className="text-green-500 text-sm">{formData.vehicle.images.length} images uploaded</span>}
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Card className="max-w-2xl w-full border-0 shadow-xl bg-white/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="text-2xl text-center">Sign Up</CardTitle>
                    <CardDescription className="text-center">
                        Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
                    </CardDescription>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 h-2 rounded-full mt-4 overflow-hidden">
                        <motion.div
                            className="bg-teal-500 h-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                        />
                    </div>
                </CardHeader>

                <CardContent className="mt-4">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderStep()}
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex justify-between mt-8 pt-6 border-t">
                        <Button
                            variant="outline"
                            onClick={handleBack}
                            disabled={currentStep === 0}
                        >
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Back
                        </Button>

                        <Button
                            onClick={handleNext}
                            disabled={!formData.role && currentStep === 0}
                            className="bg-teal-600 hover:bg-teal-700 text-white"
                        >
                            {currentStep === steps.length - 1 ? 'Submit' : 'Next'}
                            {currentStep !== steps.length - 1 && <ChevronRight className="w-4 h-4 ml-2" />}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SignupWizard;
