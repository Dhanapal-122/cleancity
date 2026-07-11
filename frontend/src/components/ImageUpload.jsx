import React, { useState, useRef } from 'react';
import { Upload, X, Loader, Camera, Image as ImageIcon, Sparkles, Brain, CheckCircle } from 'lucide-react';
import { analyzeImage } from '../utils/api';

export default function ImageUpload({ onImageProcessed, currentImage }) {
    const [uploading, setUploading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [preview, setPreview] = useState(currentImage || null);
    const [error, setError] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [stream, setStream] = useState(null);
    const [aiResult, setAiResult] = useState(null);
    const [currentFile, setCurrentFile] = useState(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);

    // Start camera
    const startCamera = async () => {
        try {
            setError(null);
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            });

            setStream(mediaStream);
            setShowCamera(true);

            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            }, 100);
        } catch (err) {
            console.error('Camera error:', err);
            setError('Unable to access camera. Please check permissions or use file upload instead.');
        }
    };

    // Stop camera
    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setShowCamera(false);
    };

    // Capture photo from camera
    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(async (blob) => {
            if (blob) {
                const previewUrl = URL.createObjectURL(blob);
                setPreview(previewUrl);
                setCurrentFile(blob);
                stopCamera();
                await processImage(blob);
            }
        }, 'image/jpeg', 0.8);
    };

    // Handle file selection
    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Image must be less than 5MB');
            return;
        }

        setError(null);
        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);
        setCurrentFile(file);

        await processImage(file);
    };

    // Process image with AI
    const processImage = async (fileToUse) => {
        const file = fileToUse || currentFile;
        if (!file) return;

        setAnalyzing(true);
        setError(null);

        try {
            const result = await analyzeImage(file);
            console.log('AI Analysis Result:', result);
            setAiResult(result);
            onImageProcessed(result);
        } catch (error) {
            console.error('Analysis error:', error);
            setError(error.message || 'Failed to analyze image with AI');
        } finally {
            setAnalyzing(false);
        }
    };

    // Remove image
    const handleRemove = () => {
        setPreview(null);
        setError(null);
        setAiResult(null);
        setCurrentFile(null);
        onImageProcessed(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Cleanup on unmount
    React.useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-gray-700">
                    Waste Image {analyzing && <span className="text-emerald-500 animate-pulse">(AI Analyzing...)</span>}
                </label>
            </div>

            {error && (
                <div className="p-3 bg-red-50 border-2 border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2 animate-shake">
                    <X className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Camera View */}
            {showCamera && (
                <div className="animate-scale-in">
                    <div className="relative bg-black rounded-3xl overflow-hidden border-4 border-emerald-500 shadow-2xl">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-80 object-cover" />
                        <canvas ref={canvasRef} className="hidden" />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6">
                            <div className="flex justify-center gap-6">
                                <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all border-4 border-emerald-500 group"
                                >
                                    <div className="w-14 h-14 bg-emerald-500 rounded-full group-hover:bg-emerald-600 transition-colors flex items-center justify-center">
                                        <Camera className="text-white w-8 h-8" />
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={stopCamera}
                                    className="px-6 py-3 bg-white/10 backdrop-blur-md text-white rounded-2xl font-bold hover:bg-white/20 transition-all flex items-center gap-2"
                                >
                                    <X className="w-5 h-5" />
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Preview & AI Result */}
            {preview && !showCamera && (
                <div className="space-y-4">
                    <div className="relative group overflow-hidden rounded-3xl border-4 border-emerald-100 shadow-xl transition-all hover:border-emerald-300">
                        <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-72 object-cover"
                        />

                        {/* Bounding Boxes Visualization */}
                        {aiResult && aiResult.boundingBoxes && !analyzing && (
                            <div className="absolute inset-0 pointer-events-none">
                                {aiResult.boundingBoxes.map((item, index) => (
                                    <div
                                        key={index}
                                        className="absolute border-2 border-emerald-400 bg-emerald-400/20 rounded-lg animate-pulse-slow"
                                        style={{
                                            left: `${item.box[0] * 100}%`,
                                            top: `${item.box[1] * 100}%`,
                                            width: `${(item.box[2] - item.box[0]) * 100}%`,
                                            height: `${(item.box[3] - item.box[1]) * 100}%`
                                        }}
                                    >
                                        <span className="absolute -top-6 left-0 bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-lg uppercase whitespace-nowrap">
                                            {item.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {analyzing && (
                            <div className="absolute inset-0 bg-emerald-900/60 flex flex-col items-center justify-center backdrop-blur-sm animate-fade-in">
                                <div className="bg-white/90 p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-4">
                                    <div className="relative">
                                        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                        <Brain className="absolute inset-0 m-auto w-8 h-8 text-emerald-600 animate-pulse" />
                                    </div>
                                    <div className="text-center">
                                        <h4 className="font-bold text-emerald-900">AI Analysis in Progress</h4>
                                        <p className="text-sm text-emerald-700">Identifying waste type and objects...</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {!analyzing && (
                            <div className="absolute top-4 right-4 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => processImage(null)}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 rounded-2xl shadow-2xl transition-all hover:scale-110 group z-10"
                                    title="Auto Detect Issue"
                                >
                                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-2xl shadow-2xl transition-all hover:scale-110 group z-10"
                                >
                                    <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* AI Detection Card */}
                    {aiResult && !analyzing && (
                        <div className="bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-3xl p-5 shadow-lg animate-slide-up">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2.5 bg-emerald-500 rounded-2xl shadow-lg">
                                    <Brain className="w-6 h-6 text-white animate-pulse" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-emerald-900">AI Waste Analysis</h4>
                                        <button
                                            type="button"
                                            onClick={() => processImage(null)}
                                            className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-bold hover:bg-emerald-200 transition-colors flex items-center gap-1"
                                        >
                                            <Sparkles className="w-3 h-3" />
                                            RE-SCAN
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                                        <CheckCircle className="w-3 h-3" />
                                        <span>Confidence Score: {Math.round(aiResult.confidence * 100)}%</span>
                                    </div>
                                </div>
                            </div>



                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-white p-3 rounded-2xl border border-emerald-100">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Detected Type</p>
                                    <p className="font-bold text-emerald-700 capitalize text-sm">{aiResult.type.replace('-', ' ')}</p>
                                </div>
                                <div className="bg-white p-3 rounded-2xl border border-emerald-100">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">AI Status</p>
                                    <p className="font-bold text-emerald-500 text-sm">Verified</p>
                                </div>
                            </div>

                            <div className="bg-emerald-100/50 p-3 rounded-2xl italic text-sm text-emerald-800 border border-emerald-200">
                                "{aiResult.description}"
                            </div>
                            <p className="mt-3 text-[10px] text-emerald-600 text-center font-medium">
                                Parameters automatically synced with report form
                            </p>
                        </div>
                    )}
                </div>
            )
            }

            {/* Upload Options */}
            {
                !preview && !showCamera && (
                    <div className="grid grid-cols-1 gap-4">
                        <button
                            type="button"
                            onClick={startCamera}
                            className="group relative bg-white border-2 border-emerald-100 hover:border-emerald-500 rounded-3xl p-8 text-center transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="relative flex flex-col items-center gap-4">
                                <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-xl group-hover:rotate-6 transition-transform">
                                    <Camera className="w-10 h-10 text-white" />
                                </div>
                                <div>
                                    <p className="text-emerald-900 font-bold text-xl">Take Photo</p>
                                    <p className="text-emerald-600 text-sm font-medium">Auto-detect waste with AI</p>
                                </div>
                            </div>
                        </button>

                        <label className="group relative bg-white border-2 border-dashed border-gray-200 hover:border-emerald-500 rounded-3xl p-8 text-center cursor-pointer transition-all duration-500 hover:shadow-2xl">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <div className="flex flex-col items-center gap-4">
                                <div className="w-20 h-20 bg-gray-100 group-hover:bg-emerald-100 rounded-3xl flex items-center justify-center shadow-inner transition-colors">
                                    <Upload className="w-10 h-10 text-gray-400 group-hover:text-emerald-500 transition-colors" />
                                </div>
                                <div>
                                    <p className="text-gray-700 group-hover:text-emerald-900 font-bold text-xl transition-colors">Upload Image</p>
                                    <p className="text-gray-500 group-hover:text-emerald-600 text-sm font-medium transition-colors">Select from your gallery</p>
                                </div>
                            </div>
                        </label>
                    </div>
                )
            }
        </div >
    );
}