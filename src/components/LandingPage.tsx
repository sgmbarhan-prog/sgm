import React, { useState, useRef } from 'react';
import { 
  GraduationCap, 
  Users, 
  Calendar, 
  CreditCard, 
  BookOpen, 
  ClipboardCheck, 
  ShieldCheck, 
  TrendingUp, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  MessageSquare, 
  Bus, 
  Clock, 
  Activity, 
  Menu, 
  X,
  Star
} from 'lucide-react';
import ThreeSchoolCanvas from './ThreeSchoolCanvas';

interface LandingPageProps {
  onNavigateToAuth: (isLogin?: boolean) => void;
}

// Interactive 3D Tilt Card Component using simple cursor calculation
function TiltCard({ children, className = "" }: { children: React.ReactNode, className?: string, key?: React.Key }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    
    // Relative coordinate of cursor inside card
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalize positions to range -1 to 1
    const xNorm = (x / rect.width) * 2 - 1;
    const yNorm = (y / rect.height) * 2 - 1;

    // Max rotation values
    const maxRotateX = 12;
    const maxRotateY = -12;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${yNorm * maxRotateX}deg) rotateY(${xNorm * maxRotateY}deg) scale3d(1.03, 1.03, 1.03)`,
      transition: 'transform 0.1s ease-out'
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s ease-out'
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      className={`perspective-card bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 ${className}`}
    >
      {children}
    </div>
  );
}

export default function LandingPage({ onNavigateToAuth }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [pricingCycle, setPricingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Stats Data
  const stats = [
    { value: '1,450+', label: 'Active Institutions', color: 'text-indigo-500' },
    { value: '890K+', label: 'Students Managed', color: 'text-blue-500' },
    { value: '99.99%', label: 'SaaS Uptime', color: 'text-emerald-500' },
    { value: '24/7', label: 'Dedicated Support', color: 'text-pink-500' },
  ];

  // Features Data
  const features = [
    {
      icon: Users,
      title: 'Smart Admissions',
      desc: 'Completely paperless, online application portals with integrated eligibility filters and document vaulting.',
      color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
    },
    {
      icon: ClipboardCheck,
      title: 'Biometric Attendance',
      desc: 'Track student and staff attendance seamlessly. Automatic real-time SMS triggers straight to parent phones.',
      color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    },
    {
      icon: CreditCard,
      title: 'Auto-Fee Management',
      desc: 'SaaS billing engine with online stripe integration, automated invoicing, reminders, and partial payment support.',
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    },
    {
      icon: BookOpen,
      title: 'Exams & Digital Grading',
      desc: 'Build gradebooks, schedule physical or online assessments, generate print-ready dynamic report cards.',
      color: 'bg-violet-500/10 text-violet-400 border-violet-500/20'
    },
    {
      icon: Calendar,
      title: 'Dynamic Timetables',
      desc: 'Drag-and-drop schedule builder with smart conflict warnings to prevent double-booking teachers/rooms.',
      color: 'bg-pink-500/10 text-pink-400 border-pink-500/20'
    },
    {
      icon: Bus,
      title: 'Transport Tracking',
      desc: 'Optimize route maps, map drivers, and offer real-time GPS tracking status for parents during school hours.',
      color: 'bg-sky-500/10 text-sky-400 border-sky-500/20'
    }
  ];

  // Testimonials Data
  const testimonials = [
    {
      quote: "Our operational workload decreased by 60% within the first three months of implementing this ERP. The parents absolutely love the real-time notification updates.",
      author: "Sister Margaret Higgins",
      role: "Principal, St. Jude International Academy",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Margaret"
    },
    {
      quote: "As a technology coordinator, I have tried four different school systems. This platform stands out due to its pristine speed, modern UI, and flawless mobile experience.",
      author: "Marcus Chen",
      role: "Director of IT, Lotus Valley STEM School",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus"
    },
    {
      quote: "Generating dynamic report cards and managing biometric staff attendance used to take our office five days. Now, it happens with three simple button clicks.",
      author: "Dr. Alistair Vance",
      role: "Administrator, Crestwood Collegiate",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alistair"
    }
  ];

  // Pricing Data
  const pricingPlans = [
    {
      name: 'Academy Basic',
      price: pricingCycle === 'monthly' ? 39 : 29,
      desc: 'Perfect for small tutorial centers and preparatory schools.',
      features: [
        'Up to 250 students limit',
        'Basic Admission & Records',
        'Daily Attendance Tracker',
        'Local SMS / Email alerts',
        'Standard PDF Report Cards',
        'Email customer support'
      ],
      popular: false,
      btnText: 'Start Basic Trial'
    },
    {
      name: 'Campus Pro',
      price: pricingCycle === 'monthly' ? 89 : 69,
      desc: 'The complete software suite for comprehensive schools.',
      features: [
        'Up to 1,500 students limit',
        'Advanced Admission Portal',
        'Dynamic Timetable Engine',
        'Automated Fee Collection',
        'Full HR, Payroll & Library',
        'Student & Teacher Portals',
        'Biometric machine syncing',
        'Priority chat assistance'
      ],
      popular: true,
      btnText: 'Launch Pro Campus'
    },
    {
      name: 'District Enterprise',
      price: pricingCycle === 'monthly' ? 189 : 149,
      desc: 'Advanced architecture for multi-campus school chains.',
      features: [
        'Unlimited active students',
        'Multi-campus cluster controls',
        'Real-time GPS Fleet tracking',
        'Dedicated server hosting',
        'API & Custom LMS integrations',
        'Custom white-labeled applications',
        '24/7 dedicated telephone executive'
      ],
      popular: false,
      btnText: 'Contact District Sales'
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Background visual accents */}
      <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-indigo-900/10 via-slate-950 to-transparent pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-[400px] h-[400px] rounded-full blur-[150px] bg-violet-600/5 pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-[450px] h-[450px] rounded-full blur-[150px] bg-blue-600/5 pointer-events-none" />

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-slate-900/80 bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-md">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs sm:text-sm md:text-base lg:text-lg font-black tracking-tight text-white uppercase">
                SARASWATI GYAN MANDIR SIKSHA SAMITI
              </span>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Features</a>
              <a href="#stats" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Why Us</a>
              <a href="#pricing" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Pricing</a>
              <a href="#contact" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Request Info</a>
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <button 
                type="button"
                id="nav-login-btn"
                onClick={() => onNavigateToAuth(true)}
                className="bg-indigo-600 hover:bg-indigo-500 active:scale-[0.97] transition-all text-sm font-bold text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                Sign In
              </button>
            </div>

            {/* Mobile Hamburger toggle */}
            <div className="md:hidden">
              <button
                type="button"
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950 border-b border-slate-900 px-4 pt-2 pb-6 space-y-3">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 text-base font-semibold text-slate-300 rounded-lg hover:bg-slate-900"
            >
              Features
            </a>
            <a 
              href="#stats" 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 text-base font-semibold text-slate-300 rounded-lg hover:bg-slate-900"
            >
              Why Us
            </a>
            <a 
              href="#pricing" 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 text-base font-semibold text-slate-300 rounded-lg hover:bg-slate-900"
            >
              Pricing
            </a>
            <a 
              href="#contact" 
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 text-base font-semibold text-slate-300 rounded-lg hover:bg-slate-900"
            >
              Request Info
            </a>
            <div className="pt-4 border-t border-slate-900">
              <button
                type="button"
                id="mobile-login-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateToAuth(true);
                }}
                className="w-full py-3 text-center font-bold text-sm text-white bg-indigo-600 rounded-xl shadow-lg cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION WITH THREE.JS CANVAS */}
      <section className="relative pt-12 md:pt-20 pb-20 md:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: SaaS Pitch */}
            <div className="lg:col-span-5 text-center lg:text-left space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full py-1 px-3.5 text-xs font-semibold text-indigo-400">
                <Star className="w-3.5 h-3.5 fill-current animate-pulse" />
                <span>Next-Gen Academic ERP Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                All-in-One <br />
                <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  School ERP
                </span> Software.
              </h1>

              <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
                Unlock frictionless administration with modern automated grading, smart billing, SMS notifications, and role-based portals for everyone in your ecosystem.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <button
                  type="button"
                  id="hero-signin-btn"
                  onClick={() => onNavigateToAuth(true)}
                  className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 active:scale-[0.97] text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  Sign In to ERP Portal
                </button>
                <a
                  href="#features"
                  className="w-full sm:w-auto text-center border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 text-slate-300 font-bold px-8 py-4 rounded-xl transition-all"
                >
                  Explore Modules
                </a>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-6 pt-6 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>No credit card needed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-500" />
                  <span>Instant sandbox setup</span>
                </div>
              </div>
            </div>

            {/* Right Column: Three.js School Model (Absolute eye-candy) */}
            <div className="lg:col-span-7 w-full h-[380px] sm:h-[480px] lg:h-[580px] relative dark-glass-panel rounded-3xl border border-slate-800/50 shadow-2xl overflow-hidden group">
              {/* Absolutes on 3D viewport */}
              <div className="absolute top-4 left-4 z-10 bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Interactive 3D Campus View</span>
                </div>
              </div>

              <div className="absolute bottom-4 right-4 z-10 bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-1.5 text-[10px] text-slate-400 backdrop-blur-sm pointer-events-none">
                Move cursor to steer camera/parallax
              </div>

              {/* RENDER THE CANVAS */}
              <ThreeSchoolCanvas />
            </div>

          </div>
        </div>
      </section>

      {/* STATS COUNTER */}
      <section id="stats" className="border-t border-slate-900 bg-slate-950/40 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((st, i) => (
              <div key={i} className="text-center p-6 bg-slate-900/20 border border-slate-900 rounded-2xl">
                <div className={`text-3xl md:text-5xl font-black ${st.color} mb-2 tracking-tight`}>
                  {st.value}
                </div>
                <div className="text-xs md:text-sm text-slate-400 font-medium">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DETAILED SaaS ERP FEATURES */}
      <section id="features" className="py-20 md:py-28 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16 md:mb-24">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400">Comprehensive Modules</h2>
            <p className="text-3xl md:text-4xl font-extrabold tracking-tight">
              A Complete Solution For Modern Campus Management
            </p>
            <p className="text-slate-400 text-sm md:text-base leading-relaxed">
              Every tool your school administration needs is fully integrated from day one. Say goodbye to fragmented spreadsheets and broken legacy databases.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <TiltCard key={index}>
                  {/* Visual Glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors pointer-events-none" />

                  <div className={`inline-flex p-3 rounded-xl border ${feat.color} mb-6`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-lg font-bold text-slate-100 mb-2">
                    {feat.title}
                  </h3>

                  <p className="text-slate-400 text-sm leading-relaxed">
                    {feat.desc}
                  </p>
                </TiltCard>
              );
            })}
          </div>

        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-20 md:py-28 bg-slate-950/60 border-t border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400">Pricing Models</h2>
            <p className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Fair, Transparent Pricing For All Academies
            </p>
            
            {/* Cycle Toggle */}
            <div className="inline-flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl mt-4">
              <button
                type="button"
                id="pricing-monthly"
                onClick={() => setPricingCycle('monthly')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  pricingCycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Monthly Plan
              </button>
              <button
                type="button"
                id="pricing-yearly"
                onClick={() => setPricingCycle('yearly')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  pricingCycle === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Yearly Plan</span>
                <span className="bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                  Save 25%
                </span>
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-stretch">
            {pricingPlans.map((plan, index) => {
              return (
                <div 
                  key={index} 
                  className={`bg-slate-900/40 rounded-3xl p-8 border relative flex flex-col justify-between transition-all duration-300 ${
                    plan.popular 
                      ? 'border-indigo-500/80 shadow-2xl shadow-indigo-500/5 lg:-translate-y-2' 
                      : 'border-slate-800/80'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-[10px] font-black tracking-widest uppercase py-1 px-4 rounded-full shadow-lg">
                      Most Popular Plan
                    </div>
                  )}

                  <div>
                    <h3 className="text-lg font-bold text-slate-100 mb-2">{plan.name}</h3>
                    <p className="text-xs text-slate-400 mb-6">{plan.desc}</p>
                    
                    <div className="flex items-baseline gap-2 mb-8">
                      <span className="text-4xl md:text-5xl font-extrabold text-white">${plan.price}</span>
                      <span className="text-xs text-slate-400">/ month</span>
                    </div>

                    <div className="border-t border-slate-800/60 pt-6 mb-8">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4">Features Included:</div>
                      <ul className="space-y-3">
                        {plan.features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-300">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    id={`pricing-btn-${index}`}
                    onClick={() => onNavigateToAuth(true)}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                      plan.popular 
                        ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white hover:from-indigo-600 hover:to-blue-700 shadow-lg shadow-indigo-500/20' 
                        : 'border border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    {plan.btnText}
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* TESTIMONIALS SLIDER */}
      <section className="py-20 md:py-28 bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2">Success Stories</h2>
            <p className="text-2xl md:text-3xl font-extrabold">Endorsed By Trusted Educators</p>
          </div>

          <div className="dark-glass-panel border-slate-800 rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden">
            
            <div className="absolute top-8 left-8 text-indigo-500/10 font-serif text-8xl pointer-events-none select-none">
              “
            </div>

            <div className="space-y-6 relative z-10">
              <p className="text-base md:text-xl font-medium text-slate-200 leading-relaxed italic">
                "{testimonials[activeTestimonial].quote}"
              </p>
              
              <div className="flex items-center justify-between pt-6 border-t border-slate-800/80">
                <div className="flex items-center gap-4">
                  <img 
                    src={testimonials[activeTestimonial].avatar} 
                    alt="avatar" 
                    className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="font-bold text-sm text-slate-100">{testimonials[activeTestimonial].author}</div>
                    <div className="text-xs text-slate-400">{testimonials[activeTestimonial].role}</div>
                  </div>
                </div>

                {/* Slider Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    id="testimonial-prev"
                    onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                    className="p-2 border border-slate-800 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    id="testimonial-next"
                    onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                    className="p-2 border border-slate-800 bg-slate-900 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* REQUEST INFO / CONTACT & NEWSLETTER FOOTER */}
      <section id="contact" className="py-20 border-t border-slate-900 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            
            {/* Contact Details */}
            <div className="lg:col-span-5 space-y-6">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Request an institutional sandbox</h2>
              <p className="text-slate-400 text-sm md:text-base leading-relaxed">
                Want to connect your school domain and set up custom parameters? Drop us a line. Our deployment team can schedule a free online walk-through session for your school board.
              </p>

              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-900 border border-slate-800 text-indigo-400 rounded-xl">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Instant Chat & Inquiries</div>
                    <div className="text-sm font-bold text-slate-200">sales@schoolerp.io</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-900 border border-slate-800 text-blue-400 rounded-xl">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Headquarters</div>
                    <div className="text-sm font-bold text-slate-200">100 Pine Street, San Francisco, CA</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="dark-glass-panel border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl">
                {contactSubmitted ? (
                  <div className="p-8 text-center space-y-4">
                    <div className="inline-flex p-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                      <Send className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold">Request Submitted!</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Thank you for contacting schoolerp.io. One of our regional deployment engineers will contact you at your registered email within 12 hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Your Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Dr. Arthur Pendelton"
                          className="w-full px-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Your Role / Designation</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Principal / IT Director"
                          className="w-full px-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">School Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Oakridge High School"
                          className="w-full px-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-300">Registered Work Email</label>
                        <input
                          type="email"
                          required
                          placeholder="arthur@oakridgeschool.org"
                          className="w-full px-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Describe Your Requirements</label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Let us know your student body count, campuses, and any specific localization features (languages, curricula) you require."
                        className="w-full px-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      id="btn-contact-submit"
                      className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/15 cursor-pointer flex items-center justify-center gap-2 transition-all"
                    >
                      <span>Request Guided Campus Tour</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* GLOBAL FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900 py-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-center gap-2">
            <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg">
              <GraduationCap className="w-4 h-4 text-indigo-500" />
            </div>
            <span className="font-extrabold text-white text-sm">SARASWATI GYAN MANDIR SIKSHA SAMITI ERP Suite</span>
          </div>

          <p className="max-w-md mx-auto">
            A comprehensive, high-security ERP system engineered for the cloud. All rights reserved. &copy; 2026.
          </p>

          <div className="flex items-center justify-center gap-6 text-slate-400">
            <a href="#" className="hover:text-white">Security Audits</a>
            <span className="text-slate-800">•</span>
            <a href="#" className="hover:text-white">GDPR Compliance</a>
            <span className="text-slate-800">•</span>
            <a href="#" className="hover:text-white">Terms of Use</a>
            <span className="text-slate-800">•</span>
            <a href="#" className="hover:text-white">Privacy Statement</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
