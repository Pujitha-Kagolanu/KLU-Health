import { useState, useRef, useEffect } from 'react'
import { Video, VideoOff, PhoneOff, Camera, Hand } from 'lucide-react'

export function ConnectVirtually() {
    const [isConnected, setIsConnected] = useState(false)
    const [isCameraOn, setIsCameraOn] = useState(true)
    const [isHandRaised, setIsHandRaised] = useState(false)
    const [stream, setStream] = useState(null)
    const videoRef = useRef(null)

    const connectNow = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                video: true, 
                audio: false 
            })
            setStream(mediaStream)
            setIsConnected(true)
            setIsCameraOn(true)
            setIsHandRaised(false)
        } catch (err) {
            console.error("Camera access error:", err)
            alert("Unable to access camera. Please check permissions.")
        }
    }

    const disconnect = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop())
        }
        setStream(null)
        setIsConnected(false)
    }

    const toggleCamera = () => {
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0]
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled
                setIsCameraOn(videoTrack.enabled)
            }
        }
    }

    // Attach stream to video element when connected
    useEffect(() => {
        if (isConnected && stream && videoRef.current) {
            videoRef.current.srcObject = stream
        }
    }, [isConnected, stream])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop())
            }
        }
    }, [stream])

    return (
        <div className="w-full max-w-4xl mx-auto mt-4">
            {!isConnected ? (
                /* Initial Join Screen */
                <div className="bg-slate-900 text-slate-100 rounded-3xl p-12 text-center shadow-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[400px] transition-all duration-500">
                    <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-400 mb-6 border border-indigo-500/20 animate-pulse">
                        <Video className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-black tracking-tight mb-2 uppercase">Secure Telehealth Session</h2>
                    <p className="text-slate-400 text-sm max-w-sm mb-8 leading-relaxed">
                        Connect virtually with board-certified practitioners using high-definition, encrypted video streams.
                    </p>
                    <button 
                        onClick={connectNow}
                        className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold tracking-widest text-xs shadow-lg shadow-indigo-600/30 hover:scale-105 transition active:scale-95 flex items-center gap-2"
                    >
                        CONNECT VIRTUAL NOW
                    </button>
                </div>
            ) : (
                /* Google Meet Style UI */
                <div className="bg-slate-950 text-slate-100 rounded-3xl shadow-2xl border border-slate-900 overflow-hidden flex flex-col min-h-[500px] relative transition-all duration-500">
                    
                    {/* Video Container */}
                    <div className="flex-1 flex items-center justify-center p-4 relative bg-slate-900">
                        {isCameraOn ? (
                            <video 
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                muted // Mute local preview to prevent audio feedback
                                className="w-full max-w-3xl aspect-video rounded-2xl object-cover shadow-2xl border border-slate-800 bg-black scale-x-[-1]" 
                            />
                        ) : (
                            <div className="w-full max-w-3xl aspect-video rounded-2xl bg-slate-800 border border-slate-700 flex flex-col items-center justify-center shadow-2xl">
                                <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center text-slate-500 mb-4">
                                    <VideoOff className="w-12 h-12" />
                                </div>
                                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Camera is Turned Off</span>
                            </div>
                        )}

                        {/* Top Indicator */}
                        <div className="absolute top-8 left-8 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                            <span className="text-[10px] font-black tracking-widest uppercase">LIVE PREVIEW</span>
                        </div>

                        {/* Hand Raised Indicator */}
                        {isHandRaised && (
                            <div className="absolute bottom-8 left-8 bg-amber-500 px-3 py-1.5 rounded-xl border border-amber-400 flex items-center gap-2 text-white animate-bounce">
                                <Hand className="w-4 h-4" />
                                <span className="text-[10px] font-black tracking-widest uppercase">Hand Raised</span>
                            </div>
                        )}
                    </div>

                    {/* Bottom Google Meet style control bar */}
                    <div className="bg-slate-950 border-t border-slate-900 p-6 flex justify-center items-center gap-4">
                        <button 
                            onClick={() => setIsHandRaised(!isHandRaised)}
                            className={`p-4 rounded-full border transition-all duration-300 ${isHandRaised ? 'bg-amber-500 border-amber-400 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/30' : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-white'}`}
                            title="Raise Hand"
                        >
                            <Hand className="w-5 h-5" />
                        </button>

                        <button 
                            onClick={disconnect}
                            className="p-4 rounded-full bg-red-600 hover:bg-red-500 text-white border border-red-700 shadow-lg shadow-red-600/30 hover:scale-105 transition active:scale-95 flex items-center gap-2"
                            title="Disconnect Session"
                        >
                            <PhoneOff className="w-5 h-5" />
                        </button>
                    </div>

                </div>
            )}
        </div>
    )
}
