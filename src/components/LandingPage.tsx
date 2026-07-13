import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Sparkles, ScanFace, Droplet, BrainCircuit, Heart, Star, ChevronDown, ChevronUp, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

interface LandingPageProps {
  onOpenAuth: (mode?: 'login' | 'register') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const { setView, user } = useApp();
  const [faqOpen, setFaqOpen] = useState<{ [key: number]: boolean }>({
    0: true // Keep first open by default
  });

  const toggleFaq = (index: number) => {
    setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const faqs = [
    {
      q: "How does the AI Skin Analyzer work?",
      a: "Bhavadharini AI utilizes cutting-edge computer vision models powered by Google Gemini. When you take or upload a clear, well-lit photo of your face, our models analyze key visual indicators including sebum distribution, pore structures, pigmentation levels, and redness, then cross-reference these with dermatologist guidelines to generate a highly personalized diagnosis and custom routine suggestion."
    },
    {
      q: "Is this analysis a replacement for a dermatologist?",
      a: "No. Our AI platform provides informational scanning and wellness tracking. It is designed to help you understand your skin tendencies, discover suitable active ingredients, and optimize your routines. It does not provide medical diagnoses, prescriptions, or clinical treatments. For severe, chronic, or painful skin conditions, we always recommend consulting a board-certified dermatologist."
    },
    {
      q: "Are the suggested ingredients safe for sensitive skin?",
      a: "All suggested ingredients are categorized with suitability flags. For sensitive skin, the AI prioritizes soothing, barrier-repair agents like Ceramides, Centella Asiatica, and low-concentration Niacinamide, while carefully warning against high-strength exfoliants or pure retinoids. We also include specific 'How-To-Apply' guidelines like starting slowly and patch-testing."
    },
    {
      q: "How should I track my skincare progress?",
      a: "For the best tracking, we recommend performing an AI Skin Scan once a week under identical lighting and angles. Our Progress Tracker will compare your skin health scores, map your weekly improvements on responsive trend charts, and generate Before & After visual logs to show you exactly how your skin is healing over time."
    }
  ];

  const [contactSuccess, setContactSuccess] = useState(false);

  return (
    <div className="w-full bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 transition-colors duration-300">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-20 pb-20 md:py-28">
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-100/40 via-purple-50/10 to-pink-100/30 dark:from-purple-950/20 dark:via-[#0E071E] dark:to-pink-950/10 -z-10" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-purple-200/20 dark:bg-purple-900/10 rounded-full blur-3xl -z-10 animate-pulse duration-[8000ms]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#150D2B] border border-purple-100 dark:border-purple-900/40 text-xs font-semibold text-purple-700 dark:text-purple-300">
                <Sparkles className="w-3.5 h-3.5" /> Next-Generation AI Dermatology
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif italic tracking-tight leading-tight text-[#2D1B4E] dark:text-white">
                Reveal Your Natural Radiance with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-700 via-pink-500 to-pink-400 font-sans font-bold">
                  AI DermaCare
                </span>
              </h1>
              
              <p className="text-base text-purple-900/80 dark:text-purple-300/80 max-w-xl mx-auto md:mx-0 leading-relaxed">
                Experience clinical-grade skincare personalization. Get instant facial scans, detailed skin health scoring, custom active routines, and scientific tracking with Bhavadharini's advanced diagnostic suite.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 pt-2">
                {user ? (
                  <button 
                    onClick={() => setView('dashboard')}
                    className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full shadow-lg shadow-purple-200/40 transition flex items-center justify-center gap-2 text-sm"
                  >
                    Go to Your Dashboard
                  </button>
                ) : (
                  <>
                    <button 
                      onClick={() => onOpenAuth('register')}
                      className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full shadow-lg shadow-purple-200/40 transition flex items-center justify-center gap-2 text-sm"
                    >
                      Analyze My Skin Free
                    </button>
                    <button 
                      onClick={() => onOpenAuth('login')}
                      className="px-8 py-3.5 bg-white dark:bg-[#150D2B] border border-purple-100 dark:border-purple-900/40 hover:bg-purple-50 dark:hover:bg-[#1E123D] text-[#2D1B4E] dark:text-purple-100 font-bold rounded-full transition text-sm"
                    >
                      Sign In
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-center md:justify-start gap-6 pt-4 text-xs text-purple-400 dark:text-purple-300/60 font-semibold">
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500" /> HIPAA Compliant Data</span>
                <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-500" /> 4.9/5 Rating</span>
              </div>
            </div>
            
            {/* Hero Image / Mock Interface */}
            <div className="relative flex justify-center">
              <div className="relative w-full max-w-md p-3 bg-white/40 dark:bg-[#150D2B]/40 backdrop-blur-md rounded-[32px] border border-white dark:border-purple-950/40 shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600&q=80" 
                  alt="AI Dermal Scan" 
                  className="rounded-[24px] shadow-md object-cover h-[340px] w-full"
                />
                
                {/* Floating Widget 1 */}
                <div className="absolute -bottom-6 -left-6 bg-white dark:bg-[#120B24] p-4 rounded-3xl shadow-xl border border-purple-100 dark:border-purple-900/40 max-w-[200px] animate-bounce duration-[4000ms]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center font-bold text-xs">88</div>
                    <div>
                      <h4 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100">Skin Score</h4>
                      <p className="text-[10px] text-purple-400 mt-0.5">Hydrated & Healthy</p>
                    </div>
                  </div>
                </div>

                {/* Floating Widget 2 */}
                <div className="absolute -top-6 -right-6 bg-white dark:bg-[#120B24] p-3.5 rounded-3xl shadow-xl border border-purple-100 dark:border-purple-900/40 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-950/40 text-pink-500 flex items-center justify-center">
                    <ScanFace className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100">Dermal Scanner</h4>
                    <p className="text-[10px] text-pink-500 font-medium">Scanning Layer 2...</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. CORE FEATURES */}
      <section id="features" className="py-20 bg-white dark:bg-[#0E071E] border-t border-b border-purple-100/40 dark:border-purple-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-xs font-bold text-pink-500 uppercase tracking-widest">Medical-Grade Algorithms</h2>
            <h3 className="text-3xl sm:text-4xl font-serif italic text-[#2D1B4E] dark:text-white">
              Advanced AI Skincare Suite
            </h3>
            <p className="text-purple-900/70 dark:text-purple-300/70 text-sm">
              Bhavadharini AI combines advanced optical computer vision with dermatologist research to provide a robust, non-invasive home clinical screening experience.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            
            <div className="p-6 bg-[#FAF9FF] dark:bg-[#120B24] rounded-[32px] border border-purple-100/40 dark:border-purple-950/30 space-y-4 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-pink-50 dark:bg-pink-950/40 text-pink-500 flex items-center justify-center mx-auto">
                <ScanFace className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif italic text-[#2D1B4E] dark:text-purple-100">Optical Face Scan</h4>
              <p className="text-xs text-purple-900/60 dark:text-purple-300/60 leading-relaxed">
                Detect oily patches, pore congestion, dry areas, fine lines, and sunspots in seconds.
              </p>
            </div>

            <div className="p-6 bg-[#FAF9FF] dark:bg-[#120B24] rounded-[32px] border border-purple-100/40 dark:border-purple-950/30 space-y-4 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 flex items-center justify-center mx-auto">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif italic text-[#2D1B4E] dark:text-purple-100">Personalized routines</h4>
              <p className="text-xs text-purple-900/60 dark:text-purple-300/60 leading-relaxed">
                Step-by-step Morning/Night plans specifying active ingredients (Niacinamide, Retinol, etc.)
              </p>
            </div>

            <div className="p-6 bg-[#FAF9FF] dark:bg-[#120B24] rounded-[32px] border border-purple-100/40 dark:border-purple-950/30 space-y-4 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center mx-auto">
                <Droplet className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif italic text-[#2D1B4E] dark:text-purple-100">Water Intake</h4>
              <p className="text-xs text-purple-900/60 dark:text-purple-300/60 leading-relaxed">
                Log and monitor your internal hydration levels, complete with targets linked to your skin dryness metrics.
              </p>
            </div>

            <div className="p-6 bg-[#FAF9FF] dark:bg-[#120B24] rounded-[32px] border border-purple-100/40 dark:border-purple-950/30 space-y-4 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center mx-auto">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif italic text-[#2D1B4E] dark:text-purple-100">Lifestyle & Diet</h4>
              <p className="text-xs text-purple-900/60 dark:text-purple-300/60 leading-relaxed">
                Antioxidant-rich nutrition logs and daily sleep timers to optimize skin cell cellular renewal from within.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 3. TESTIMONIALS */}
      <section className="py-20 bg-[#FAF9FF] dark:bg-[#0E071E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-xs font-bold text-purple-500 uppercase tracking-widest">Real Results</h2>
            <h3 className="text-3xl sm:text-4xl font-serif italic text-[#2D1B4E] dark:text-white">
              Transformative Testimonials
            </h3>
            <p className="text-purple-900/70 dark:text-purple-300/70 text-sm">
              Thousands have optimized their skin barrier health and eliminated painful breakouts using AI DermaCare.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            
            <div className="bg-white dark:bg-[#120B24] p-8 rounded-[32px] border border-purple-100 dark:border-purple-950/40 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" />
                </div>
                <p className="text-xs text-purple-900/70 dark:text-purple-300/70 italic leading-relaxed">
                  "I was constantly applying heavy moisturizers thinking my skin was dry. The AI scan correctly identified I had dehydrated-oily skin and recommended a lightweight hyaluronic acid and niacinamide serum. In 2 weeks, my grease shine was gone and my pore texture was refined!"
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-100 dark:bg-pink-950 flex items-center justify-center font-bold text-pink-500">AS</div>
                <div>
                  <h5 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100">Ananya Sharma</h5>
                  <p className="text-[10px] text-purple-400">Combination Skin • Mumbai</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#120B24] p-8 rounded-[32px] border border-purple-100 dark:border-purple-950/40 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" />
                </div>
                <p className="text-xs text-purple-900/70 dark:text-purple-300/70 italic leading-relaxed">
                  "The Advanced Retinol suggestion was a game changer for my fine lines. Having the exact night step-by-step layout and the daily moisturizing reminder kept me from getting the standard retinoid purging. My health score went from 69 to 84!"
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-950 flex items-center justify-center font-bold text-purple-500">MK</div>
                <div>
                  <h5 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100">Meera Krishnan</h5>
                  <p className="text-[10px] text-purple-400">Normal-Dry Skin • Delhi</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#120B24] p-8 rounded-[32px] border border-purple-100 dark:border-purple-950/40 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" /><Star className="w-4 h-4 fill-current" />
                </div>
                <p className="text-xs text-purple-900/70 dark:text-purple-300/70 italic leading-relaxed">
                  "Using the scanner and water tracker together made me realize how dehydrated my skin was. Seeing the weekly improvements on the progress charts kept me motivated. This is the first skincare tool that actually works!"
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center font-bold text-indigo-500">RK</div>
                <div>
                  <h5 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100">Rahul K.</h5>
                  <p className="text-[10px] text-purple-400">Acne-Prone • Bangalore</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 4. FAQ SECTION */}
      <section id="faq" className="py-20 bg-white dark:bg-[#0E071E] border-t border-b border-purple-100/40 dark:border-purple-950/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-200 uppercase tracking-widest">Inquiries</h2>
            <h3 className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = faqOpen[idx];
              return (
                <div 
                  key={idx} 
                  className="bg-[#FAF9FF] dark:bg-[#120B24] rounded-[24px] border border-purple-100/40 dark:border-purple-950/30 overflow-hidden"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-6 py-5 flex justify-between items-center text-left focus:outline-none"
                  >
                    <span className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100">{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-5 h-5 text-purple-400" /> : <ChevronDown className="w-5 h-5 text-purple-400" />}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-xs text-purple-900/70 dark:text-purple-300/70 leading-relaxed border-t border-purple-50 dark:border-purple-950/20 pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 5. CONTACT SECTION */}
      <section id="contact" className="py-20 bg-[#FAF9FF] dark:bg-[#0E071E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/40 rounded-[32px] p-8 md:p-12 shadow-md overflow-hidden relative">
            
            <div className="absolute top-0 left-0 w-48 h-48 bg-purple-100/30 dark:bg-purple-950/10 rounded-full blur-3xl -z-10" />
            <div className="space-y-6">
              <h3 className="text-2xl sm:text-3xl font-serif italic text-[#2D1B4E] dark:text-white">
                Connect with our Clinical Team
              </h3>
              <p className="text-purple-900/70 dark:text-purple-300/70 text-xs leading-relaxed">
                Do you have a clinical inquiry, corporate wellness request, or need developer integrations for our AI Dermal API? Get in touch with our team in Bangalore today.
              </p>

              <div className="space-y-4 text-xs text-purple-900/80 dark:text-purple-300/80 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 dark:bg-[#181035] text-pink-500 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span>support@bhavadharini-dermacare.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-[#181035] text-purple-500 flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span>+91 98450 12345</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-[#181035] text-indigo-500 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span>DermaCare HQ, Indiranagar, Bangalore, India</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {contactSuccess ? (
                <div className="p-6 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl text-center space-y-2">
                  <h4 className="font-serif italic text-base text-emerald-850 dark:text-emerald-400">Inquiry Received</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300/80 leading-relaxed">
                    Thank you! Your inquiry coordinates have been recorded. Our clinical dermal experts will get back to you shortly.
                  </p>
                  <button 
                    onClick={() => setContactSuccess(false)}
                    className="text-xs text-purple-600 underline font-bold mt-2 hover:text-purple-500 block mx-auto"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form 
                  onSubmit={(e) => { 
                    e.preventDefault(); 
                    setContactSuccess(true); 
                  }} 
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[10px] font-bold text-purple-900/70 dark:text-purple-300/70 uppercase tracking-widest mb-1">Your Name</label>
                    <input
                      type="text"
                      placeholder="Priya"
                      className="w-full px-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#0E071E] text-purple-900 dark:text-purple-100 focus:outline-none focus:border-pink-300 text-xs transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-purple-900/70 dark:text-purple-300/70 uppercase tracking-widest mb-1">Email Coordinates</label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#0E071E] text-purple-900 dark:text-purple-100 focus:outline-none focus:border-pink-300 text-xs transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-purple-900/70 dark:text-purple-300/70 uppercase tracking-widest mb-1">Message</label>
                    <textarea
                      rows={3}
                      placeholder="How can we assist you?"
                      className="w-full px-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#0E071E] text-purple-900 dark:text-purple-100 focus:outline-none focus:border-pink-300 text-xs transition"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full text-xs shadow-md transition"
                  >
                    Send Inquiry
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="py-12 bg-[#0C061A] text-purple-300/70 border-t border-purple-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-400"></div>
                <span className="font-serif italic text-lg text-white">Bhavadharini AI</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Delivering clinical-grade facial skincare analysis, custom water/lifestyle logging, and ingredient recommendation systems since 2026.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => user ? setView('analyze') : onOpenAuth('login')} className="hover:text-white transition">AI Skin Scan</button></li>
                <li><button onClick={() => user ? setView('recommendations') : onOpenAuth('login')} className="hover:text-white transition">Personalized Routines</button></li>
                <li><button onClick={() => user ? setView('tracker') : onOpenAuth('login')} className="hover:text-white transition">Progress Tracking</button></li>
                <li><button onClick={() => user ? setView('chat') : onOpenAuth('login')} className="hover:text-white transition">AI Chatbot Assistant</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => setView('articles')} className="hover:text-white transition">Skincare Library</button></li>
                <li><button className="hover:text-white transition">HIPAA Compliance</button></li>
                <li><button className="hover:text-white transition">Dermal APIs</button></li>
                <li><button className="hover:text-white transition">Privacy Guidelines</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Legal Disclaimer</h4>
              <p className="text-[10px] leading-relaxed text-purple-300/50">
                Bhavadharini AI DermaCare provides wellness logs and optical scanning recommendations based on computer models. This platform does not provide diagnosis, clinical prescriptions, or surgical therapies. Always refer to local medical staff for diagnostic care.
              </p>
            </div>
          </div>

          <div className="border-t border-purple-950/40 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-[10px] text-purple-350/40">
            <span>© 2026 Bhavadharini AI DermaCare. All Rights Reserved.</span>
            <span>Crafted with Premium Google AI Studio Tech.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
