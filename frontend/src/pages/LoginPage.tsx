import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

type AuthView = 'login' | 'register';

const roleOptions = [
  { value: 'admin', label: 'Admin', desc: 'Full system access', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
  { value: 'ciso', label: 'CISO', desc: 'Executive dashboard', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
  { value: 'manager', label: 'Manager', desc: 'Team management', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  { value: 'employee', label: 'Employee', desc: 'Learning portal', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
];

const features = [
  'Real-time ATT&CK Coverage',
  'NIST CSF Maturity Scoring',
  'Executive Risk Dashboards',
  'AI-Powered Recommendations',
];

const formVariants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, staggerChildren: 0.05 } },
  exit: { opacity: 0, y: -15, filter: 'blur(4px)', transition: { duration: 0.25 } },
};

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

export default function LoginPage() {
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('admin');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regDept, setRegDept] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regRole, setRegRole] = useState('admin');
  const [regError, setRegError] = useState('');

  const [loginError, setLoginError] = useState('');

  const { login, signup, pendingEmail, clearPendingEmail } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (pendingEmail) {
      setEmail(pendingEmail);
      clearPendingEmail();
    }
  }, [pendingEmail, clearPendingEmail]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const success = login(email, password, selectedRole as any);
    if (success) {
      navigate('/');
    } else {
      setLoginError('Invalid email or password. Please register first.');
    }
    setIsLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (regPassword !== regConfirm) { setRegError('Passwords do not match'); return; }
    if (regPassword.length < 4) { setRegError('Password must be at least 4 characters'); return; }
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 800));
    signup(regName, regEmail, regPassword, regRole as any, regOrg, regDept);
    setIsLoading(false);
    setView('login');
    setEmail(regEmail);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-black">
      {/* Video Background — enhanced red tint */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'saturate(1.4) brightness(0.9) contrast(1.1)' }}
        src="/videos/login-bg.mp4"
      />

      {/* Deep crimson color wash — makes everything vivid red */}
      <div className="absolute inset-0 bg-crimson-700/30 mix-blend-multiply" />
      <div className="absolute inset-0 bg-crimson-500/15 mix-blend-screen" />

      {/* Vignette — dark edges, bright red center */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at center, transparent 20%, rgba(139,0,0,0.4) 60%, rgba(0,0,0,0.85) 100%)',
      }} />

      {/* Bottom gradient for form readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

      {/* Animated crimson glows */}
      <div className="absolute top-1/4 left-1/3 w-[700px] h-[500px] bg-crimson-500/15 rounded-full blur-[250px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[400px] bg-crimson-600/20 rounded-full blur-[200px] pointer-events-none" style={{ animation: 'pulse 4s ease-in-out infinite alternate' }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[300px] bg-crimson-500/10 rounded-full blur-[180px] pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col lg:flex-row">
        {/* Left Panel - Brand */}
        <div className="hidden lg:flex w-[55%] flex-col justify-between p-12 relative">
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: 'linear-gradient(rgba(225,6,0,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(225,6,0,0.5) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }} />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-20">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[var(--color-crimson-500)] to-[var(--color-crimson-700)] flex items-center justify-center shadow-lg shadow-crimson-500/30">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-white font-bold text-xl tracking-tight">RiskView360</span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1 className="text-5xl font-bold text-white leading-tight mb-4">
                Enterprise Cybersecurity
                <br />
                <span className="bg-gradient-to-r from-[var(--color-crimson-500)] to-[var(--color-crimson-400)] bg-clip-text text-transparent">Posture Intelligence</span>
              </h1>
              <p className="text-gray-400 text-base max-w-lg leading-relaxed mt-4">
                Monitor, measure, and improve your organization's security posture with real-time analytics and AI-powered insights.
              </p>
            </motion.div>

            <motion.div
              className="space-y-4 mt-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-crimson-500 shadow-sm shadow-crimson-500/50" />
                  </div>
                  <span className="text-gray-300 text-sm">{f}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          <motion.div
            className="relative z-10 flex items-center gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <div className="flex items-center gap-2 text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-xs">256-bit SSL</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-xs">SOC 2 Compliant</span>
            </div>
          </motion.div>
        </div>

        {/* Right Panel - Glass Form */}
        <div className="w-full lg:w-[45%] flex items-center justify-center p-6 lg:p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full max-w-md"
          >
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-crimson-500)] to-[var(--color-crimson-700)] flex items-center justify-center shadow-lg shadow-crimson-500/30">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-white font-bold text-lg">RiskView360</span>
            </div>

            {/* Glass Card — crimson tinted */}
            <div className="bg-crimson-700/10 backdrop-blur-2xl border border-crimson-500/15 rounded-2xl p-8 shadow-2xl shadow-crimson-700/20">
              {/* Tab Toggle */}
              <div className="flex bg-crimson-700/15 rounded-xl p-1 mb-7 border border-crimson-500/10">
                <button
                  onClick={() => { setView('login'); setRegError(''); setLoginError(''); }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    view === 'login'
                      ? 'bg-gradient-to-r from-[var(--color-crimson-700)] to-[var(--color-crimson-500)] text-white shadow-lg shadow-crimson-500/25'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setView('register'); setRegError(''); setLoginError(''); }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    view === 'register'
                      ? 'bg-gradient-to-r from-[var(--color-crimson-700)] to-[var(--color-crimson-500)] text-white shadow-lg shadow-crimson-500/25'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Register
                </button>
              </div>

              <AnimatePresence mode="wait">
                {view === 'login' ? (
                  <motion.div key="login" variants={formVariants} initial="hidden" animate="visible" exit="exit">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                      <p className="text-gray-500 text-sm mt-1">Sign in to your security dashboard</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                      <motion.div variants={fieldVariants}>
                        <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Email</label>
                        <div className="relative">
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                            <svg className="w-4.5 h-4.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            readOnly={!!pendingEmail}
                            placeholder="you@company.com"
                            required
className={`w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl pl-11 pr-4 py-3.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300 ${
                            pendingEmail ? 'opacity-70 cursor-not-allowed' : ''
                          }`}
                          />
                        </div>
                      </motion.div>

                      <motion.div variants={fieldVariants}>
                        <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Password</label>
                        <div className="relative">
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                            <svg className="w-4.5 h-4.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </div>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl pl-11 pr-11 py-3.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 transition-colors"
                          >
                            {showPassword ? (
                              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                              </svg>
                            ) : (
                              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </motion.div>

                      <motion.div variants={fieldVariants} className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="sr-only peer" />
                          <div className="w-4 h-4 rounded border border-dark-700 peer-checked:border-crimson-500 peer-checked:bg-crimson-500 transition-all flex items-center justify-center">
                            <svg className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-sm text-gray-500">Remember me</span>
                        </label>
                        <button type="button" className="text-sm text-crimson-500 hover:text-crimson-400 transition-colors">
                          Forgot password?
                        </button>
                      </motion.div>

                      <motion.div variants={fieldVariants}>
                        <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Select Role</label>
                        <div className="grid grid-cols-2 gap-2">
                          {roleOptions.map((role) => (
                            <button
                              key={role.value}
                              type="button"
                              onClick={() => setSelectedRole(role.value)}
                              className={`p-2.5 rounded-lg border text-left transition-all duration-300 ${
                                selectedRole === role.value
                                  ? 'border-crimson-500/50 bg-crimson-500/10 shadow-[0_0_15px_rgba(225,6,0,0.1)]'
                                  : 'border-crimson-500/10 bg-crimson-700/5 hover:border-crimson-500/25'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-md flex items-center justify-center transition-all ${
                                  selectedRole === role.value ? 'bg-crimson-500 shadow-md shadow-crimson-500/30' : 'bg-crimson-700/20'
                                }`}>
                                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={role.icon} />
                                  </svg>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-white">{role.label}</p>
                                  <p className="text-[10px] text-gray-600">{role.desc}</p>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </motion.div>

                      {loginError && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 rounded-lg bg-crimson-500/10 border border-crimson-500/30"
                        >
                          <p className="text-crimson-500 text-xs">{loginError}</p>
                        </motion.div>
                      )}

                      <motion.div variants={fieldVariants}>
                        <motion.button
                          type="submit"
                          disabled={isLoading}
                          whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(225,6,0,0.3)' }}
                          whileTap={{ scale: 0.98 }}
                          className="relative w-full py-3.5 rounded-xl font-semibold text-white text-sm overflow-hidden transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-crimson-700)] to-[var(--color-crimson-500)]" />
                          <span className="relative flex items-center justify-center gap-2">
                            {isLoading ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Authenticating...
                              </>
                            ) : (
                              <>
                                Sign In
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                              </>
                            )}
                          </span>
                        </motion.button>
                      </motion.div>
                    </form>

                    <div className="flex items-center gap-4 my-5">
                      <div className="flex-1 h-px bg-crimson-500/15" />
                      <span className="text-xs text-gray-500 uppercase tracking-wider">or</span>
                      <div className="flex-1 h-px bg-crimson-500/15" />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02, backgroundColor: 'rgba(139,0,0,0.2)' }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 rounded-xl border border-crimson-500/15 bg-crimson-700/10 text-white text-sm font-medium flex items-center justify-center gap-3 transition-all duration-300"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="var(--color-primary-400)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="var(--color-green-500)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="var(--color-yellow-500)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="var(--color-red-500)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      Continue with Google
                    </motion.button>

                    <p className="text-center text-sm text-gray-500 mt-5">
                      {view === 'login' ? "Don't have an account? " : 'Already have an account? '}
                      <button
                        onClick={() => { setView(view === 'login' ? 'register' : 'login'); setRegError(''); setLoginError(''); }}
                        className="text-crimson-500 hover:text-crimson-400 font-medium transition-colors"
                      >
                        {view === 'login' ? 'Register' : 'Sign In'}
                      </button>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div key="register" variants={formVariants} initial="hidden" animate="visible" exit="exit">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-white">Create account</h2>
                      <p className="text-gray-500 text-sm mt-1">Set up your security workspace</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-3.5">
                      <motion.div variants={fieldVariants}>
                        <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Full Name</label>
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="John Doe"
                          required
                          className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                        />
                      </motion.div>

                      <motion.div variants={fieldVariants} className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Organization</label>
                          <input
                            type="text"
                            value={regOrg}
                            onChange={(e) => setRegOrg(e.target.value)}
                            placeholder="Acme Corp"
                            required
                            className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Department</label>
                          <input
                            type="text"
                            value={regDept}
                            onChange={(e) => setRegDept(e.target.value)}
                            placeholder="Security"
                            required
                            className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                          />
                        </div>
                      </motion.div>

                      <motion.div variants={fieldVariants}>
                        <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Email</label>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="you@company.com"
                          required
                          className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                        />
                      </motion.div>

                      <motion.div variants={fieldVariants} className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Password</label>
                          <input
                            type="password"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Min 4 characters"
                            required
                            className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Confirm</label>
                          <input
                            type="password"
                            value={regConfirm}
                            onChange={(e) => setRegConfirm(e.target.value)}
                            placeholder="Repeat password"
                            required
                            className="w-full bg-crimson-700/10 border border-crimson-500/15 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-crimson-500/60 focus:bg-crimson-700/15 focus:shadow-[0_0_25px_rgba(225,6,0,0.15)] transition-all duration-300"
                          />
                        </div>
                      </motion.div>

                      <motion.div variants={fieldVariants}>
                        <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Select Role</label>
                        <div className="grid grid-cols-2 gap-2">
                          {roleOptions.map((role) => (
                            <button
                              key={role.value}
                              type="button"
                              onClick={() => setRegRole(role.value)}
                              className={`p-2 rounded-lg border text-left transition-all duration-300 ${
                                regRole === role.value
                                  ? 'border-crimson-500/50 bg-crimson-500/10'
                                  : 'border-crimson-500/10 bg-crimson-700/5 hover:border-crimson-500/25'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                                  regRole === role.value ? 'bg-crimson-500' : 'bg-crimson-700/20'
                                }`}>
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={role.icon} />
                                  </svg>
                                </div>
                                <span className="text-xs font-medium text-white">{role.label}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </motion.div>

                      {regError && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 rounded-lg bg-crimson-500/10 border border-crimson-500/30"
                        >
                          <p className="text-crimson-500 text-xs">{regError}</p>
                        </motion.div>
                      )}

                      <motion.div variants={fieldVariants}>
                        <motion.button
                          type="submit"
                          disabled={isLoading}
                          whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(225,6,0,0.3)' }}
                          whileTap={{ scale: 0.98 }}
                          className="relative w-full py-3.5 rounded-xl font-semibold text-white text-sm overflow-hidden transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-crimson-700)] to-[var(--color-crimson-500)]" />
                          <span className="relative flex items-center justify-center gap-2">
                            {isLoading ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Creating account...
                              </>
                            ) : (
                              <>
                                Create Account
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </>
                            )}
                          </span>
                        </motion.button>
                      </motion.div>
                    </form>

                    <p className="text-center text-sm text-gray-500 mt-5">
                      Already have an account?{' '}
                      <button
                        onClick={() => { setView('login'); setRegError(''); setLoginError(''); }}
                        className="text-crimson-500 hover:text-crimson-400 font-medium transition-colors"
                      >
                        Sign In
                      </button>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-6 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span className="text-xs">256-bit SSL Encrypted</span>
              </div>
              <p className="text-[10px] text-gray-700 mt-2">RiskView360 v1.0 — Enterprise Security Posture</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
