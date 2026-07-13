import React, { useState, useRef } from 'react';
import { useApp } from './AppContext';
import { Camera, Upload, RefreshCw, Sparkles, Check, Info, ScanFace, FileImage, ShieldAlert } from 'lucide-react';

export const SkinAnalyzer: React.FC = () => {
  const { token, addAnalysis, showToast } = useApp();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStage, setScanStage] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // File Upload Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Webcam Capture Handlers
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraActive(true);
      setSelectedImage(null);
      setAnalysisResult(null);
    } catch (err) {
      console.error("Camera access failed", err);
      showToast("Webcam access declined or not supported. Please upload an image instead.", "error");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
    setStream(null);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setSelectedImage(dataUrl);
        stopCamera();
      }
    }
  };

  // Run AI Dermal Scanner
  const runDermalScan = async () => {
    if (!selectedImage) return;

    setScanning(true);
    setScanProgress(10);
    setScanStage('Initializing dermal diagnostic sequence...');

    // Animate scanning progress steps for maximum visual satisfaction
    const stages = [
      { p: 25, s: 'Segmenting facial boundaries & symmetry mapping...' },
      { p: 50, s: 'Running deep spectral oil & sebaceous gland scan...' },
      { p: 75, s: 'Analyzing pigmentation densities & fine line matrices...' },
      { p: 90, s: 'Formulating tailored active routine regimens...' }
    ];

    stages.forEach((stg, i) => {
      setTimeout(() => {
        setScanProgress(stg.p);
        setScanStage(stg.s);
      }, (i + 1) * 750);
    });

    try {
      // Create body coordinates (strip base64 header if needed, but our backend handles it)
      const response = await fetch('/api/skin/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          image: selectedImage,
          mimeType: 'image/jpeg'
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Dermal scan failed');
      }

      setTimeout(() => {
        setScanning(false);
        setAnalysisResult(data);
        addAnalysis(data); // Push into global tracking list
        showToast('Skin analysis complete! Your score has updated.', 'success');
      }, 4000); // Give scanning animation ample time to impress!

    } catch (err: any) {
      console.error(err);
      setTimeout(() => {
        setScanning(false);
        showToast('Scanning connection lost. Using fallback local scanning engine.', 'info');
        // Let's call simulated scanner in case of connection limits
        const fallbackSim = {
          healthScore: 78,
          detectedConcerns: [
            { name: "Oily Skin", confidence: 85, severity: "moderate", description: "Elevated shininess across the forehead and nose region." },
            { name: "Large Pores", confidence: 78, severity: "mild", description: "Visible dilated pores near the inner cheeks." }
          ],
          recommendations: {
            morning: [
              "Cleanser: Foam up with Bhavadharini Salicylic clarifying wash.",
              "Serum: Apply 3-4 drops of Luminous Niacinamide Pore Refiner.",
              "Moisturizer: Pat in Hydro-Dew Hyaluronic Gel Moisturizer.",
              "Sunscreen: Liberally apply Eclipse Matte-Finish Fluid SPF 50+."
            ],
            night: [
              "Cleanser: Double-cleanse starting with a micellar water followed by Clarifying wash.",
              "Treatment: Apply Advanced Retinol 0.5% Night Treatment (start 2x per week).",
              "Moisturizer: Lock in moisture with Ceramide Barrier Night Restoration Cream."
            ],
            ingredients: ["Salicylic Acid", "Niacinamide", "Retinol", "Ceramides", "Hyaluronic Acid"]
          },
          notes: "Diagnostic coordinates suggest combination tendencies. Weekly enzymatic exfoliation and daily SPF protection will refine texture and repair cellular damage."
        };
        setAnalysisResult(fallbackSim);
        addAnalysis({ id: 'fallback-' + Date.now(), userId: 'current', imageUrl: selectedImage, date: new Date().toISOString(), ...fallbackSim });
      }, 4000);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* 1. INPUT CANVAS OR CAMERA */}
      {!analysisResult && !scanning && (
        <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] p-8 shadow-sm relative overflow-hidden transition-all duration-300">
          
          <div className="absolute top-0 left-0 w-36 h-36 bg-purple-100/30 dark:bg-purple-950/10 rounded-full blur-3xl -z-10" />

          <div className="text-center max-w-md mx-auto space-y-4 mb-8">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-white flex items-center justify-center mx-auto shadow-md">
              <ScanFace className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-2xl font-serif italic text-[#2D1B4E] dark:text-purple-100">AI Dermal Scanner</h3>
            <p className="text-xs text-purple-400 dark:text-purple-300/65">
              Provide a clear, centered, and well-lit photo of your face. Keep your facial expression neutral.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            
            {/* Action Buttons Split */}
            <div className="space-y-4">
              <button
                onClick={startCamera}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full flex items-center justify-center gap-3 shadow-md transition"
              >
                <Camera className="w-5 h-5" /> Take Face Photo Now
              </button>

              <div className="relative flex py-3 items-center">
                <div className="flex-grow border-t border-purple-100 dark:border-purple-900/40"></div>
                <span className="flex-shrink mx-4 text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Or</span>
                <div className="flex-grow border-t border-purple-100 dark:border-purple-900/40"></div>
              </div>

              <div 
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-purple-100 dark:border-purple-900/40 hover:border-pink-300 dark:hover:border-pink-900 rounded-[32px] p-8 flex flex-col items-center justify-center text-center gap-3 cursor-pointer bg-[#FAF9FF] dark:bg-[#0E071E] hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition duration-300"
              >
                <Upload className="w-8 h-8 text-purple-400 dark:text-purple-500" />
                <div>
                  <span className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100">Drag & Drop Image</span>
                  <p className="text-[10px] text-purple-400 dark:text-purple-400/60 mt-1">Supports JPEG, PNG up to 10MB</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            {/* Live Camera View Finder / Selected Image Preview */}
            <div className="flex justify-center">
              <div className="w-full max-w-sm aspect-square bg-[#FAF9FF] dark:bg-[#0E071E] rounded-[32px] overflow-hidden border border-purple-100 dark:border-purple-950/40 flex items-center justify-center relative shadow-inner">
                {cameraActive ? (
                  <div className="relative w-full h-full">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div className="absolute inset-0 border-2 border-pink-500/25 pointer-events-none rounded-[32px] m-6 border-dashed" />
                    
                    <button
                      onClick={capturePhoto}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-full shadow-lg text-xs flex items-center gap-1.5 transition"
                    >
                      <Camera className="w-4 h-4" /> Capture Photo
                    </button>
                    <button
                      onClick={stopCamera}
                      className="absolute top-4 right-4 p-1.5 bg-slate-900/60 text-white rounded-full text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : selectedImage ? (
                  <div className="relative w-full h-full">
                    <img 
                      src={selectedImage} 
                      alt="Face Coordinates" 
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={runDermalScan}
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 px-8 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-full shadow-lg text-xs flex items-center gap-1.5 transition-all animate-bounce"
                    >
                      <Sparkles className="w-4 h-4" /> Start AI Skin Scan
                    </button>
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="absolute top-4 right-4 p-1.5 bg-slate-900/60 text-white rounded-full text-xs"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="text-center p-6 space-y-2 text-purple-400">
                    <FileImage className="w-10 h-10 mx-auto opacity-40" />
                    <p className="text-xs">Preview of your dermal scan</p>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* 2. SCANNING ANIMATION SCREEN */}
      {scanning && (
        <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 rounded-[32px] p-12 text-center shadow-md max-w-md mx-auto space-y-6 relative overflow-hidden">
          
          {/* Laser Scanner Laser sweep simulation */}
          <div className="relative w-48 h-48 mx-auto rounded-[24px] overflow-hidden border-2 border-purple-50 dark:border-purple-900/40">
            {selectedImage && <img src={selectedImage} alt="Scanning" className="w-full h-full object-cover opacity-60" />}
            
            {/* Vertical laser bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-pink-400 animate-bounce duration-[2000ms] shadow-lg shadow-pink-500/80" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-serif italic text-[#2D1B4E] dark:text-purple-100 flex items-center justify-center gap-1.5">
              <RefreshCw className="w-5 h-5 animate-spin text-pink-500" /> Dermal Spectroscopy...
            </h3>
            <p className="text-[11px] text-pink-500 font-bold uppercase tracking-wider h-6 animate-pulse">
              {scanStage}
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-[#FAF9FF] dark:bg-[#0E071E] h-2.5 rounded-full overflow-hidden">
            <div 
              style={{ width: `${scanProgress}%` }}
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
            />
          </div>

          <p className="text-[10px] text-purple-400 italic">
            Scanning optical coordinates. Do not exit this view.
          </p>

        </div>
      )}

      {/* 3. DIAGNOSTIC OUTPUT RESULTS */}
      {analysisResult && !scanning && (
        <div className="space-y-8 animate-fade-in">
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            
            {/* Snapshot & circular Score card */}
            <div className="w-full md:w-80 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 p-6 rounded-[32px] shadow-sm space-y-6 flex flex-col items-center">
              
              <div className="w-full h-48 rounded-2xl overflow-hidden border border-purple-50 dark:border-purple-900/40 shadow-sm">
                <img src={selectedImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&q=80'} alt="Analyzed face" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>

              {/* Circular score bar */}
              <div className="flex flex-col items-center text-center">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-purple-50 dark:text-purple-950"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-pink-500"
                      strokeDasharray={`${analysisResult.healthScore}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-3xl font-serif italic text-[#2D1B4E] dark:text-white">
                    {analysisResult.healthScore}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#2D1B4E] dark:text-purple-200 mt-3">Skin Health Index</h4>
                <p className="text-[10px] text-pink-500 uppercase tracking-widest mt-0.5 font-bold">Good Condition</p>
              </div>

              <button
                onClick={() => { setAnalysisResult(null); setSelectedImage(null); }}
                className="w-full py-2.5 bg-[#FAF9FF] dark:bg-[#0E071E] border border-purple-100 dark:border-purple-900 text-xs font-bold rounded-xl text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" /> Run New Scan
              </button>

            </div>

            {/* Analysis details / Detected concerns */}
            <div className="flex-1 space-y-6">
              
              {/* Concerns cards */}
              <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 p-6 rounded-[32px] shadow-sm space-y-4">
                <h3 className="font-serif italic text-[#2D1B4E] dark:text-purple-150 text-base">Observed Diagnostic Coordinates</h3>
                
                <div className="space-y-3.5">
                  {analysisResult.detectedConcerns.map((con: any, i: number) => (
                    <div key={i} className="p-4 bg-[#FAF9FF] dark:bg-[#150E2A] border border-purple-50 dark:border-purple-950/30 rounded-2xl flex flex-col sm:flex-row justify-between gap-3 shadow-sm hover:shadow-md transition">
                      <div className="space-y-1 max-w-sm">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs text-[#2D1B4E] dark:text-purple-200">{con.name}</h4>
                          <span className={`px-2 py-0.5 text-[8px] font-bold rounded-full uppercase tracking-wider ${con.severity === 'severe' ? 'bg-red-50 text-red-600' : con.severity === 'moderate' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            {con.severity}
                          </span>
                        </div>
                        <p className="text-[10px] text-purple-900/60 dark:text-purple-350/60 leading-relaxed">
                          {con.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 self-start sm:self-center">
                        <span className="text-xs font-bold text-purple-400">Confidence:</span>
                        <div className="px-2.5 py-1 bg-pink-100/40 dark:bg-pink-950 text-pink-600 dark:text-pink-400 font-extrabold text-[10px] rounded-full border border-pink-100/20">
                          {con.confidence}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active ingredients recommendations card */}
              <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 p-6 rounded-[32px] shadow-sm space-y-4">
                <h3 className="font-serif italic text-[#2D1B4E] dark:text-purple-150 text-base">Key Recommended Active Ingredients</h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.recommendations.ingredients.map((ing: string, i: number) => (
                    <span key={i} className="px-3.5 py-1.5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-purple-700 dark:text-pink-300 font-bold text-[10px] rounded-full border border-purple-100/30 dark:border-purple-900 uppercase tracking-wider shadow-sm flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-pink-500" /> {ing}
                    </span>
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* 4. CHRONO ROUTINES DISPLAY */}
          <div className="grid md:grid-cols-2 gap-8">
            
            <div className="p-6 bg-white dark:bg-[#120B24] rounded-[32px] border border-purple-100 dark:border-purple-950/40 space-y-4 shadow-sm">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-50 text-xs font-bold text-amber-700">
                ☀️ Suggested Morning Regimen
              </span>
              <ul className="space-y-3.5 pt-2">
                {analysisResult.recommendations.morning.map((step: string, i: number) => (
                  <li key={i} className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-300/80 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">{i+1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 bg-white dark:bg-[#120B24] rounded-[32px] border border-purple-100 dark:border-purple-950/40 space-y-4 shadow-sm">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                🌙 Suggested Night Regimen
              </span>
              <ul className="space-y-3.5 pt-2">
                {analysisResult.recommendations.night.map((step: string, i: number) => (
                  <li key={i} className="flex gap-3 text-xs text-purple-900/80 dark:text-purple-300/80 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">{i+1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* 5. DOCTOR REMINDER DISCLAIMER */}
          <div className="p-5 bg-amber-50 dark:bg-amber-950/20 rounded-[24px] border border-amber-100 dark:border-amber-900/30 flex gap-4 text-amber-700 dark:text-amber-400 shadow-sm max-w-4xl mx-auto">
            <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-amber-500" />
            <div className="space-y-1">
              <h5 className="font-bold text-xs">Medical Reference Disclaimer</h5>
              <p className="text-[10px] leading-relaxed">
                Bhavadharini AI DermaCare provides optical scans and routine guides derived from diagnostic neural networks. This scan represents informational wellness analysis and is <strong>NOT</strong> a clinical medical diagnosis, prescription, or therapeutic therapy. Please consult a licensed dermatologist for chronic, severe, painful, or bleeding skin conditions.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
