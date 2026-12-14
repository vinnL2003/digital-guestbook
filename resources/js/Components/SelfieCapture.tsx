import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
    Camera,
    RotateCcw,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    Upload,
    X,
    UserCheck,
} from 'lucide-react';

interface SelfieCaptureProps {
    id?: string;
    title?: string;
    value?: string;
    onChange: (base64: string) => void;
    error?: string;
}

const MAX_DIMENSION = 640;
const JPEG_QUALITY = 0.78;

function compressImageToJpeg(
    source: CanvasImageSource,
    srcWidth: number,
    srcHeight: number,
    mirrorHorizontal = false
): string {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    if (mirrorHorizontal) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
    }

    ctx.drawImage(source, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

export default function SelfieCapture({
    id = 'selfie-capture-section',
    title = 'Ambil Swafoto Pengunjung',
    value,
    onChange,
    error,
}: SelfieCaptureProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isStarting, setIsStarting] = useState(false);
    const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
    const [cameraError, setCameraError] = useState<string | null>(null);

    const stopStream = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraOpen(false);
    }, []);

    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
            }
        };
    }, []);

    const startCamera = useCallback(
        async (mode: 'user' | 'environment' = facingMode) => {
            setCameraError(null);
            setIsStarting(true);

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setIsStarting(false);
                setCameraError(
                    'Browser Anda tidak mendukung akses kamera langsung. Gunakan tombol "Kamera HP / Unggah Foto" di bawah.'
                );
                return;
            }

            // Stop existing stream if switching camera
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: { ideal: mode },
                        width: { ideal: 720 },
                        height: { ideal: 720 },
                    },
                    audio: false,
                });

                streamRef.current = stream;
                setIsCameraOpen(true);

                // Attach stream after video element renders
                requestAnimationFrame(() => {
                    if (videoRef.current && streamRef.current) {
                        videoRef.current.srcObject = streamRef.current;
                        videoRef.current.play().catch(() => {
                            // Autoplay fallback handled by browser playsInline
                        });
                    }
                });
            } catch (err) {
                const domErr = err as DOMException;
                if (domErr?.name === 'NotAllowedError' || domErr?.name === 'PermissionDeniedError') {
                    setCameraError(
                        'Izin kamera ditolak oleh browser. Izinkan akses kamera atau gunakan tombol "Kamera HP / Unggah Foto".'
                    );
                } else if (domErr?.name === 'NotFoundError' || domErr?.name === 'DevicesNotFoundError') {
                    setCameraError(
                        'Kamera tidak ditemukan pada perangkat ini. Silakan gunakan tombol "Kamera HP / Unggah Foto".'
                    );
                } else {
                    setCameraError(
                        'Kamera tidak dapat diakses saat ini. Silakan gunakan tombol "Kamera HP / Unggah Foto".'
                    );
                }
                setIsCameraOpen(false);
            } finally {
                setIsStarting(false);
            }
        },
        [facingMode]
    );

    const handleSwitchCamera = () => {
        const nextMode = facingMode === 'user' ? 'environment' : 'user';
        setFacingMode(nextMode);
        startCamera(nextMode);
    };

    const handleCapture = () => {
        const video = videoRef.current;
        if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

        const base64 = compressImageToJpeg(
            video,
            video.videoWidth,
            video.videoHeight,
            facingMode === 'user'
        );

        if (base64) {
            onChange(base64);
            stopStream();
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setCameraError(null);
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const base64 = compressImageToJpeg(img, img.width, img.height, false);
                if (base64) {
                    onChange(base64);
                    stopStream();
                }
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const handleRetake = () => {
        onChange('');
        startCamera(facingMode);
    };

    return (
        <div id={id} className="space-y-3">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleFileUpload}
                className="hidden"
            />

            {/* Preview if selfie already captured */}
            {value ? (
                <div className="rounded-2xl p-4 bg-[#E7F6F9]/60 dark:bg-[#072530]/85 border-2 border-[#14A2BA]/50 dark:border-[#14A2BA]/45 flex flex-col sm:flex-row items-center gap-4">
                    <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-[#125D72] dark:border-[#EFE62F]/60 shadow-md shrink-0 bg-zinc-900">
                        <img
                            src={value}
                            alt="Swafoto Tamu"
                            className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow">
                            <CheckCircle2 className="w-3 h-3" />
                            Sah
                        </span>
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2.5">
                        <div>
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                <UserCheck className="w-4 h-4" />
                                <span>Swafoto Kunjungan Tersimpan</span>
                            </div>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                                Foto ini akan ditampilkan pada E-Badge digital Anda untuk verifikasi petugas keamanan.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <button
                                type="button"
                                onClick={handleRetake}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#E7F6F9] dark:bg-[#0B3543] dark:hover:bg-[#125D72] border border-[#14A2BA]/45 text-xs font-bold text-[#125D72] dark:text-[#E7F6F9] transition-all active:scale-95"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Ambil Ulang Kamera</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-zinc-50 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-[#D9D9D9] dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-all active:scale-95"
                            >
                                <Upload className="w-3.5 h-3.5" />
                                <span>Ganti Foto</span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : isCameraOpen ? (
                /* Live Camera Viewfinder */
                <div className="rounded-2xl overflow-hidden border-2 border-[#14A2BA] bg-zinc-950 shadow-lg space-y-0">
                    <div className="relative aspect-[4/3] sm:aspect-video w-full bg-black overflow-hidden flex items-center justify-center">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                        />

                        {/* Subtle Face Guide Overlay */}
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="w-40 h-52 sm:w-48 sm:h-60 rounded-full border-2 border-dashed border-[#EFE62F]/75 shadow-[0_0_0_9999px_rgba(0,0,0,0.22)]" />
                        </div>

                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-semibold backdrop-blur-sm flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                            <span>Arahkan wajah ke dalam bingkai</span>
                        </div>

                        <button
                            type="button"
                            onClick={stopStream}
                            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors"
                            title="Tutup Kamera"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="p-3 sm:p-4 bg-[#0B3543] flex flex-wrap items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={handleSwitchCamera}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#072530] hover:bg-[#125D72] border border-[#14A2BA]/40 text-xs font-semibold text-[#E7F6F9] transition-all"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Putar Kamera</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleCapture}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EFE62F] hover:bg-[#e5dc1f] text-[#125D72] font-black text-xs sm:text-sm shadow-lg transition-all active:scale-95"
                        >
                            <Camera className="w-4 h-4" />
                            <span>Ambil Swafoto</span>
                        </button>
                    </div>
                </div>
            ) : (
                /* Initial Prompt Box */
                <div
                    className={`rounded-2xl p-5 border-2 border-dashed bg-[#E7F6F9]/55 dark:bg-[#072530]/80 text-center space-y-3 transition-colors ${
                        error
                            ? 'border-rose-400 dark:border-rose-500/70'
                            : 'border-[#14A2BA]/45 dark:border-[#125D72]'
                    }`}
                >
                    <div className="w-12 h-12 rounded-2xl bg-[#EFE62F] text-[#125D72] dark:bg-[#14A2BA]/20 dark:text-[#EFE62F] flex items-center justify-center mx-auto shadow-sm">
                        <Camera className="w-6 h-6" />
                    </div>

                    <div className="space-y-1 max-w-md mx-auto">
                        <h4 className="text-xs sm:text-sm font-bold text-[#125D72] dark:text-white">
                            {title}
                        </h4>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            Swafoto digunakan sebagai identifikasi visual resmi pada E-Badge tamu dan verifikasi pos keamanan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                        <button
                            type="button"
                            disabled={isStarting}
                            onClick={() => startCamera(facingMode)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#125D72] to-[#14A2BA] hover:from-[#14A2BA] hover:to-[#125D72] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#14A2BA]/20 transition-all active:scale-95 disabled:opacity-50"
                        >
                            <Camera className="w-4 h-4 text-[#EFE62F]" />
                            <span>{isStarting ? 'Membuka Kamera...' : 'Buka Kamera Swafoto'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#E7F6F9] dark:bg-[#0B3543] dark:hover:bg-[#125D72] border border-[#14A2BA]/40 text-xs font-semibold text-[#125D72] dark:text-[#E7F6F9] transition-all active:scale-95"
                        >
                            <Upload className="w-3.5 h-3.5 text-[#14A2BA]" />
                            <span>Kamera HP / Unggah Foto</span>
                        </button>
                    </div>
                </div>
            )}

            {(cameraError || error) && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                    <span>{cameraError || error}</span>
                </div>
            )}
        </div>
    );
}
