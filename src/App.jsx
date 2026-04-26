import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';

/* ═══════════ DESIGN TOKENS ═══════════ */
const BRAND = '#6C63FF';
const BRAND_DARK = '#5A52E0';
const BRAND_LIGHT = '#E8E6FF';
const BRAND_GLOW = 'rgba(108, 99, 255, 0.15)';
const SURFACE = '#FAFAFE';
const TEXT_P = '#1A1A2E';
const TEXT_S = '#6B7094';
const BORDER = '#E4E5F1';
const SUCCESS = '#22C55E';
const ERROR = '#EF4444';

/* ═══════════ ICONS ═══════════ */
const QuoteIcon = ({ size = 24, color = BRAND }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M10 8H6C4.9 8 4 8.9 4 10v4c0 1.1.9 2 2 2h4v-2c0-2.2-1.8-4-4-4V8c3.3 0 6 2.7 6 6v2c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2v-4c0-3.3 2.7-6 6-6zm10 0h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4v-2c0-2.2-1.8-4-4-4V8c3.3 0 6 2.7 6 6v2c0 1.1-.9 2-2 2h-4c-1.1 0-2-.9-2-2v-4c0-3.3 2.7-6 6-6z" fill={color}/>
  </svg>
);
const MicIcon = ({ size = 18, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
);
const CheckIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const CopyIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);
const StarIcon = ({ size = 18, filled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#FBBF24' : 'none'} stroke={filled ? '#FBBF24' : TEXT_S} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const EyeIcon = ({ open = true, size = 18 }) => open ? (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
) : (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);
const Spinner = () => <div style={{ width: 20, height: 20, border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block' }}/>;

/* ═══════════ AUTH STORE (in-memory for demo) ═══════════ */
const userStore = (() => {
  const users = new Map();
  let session = null;
  return {
    create: (email, password, name) => {
      if (users.has(email)) return { error: 'An account with this email already exists.' };
      users.set(email, { password, name });
      session = { email, name };
      return { ok: true, user: session };
    },
    signIn: (email, password) => {
      const u = users.get(email);
      if (!u) return { error: 'No account found with this email.' };
      if (u.password !== password) return { error: 'Incorrect password.' };
      session = { email, name: u.name };
      return { ok: true, user: session };
    },
    resetPassword: (email, newPassword) => {
      const u = users.get(email);
      if (!u) return { error: 'No account found with this email.' };
      u.password = newPassword;
      return { ok: true };
    },
    signOut: () => { session = null; },
    current: () => session,
    has: (email) => users.has(email),
  };
})();

const AuthContext = React.createContext(null);

function validateEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

function passwordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: BORDER };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
  const colors = [ERROR, ERROR, '#F59E0B', '#F59E0B', SUCCESS, SUCCESS];
  return { score, label: labels[score], color: colors[score] };
}

/* ═══════════ SHARED COMPONENTS ═══════════ */
const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
    <div style={{ width: 34, height: 34, borderRadius: '9px', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 3px 12px ${BRAND_GLOW}` }}>
      <QuoteIcon size={18} color="#fff"/>
    </div>
    <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '-0.02em', color: TEXT_P }}>
      FeedBack<span style={{ color: BRAND }}>PILOT</span>
    </span>
  </div>
);

function Nav() {
  const { user, signOut } = React.useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut();
    navigate('/');
  };

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(250,250,254,0.88)', backdropFilter: 'blur(16px)', borderBottom: `1px solid ${BORDER}`, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Link to="/" style={{ textDecoration: 'none' }}><Logo/></Link>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <Link to="/submit/demo" style={{ textDecoration: 'none' }}>
          <button style={{ padding: '7px 16px', borderRadius: '9px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer', fontFamily: 'inherit', background: 'transparent', color: TEXT_S, transition: 'all 0.2s' }}>Try Form</button>
        </Link>

        {user ? (
          <>
            <Link to="/dashboard" style={{ textDecoration: 'none' }}>
              <button style={{ padding: '7px 16px', borderRadius: '9px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer', fontFamily: 'inherit', background: 'transparent', color: TEXT_S, transition: 'all 0.2s' }}>Dashboard</button>
            </Link>
            <div style={{ position: 'relative', marginLeft: 4 }}>
              <button onClick={() => setMenuOpen(o => !o)} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px 5px 5px',
                borderRadius: '100px', border: `1px solid ${BORDER}`, background: '#fff',
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '13px', fontWeight: 500, color: TEXT_P }}>{user.name.split(' ')[0]}</span>
              </button>
              {menuOpen && (
                <>
                  <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 50 }}/>
                  <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 6px)', minWidth: 200, background: '#fff', borderRadius: '10px', border: `1px solid ${BORDER}`, boxShadow: '0 8px 24px rgba(0,0,0,0.08)', padding: 6, zIndex: 60, animation: 'fadeUp 0.15s ease-out' }}>
                    <div style={{ padding: '10px 12px', borderBottom: `1px solid ${BORDER}`, marginBottom: 4 }}>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: TEXT_P }}>{user.name}</p>
                      <p style={{ fontSize: '11px', color: TEXT_S, marginTop: 2 }}>{user.email}</p>
                    </div>
                    <button onClick={handleSignOut} style={{
                      width: '100%', textAlign: 'left', padding: '8px 12px', borderRadius: '6px',
                      border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '13px',
                      color: TEXT_P, fontFamily: 'inherit',
                    }}>Sign out</button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/signin" style={{ textDecoration: 'none' }}>
              <button style={{ padding: '7px 16px', borderRadius: '9px', fontSize: '13px', fontWeight: 500, border: 'none', cursor: 'pointer', fontFamily: 'inherit', background: 'transparent', color: TEXT_S, transition: 'all 0.2s' }}>Sign In</button>
            </Link>
            <Link to="/signup" style={{ textDecoration: 'none' }}>
              <button style={{ padding: '7px 16px', borderRadius: '9px', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit', border: 'none', cursor: 'pointer', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: '#fff', boxShadow: `0 2px 8px ${BRAND_GLOW}`, marginLeft: 4 }}>Sign Up</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 2500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999, background: type === 'success' ? SUCCESS : ERROR, color: '#fff', padding: '12px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 500, boxShadow: '0 8px 28px rgba(0,0,0,0.15)', animation: 'slideIn 0.3s ease-out', display: 'flex', alignItems: 'center', gap: 7 }}>
      {type === 'success' && <CheckIcon size={15}/>} {message}
    </div>
  );
};

/* ═══════════ AUTH SHELL & INPUTS ═══════════ */
function AuthInput({ label, type = 'text', value, onChange, placeholder, autoFocus, error }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const actualType = isPassword && show ? 'text' : type;
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: '13px', fontWeight: 600, color: TEXT_P, display: 'block', marginBottom: 6 }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={actualType} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder} autoFocus={autoFocus}
          autoComplete={isPassword ? 'current-password' : type === 'email' ? 'email' : 'off'}
          style={{
            width: '100%', padding: '12px 14px', paddingRight: isPassword ? 42 : 14,
            borderRadius: '10px', border: `1.5px solid ${error ? ERROR : BORDER}`,
            fontSize: '14px', fontFamily: 'inherit', color: TEXT_P, background: '#fff',
            outline: 'none', transition: 'all 0.2s',
          }}
          onFocus={e => { if (!error) { e.target.style.borderColor = BRAND; e.target.style.boxShadow = `0 0 0 3px ${BRAND_GLOW}`; }}}
          onBlur={e => { e.target.style.borderColor = error ? ERROR : BORDER; e.target.style.boxShadow = 'none'; }}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(s => !s)} style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
            background: 'transparent', border: 'none', cursor: 'pointer', color: TEXT_S,
            padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <EyeIcon open={show} size={17}/>
          </button>
        )}
      </div>
      {error && <p style={{ fontSize: '11px', color: ERROR, marginTop: 5 }}>{error}</p>}
    </div>
  );
}

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '48px 20px' }}>
      <div style={{ width: '100%', maxWidth: 400, animation: 'fadeUp 0.4s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: 6, letterSpacing: '-0.02em' }}>{title}</h1>
          <p style={{ color: TEXT_S, fontSize: '14px' }}>{subtitle}</p>
        </div>
        <div style={{ background: '#fff', borderRadius: '14px', border: `1px solid ${BORDER}`, padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
          {children}
        </div>
        {footer && <div style={{ textAlign: 'center', marginTop: 20, fontSize: '13px', color: TEXT_S }}>{footer}</div>}
      </div>
    </div>
  );
}

const PrimaryButton = ({ children, onClick, disabled, loading }) => (
  <button onClick={onClick} disabled={disabled || loading} type="button" style={{
    width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '12px 20px', borderRadius: '10px', border: 'none',
    cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
    fontSize: '14px', fontWeight: 600, fontFamily: 'inherit',
    background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: '#fff',
    boxShadow: `0 3px 12px ${BRAND_GLOW}`, opacity: disabled ? 0.5 : 1,
    transition: 'all 0.2s',
  }}>{loading ? <Spinner /> : children}</button>
);

/* ═══════════ AUTH PAGES ═══════════ */
function SignInPage() {
  const navigate = useNavigate();
  const { signIn } = React.useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = () => {
    const errs = {};
    if (!email) errs.email = 'Email is required';
    else if (!validateEmail(email)) errs.email = 'Enter a valid email';
    if (!password) errs.password = 'Password is required';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setTimeout(() => {
      const result = userStore.signIn(email.trim().toLowerCase(), password);
      setLoading(false);
      if (result.error) { setErrors({ password: result.error }); return; }
      signIn(result.user);
      navigate('/dashboard');
    }, 400);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your testimonials"
      footer={<>Don't have an account? <Link to="/signup" style={{ color: BRAND, fontWeight: 600, textDecoration: 'none' }}>Create one</Link></>}
    >
      <AuthInput label="Email" type="email" value={email} onChange={(v) => { setEmail(v); setErrors(e => ({...e, email: null})); }} placeholder="you@example.com" autoFocus error={errors.email}/>
      <AuthInput label="Password" type="password" value={password} onChange={(v) => { setPassword(v); setErrors(e => ({...e, password: null})); }} placeholder="••••••••" error={errors.password}/>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18, marginTop: -4 }}>
        <Link to="/forgot" style={{ color: TEXT_S, fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>Forgot password?</Link>
      </div>
      <PrimaryButton onClick={submit} loading={loading}>Sign In</PrimaryButton>
    </AuthShell>
  );
}

function SignUpPage() {
  const navigate = useNavigate();
  const { signIn } = React.useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);

  const submit = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!email) errs.email = 'Email is required';
    else if (!validateEmail(email)) errs.email = 'Enter a valid email';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 8) errs.password = 'Use at least 8 characters';
    if (password !== confirm) errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setTimeout(() => {
      const result = userStore.create(email.trim().toLowerCase(), password, name.trim());
      setLoading(false);
      if (result.error) { setErrors({ email: result.error }); return; }
      signIn(result.user);
      navigate('/dashboard');
    }, 400);
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start collecting polished testimonials in minutes"
      footer={<>Already have an account? <Link to="/signin" style={{ color: BRAND, fontWeight: 600, textDecoration: 'none' }}>Sign in</Link></>}
    >
      <AuthInput label="Full name" value={name} onChange={(v) => { setName(v); setErrors(e => ({...e, name: null})); }} placeholder="Jane Cooper" autoFocus error={errors.name}/>
      <AuthInput label="Email" type="email" value={email} onChange={(v) => { setEmail(v); setErrors(e => ({...e, email: null})); }} placeholder="you@example.com" error={errors.email}/>
      <AuthInput label="Password" type="password" value={password} onChange={(v) => { setPassword(v); setErrors(e => ({...e, password: null})); }} placeholder="At least 8 characters" error={errors.password}/>
      {password && (
        <div style={{ marginTop: -10, marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < strength.score ? strength.color : BORDER, transition: 'all 0.2s' }}/>
            ))}
          </div>
          <p style={{ fontSize: '11px', color: strength.color, fontWeight: 600 }}>{strength.label}</p>
        </div>
      )}
      <AuthInput label="Confirm password" type="password" value={confirm} onChange={(v) => { setConfirm(v); setErrors(e => ({...e, confirm: null})); }} placeholder="Re-enter your password" error={errors.confirm}/>
      <PrimaryButton onClick={submit} loading={loading}>Create Account</PrimaryButton>
    </AuthShell>
  );
}

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(newPassword);

  const sendCode = () => {
    if (!email) { setErrors({ email: 'Email is required' }); return; }
    if (!validateEmail(email)) { setErrors({ email: 'Enter a valid email' }); return; }
    if (!userStore.has(email.trim().toLowerCase())) {
      setErrors({ email: 'No account found with this email.' });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const c = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedCode(c);
      setLoading(false);
      setStep('reset');
    }, 500);
  };

  const resetPwd = () => {
    const errs = {};
    if (code !== generatedCode) errs.code = 'Invalid code';
    if (!newPassword) errs.password = 'Password is required';
    else if (newPassword.length < 8) errs.password = 'Use at least 8 characters';
    if (newPassword !== confirm) errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setTimeout(() => {
      userStore.resetPassword(email.trim().toLowerCase(), newPassword);
      setLoading(false);
      setStep('done');
    }, 400);
  };

  if (step === 'email') {
    return (
      <AuthShell
        title="Reset your password"
        subtitle="Enter your email and we'll send a verification code"
        footer={<>Remembered it? <Link to="/signin" style={{ color: BRAND, fontWeight: 600, textDecoration: 'none' }}>Back to sign in</Link></>}
      >
        <AuthInput label="Email" type="email" value={email} onChange={(v) => { setEmail(v); setErrors({}); }} placeholder="you@example.com" autoFocus error={errors.email}/>
        <PrimaryButton onClick={sendCode} loading={loading}>Send Reset Code</PrimaryButton>
      </AuthShell>
    );
  }

  if (step === 'reset') {
    return (
      <AuthShell
        title="Enter new password"
        subtitle={`We sent a 6-digit code to ${email}`}
      >
        <div style={{ background: BRAND_LIGHT, padding: '12px 14px', borderRadius: '10px', marginBottom: 18, fontSize: '12px', color: BRAND_DARK, lineHeight: 1.5 }}>
          <strong>Demo mode:</strong> Your verification code is <code style={{ background: '#fff', padding: '2px 8px', borderRadius: 4, fontWeight: 700, letterSpacing: '0.1em' }}>{generatedCode}</code>
        </div>
        <AuthInput label="Verification code" value={code} onChange={(v) => { setCode(v.replace(/\D/g, '').slice(0, 6)); setErrors(e => ({...e, code: null})); }} placeholder="6-digit code" autoFocus error={errors.code}/>
        <AuthInput label="New password" type="password" value={newPassword} onChange={(v) => { setNewPassword(v); setErrors(e => ({...e, password: null})); }} placeholder="At least 8 characters" error={errors.password}/>
        {newPassword && (
          <div style={{ marginTop: -10, marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < strength.score ? strength.color : BORDER, transition: 'all 0.2s' }}/>
              ))}
            </div>
            <p style={{ fontSize: '11px', color: strength.color, fontWeight: 600 }}>{strength.label}</p>
          </div>
        )}
        <AuthInput label="Confirm password" type="password" value={confirm} onChange={(v) => { setConfirm(v); setErrors(e => ({...e, confirm: null})); }} placeholder="Re-enter password" error={errors.confirm}/>
        <PrimaryButton onClick={resetPwd} loading={loading}>Reset Password</PrimaryButton>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Password reset" subtitle="You can now sign in with your new password">
      <div style={{ textAlign: 'center', padding: '12px 0' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: `linear-gradient(135deg, ${SUCCESS}, #16A34A)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#fff', boxShadow: '0 6px 20px rgba(34,197,94,0.25)' }}>
          <CheckIcon size={26}/>
        </div>
        <p style={{ color: TEXT_S, fontSize: '14px', marginBottom: 24 }}>Your password has been updated successfully.</p>
        <PrimaryButton onClick={() => navigate('/signin')}>Sign In</PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* ═══════════ LANDING ═══════════ */
function Landing() {
  return (
    <div style={{ maxWidth: 780, margin: '0 auto', padding: '80px 20px 60px', textAlign: 'center' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: BRAND_LIGHT, color: BRAND, padding: '7px 16px', borderRadius: '100px', fontSize: '12px', fontWeight: 600, marginBottom: 24, letterSpacing: '0.04em', animation: 'fadeUp 0.4s ease-out' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: BRAND, animation: 'pulse 2s infinite' }}/>
        COLLECT POWERFUL TESTIMONIALS
      </div>
      <h1 style={{ fontSize: 'clamp(32px, 5.5vw, 56px)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 20, animation: 'fadeUp 0.5s ease-out 0.05s backwards' }}>
        Turn raw feedback into<br/>
        <span style={{ background: `linear-gradient(135deg, ${BRAND}, #A78BFA)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>polished proof</span>
      </h1>
      <p style={{ fontSize: '16px', color: TEXT_S, maxWidth: 460, margin: '0 auto 36px', lineHeight: 1.7, animation: 'fadeUp 0.5s ease-out 0.1s backwards' }}>
        Share a link, collect answers, and let AI craft compelling testimonials. Embed them anywhere with a single snippet.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeUp 0.5s ease-out 0.15s backwards' }}>
        <Link to="/signup" style={{ textDecoration: 'none' }}>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '15px', fontWeight: 600, fontFamily: 'inherit', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: '#fff', boxShadow: `0 4px 16px ${BRAND_GLOW}` }}>
            Get Started Free →
          </button>
        </Link>
        <Link to="/submit/demo" style={{ textDecoration: 'none' }}>
          <button style={{ padding: '13px 28px', borderRadius: '12px', border: `1.5px solid ${BORDER}`, cursor: 'pointer', fontSize: '15px', fontWeight: 600, fontFamily: 'inherit', background: '#fff', color: TEXT_P, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            See it in action
          </button>
        </Link>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginTop: 64 }}>
        {[
          { e: '🎯', t: '3 Smart Questions', d: 'Guided prompts extract the best stories from your clients.' },
          { e: '🤖', t: 'AI Polish', d: 'Raw answers become clear, authentic testimonials instantly.' },
          { e: '📋', t: 'One-Click Embed', d: 'Copy a snippet and paste it anywhere on your site.' },
        ].map((f, i) => (
          <div key={i} style={{ background: '#fff', borderRadius: '14px', border: `1px solid ${BORDER}`, padding: '28px 22px', textAlign: 'left', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', animation: `fadeUp 0.5s ease-out ${0.2 + i * 0.08}s backwards` }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.e}</div>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: 6 }}>{f.t}</h3>
            <p style={{ fontSize: '13px', color: TEXT_S, lineHeight: 1.6 }}>{f.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════ TEXTAREA ═══════════ */
const SmartTextarea = ({ label, sub, value, onChange }) => {
  const [rec, setRec] = useState(false);
  const ref = useRef(null);
  const len = value.length;
  const color = len === 0 ? TEXT_S : len < 30 ? '#F59E0B' : len <= 280 ? SUCCESS : len <= 300 ? '#F59E0B' : ERROR;

  const toggleMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Speech recognition not supported in this browser.'); return; }
    if (rec) { ref.current?.stop(); setRec(false); return; }
    const r = new SR(); r.continuous = true; r.interimResults = true; r.lang = 'en-US';
    let final = value;
    r.onresult = (e) => {
      let int = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += (final ? ' ' : '') + e.results[i][0].transcript;
        else int += e.results[i][0].transcript;
      }
      onChange(final + (int ? ' ' + int : ''));
    };
    r.onend = () => setRec(false); r.onerror = () => setRec(false);
    r.start(); ref.current = r; setRec(true);
  };

  const handleChange = (e) => { if (e.target.value.length <= 300) onChange(e.target.value); };

  return (
    <div style={{ marginBottom: 24 }}>
      <label style={{ fontSize: '14px', fontWeight: 600, color: TEXT_P, display: 'block', marginBottom: 4 }}>{label}</label>
      <span style={{ fontSize: '12px', color: TEXT_S, display: 'block', marginBottom: 8 }}>{sub}</span>
      <div style={{ position: 'relative' }}>
        <textarea
          value={value} onChange={handleChange} rows={4} placeholder="Type or use the mic..."
          style={{
            width: '100%', padding: '14px', paddingRight: 54, borderRadius: '11px',
            border: `1.5px solid ${rec ? BRAND : BORDER}`, fontSize: '14px', fontFamily: 'inherit',
            resize: 'vertical', lineHeight: 1.6, color: TEXT_P, background: '#fff',
            boxShadow: rec ? `0 0 0 3px ${BRAND_GLOW}` : 'none', outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s', minHeight: 110,
          }}
          onFocus={e => { e.target.style.borderColor = BRAND; e.target.style.boxShadow = `0 0 0 3px ${BRAND_GLOW}`; }}
          onBlur={e => { if (!rec) { e.target.style.borderColor = BORDER; e.target.style.boxShadow = 'none'; }}}
        />
        <button onClick={toggleMic} type="button" style={{
          position: 'absolute', right: 10, top: 10, width: 34, height: 34, borderRadius: '9px', border: 'none',
          background: rec ? ERROR : `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: rec ? '0 0 12px rgba(239,68,68,0.3)' : `0 2px 8px ${BRAND_GLOW}`,
          animation: rec ? 'pulse 1s infinite' : 'none',
        }}>
          <MicIcon size={16}/>
        </button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: '11px' }}>
        <span style={{ color: len > 0 && len < 30 ? '#F59E0B' : 'transparent' }}>{30 - len > 0 ? `${30 - len} more needed` : ''}</span>
        <span style={{ color, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{len}/300</span>
      </div>
    </div>
  );
};

/* ═══════════ WIDGET CODE ═══════════ */
function getWidgetCode(text) {
  const esc = String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/\n/g, ' ');
  return `<div id="fbp-widget"></div>\n<script>\n(function(){var c=document.getElementById('fbp-widget');if(!c)return;var s=document.createElement('style');s.textContent='@import url(https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap);.fbp-card{font-family:DM Sans,sans-serif;max-width:480px;background:#fff;border-radius:14px;border:1px solid #E4E5F1;padding:32px;box-shadow:0 2px 16px rgba(0,0,0,.06);position:relative;overflow:hidden}.fbp-card::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#6C63FF,#A78BFA)}.fbp-quote{width:36px;height:36px;border-radius:10px;background:rgba(108,99,255,.1);display:flex;align-items:center;justify-content:center;margin-bottom:16px}.fbp-quote svg{width:20px;height:20px}.fbp-text{font-size:16px;line-height:1.7;color:#1A1A2E;margin-bottom:20px;font-style:italic}.fbp-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#6B7094;letter-spacing:.05em;text-transform:uppercase;padding:6px 12px;background:#FAFAFE;border-radius:100px;border:1px solid #E4E5F1}.fbp-dot{width:6px;height:6px;border-radius:50%;background:#22C55E}';c.appendChild(s);var d=document.createElement('div');d.className='fbp-card';d.innerHTML='<div class="fbp-quote"><svg viewBox="0 0 24 24" fill="#6C63FF"><path d="M10 8H6C4.9 8 4 8.9 4 10v4c0 1.1.9 2 2 2h4v-2c0-2.2-1.8-4-4-4V8c3.3 0 6 2.7 6 6v2c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2v-4c0-3.3 2.7-6 6-6zm10 0h-4c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h4v-2c0-2.2-1.8-4-4-4V8c3.3 0 6 2.7 6 6v2c0 1.1-.9 2-2 2h-4c-1.1 0-2-.9-2-2v-4c0-3.3 2.7-6 6-6z"/></svg></div><p class="fbp-text">${esc}</p><div class="fbp-badge"><span class="fbp-dot"></span>Verified via FeedBackPILOT</div>';c.appendChild(d);})();\n</script>`;
}

/* ═══════════ FORM PAGE ═══════════ */
function SubmitForm() {
  const [answers, setAnswers] = useState(['', '', '']);
  const [status, setStatus] = useState('idle');
  const [genResult, setGenResult] = useState(null);
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);

  const questions = [
    { label: '1. What problem were you trying to solve before working with us?', sub: 'Think about the challenge or pain point that led you here.' },
    { label: '2. What was the result or outcome you got?', sub: 'Be specific — numbers, changes, or feelings all work.' },
    { label: '3. Who would you recommend us to and why?', sub: 'Describe the kind of person or business that would benefit.' },
  ];

  const isValid = answers.every(a => a.length >= 30 && a.length <= 300);

  const setAnswerAt = useCallback((i, v) => {
    setAnswers(prev => { const n = [...prev]; n[i] = v; return n; });
  }, []);

  const handleSubmit = async () => {
    if (!isValid) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: answers[0], result: answers[1], recommend: answers[2] }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGenResult(data);
      setStatus('done');
    } catch (err) {
      setToast({ msg: err.message || 'Something went wrong', type: 'error' });
      setStatus('idle');
    }
  };

  const copyWidget = () => {
    navigator.clipboard.writeText(getWidgetCode(genResult.testimonial));
    setCopied(true);
    setToast({ msg: 'Widget code copied!', type: 'success' });
    setTimeout(() => setCopied(false), 2000);
  };

  if (status === 'done' && genResult) {
    return (
      <>
        <div style={{ maxWidth: 580, margin: '0 auto', padding: '48px 20px', animation: 'fadeUp 0.4s ease-out' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: `linear-gradient(135deg, ${SUCCESS}, #16A34A)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#fff', boxShadow: '0 6px 20px rgba(34,197,94,0.25)' }}><CheckIcon size={26}/></div>
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: 6 }}>Testimonial Generated</h2>
            <p style={{ color: TEXT_S, fontSize: '14px' }}>Here's the polished version, ready to embed.</p>
          </div>
          <div style={{ background: '#fff', borderRadius: '14px', border: `1px solid ${BORDER}`, overflow: 'hidden', marginBottom: 20, boxShadow: '0 2px 16px rgba(0,0,0,0.05)' }}>
            <div style={{ height: 3, background: `linear-gradient(90deg, ${BRAND}, #A78BFA)` }}/>
            <div style={{ padding: '28px' }}>
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: BRAND_LIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}><QuoteIcon size={20}/></div>
              <p style={{ fontSize: '16px', lineHeight: 1.8, color: TEXT_P, fontStyle: 'italic', marginBottom: 20 }}>"{genResult.testimonial}"</p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '10px', fontWeight: 600, color: TEXT_S, letterSpacing: '0.06em', textTransform: 'uppercase', padding: '5px 12px', background: SURFACE, borderRadius: '100px', border: `1px solid ${BORDER}` }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: SUCCESS }}/>Verified via FeedBackPILOT
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button onClick={copyWidget} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 22px', borderRadius: '11px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'inherit', background: copied ? `${SUCCESS}20` : `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: copied ? SUCCESS : '#fff', boxShadow: copied ? 'none' : `0 4px 14px ${BRAND_GLOW}`, transition: 'all 0.2s' }}>
              {copied ? <><CheckIcon size={15}/> Copied!</> : <><CopyIcon size={15}/> Copy Widget Code</>}
            </button>
            <button onClick={() => { setStatus('idle'); setAnswers(['','','']); setGenResult(null); }} style={{ padding: '11px 22px', borderRadius: '11px', border: `1.5px solid ${BORDER}`, cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'inherit', background: '#fff', color: TEXT_P }}>
              Collect Another
            </button>
          </div>
        </div>
        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)}/>}
      </>
    );
  }

  return (
    <>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 20px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36, animation: 'fadeUp 0.4s ease-out' }}>
          <h1 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: 700, marginBottom: 8, letterSpacing: '-0.02em' }}>Share your experience</h1>
          <p style={{ color: TEXT_S, fontSize: '14px', maxWidth: 380, margin: '0 auto' }}>Answer three quick questions — type or speak. Under 2 minutes.</p>
        </div>
        {questions.map((q, i) => (
          <SmartTextarea key={i} label={q.label} sub={q.sub} value={answers[i]} onChange={(v) => setAnswerAt(i, v)}/>
        ))}
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <button onClick={handleSubmit} disabled={!isValid || status === 'loading'} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 32px', borderRadius: '12px', border: 'none', cursor: (!isValid || status === 'loading') ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: 600, fontFamily: 'inherit', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: '#fff', boxShadow: `0 4px 16px ${BRAND_GLOW}`, opacity: !isValid ? 0.5 : 1, transition: 'all 0.2s' }}>
            {status === 'loading' ? <><Spinner /> Generating...</> : 'Submit & Generate Testimonial'}
          </button>
          {!isValid && answers.some(a => a.length > 0) && (
            <p style={{ marginTop: 12, fontSize: '12px', color: '#F59E0B' }}>Each answer needs at least 30 characters.</p>
          )}
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)}/>}
    </>
  );
}

/* ═══════════ DASHBOARD ═══════════ */
function Dashboard() {
  const { user } = React.useContext(AuthContext);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const fetchAll = async () => {
    try {
      const res = await fetch('/api/testimonials');
      const data = await res.json();
      setTestimonials(data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const toggleFeatured = async (id) => {
    try {
      const res = await fetch(`/api/testimonials/${id}/toggle-featured`, { method: 'PATCH' });
      const updated = await res.json();
      setTestimonials(prev => prev.map(t => t.id === id ? updated : t));
    } catch {}
  };

  const copyWidget = (id, text) => {
    navigator.clipboard.writeText(getWidgetCode(text));
    setCopiedId(id);
    setToast({ msg: 'Widget code copied!', type: 'success' });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const featured = testimonials.filter(t => t.featured);
  const regular = testimonials.filter(t => !t.featured);
  const sorted = [...featured, ...regular];

  return (
    <>
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 20px 60px' }}>
        <div style={{ marginBottom: 32, animation: 'fadeUp 0.4s ease-out' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: 4 }}>
            {user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Your Testimonials'}
          </h1>
          <p style={{ color: TEXT_S, fontSize: '14px' }}>{testimonials.length} collected · {featured.length} featured</p>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: TEXT_S }}>
            <div style={{ width: 28, height: 28, border: `3px solid ${BORDER}`, borderTopColor: BRAND, borderRadius: '50%', margin: '0 auto', animation: 'spin 0.6s linear infinite' }}/>
          </div>
        ) : testimonials.length === 0 ? (
          <div style={{ background: '#fff', borderRadius: '14px', border: `1px solid ${BORDER}`, padding: '60px 32px', textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: 6 }}>No testimonials yet</h3>
            <p style={{ color: TEXT_S, fontSize: '13px', marginBottom: 20 }}>Share your form link with clients to get started.</p>
            <Link to="/submit/demo">
              <button style={{ padding: '10px 22px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'inherit', background: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})`, color: '#fff' }}>Try the form</button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 16 }}>
            {sorted.map((t, i) => (
              <div key={t.id} style={{ background: '#fff', borderRadius: '14px', border: t.featured ? `1.5px solid ${BRAND}` : `1px solid ${BORDER}`, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', animation: `fadeUp 0.4s ease-out ${i * 0.04}s backwards` }}>
                <div style={{ height: 3, background: t.featured ? `linear-gradient(90deg, ${BRAND}, #A78BFA)` : BORDER }}/>
                <div style={{ padding: '22px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '8px', background: t.featured ? BRAND_LIGHT : '#F5F5FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <QuoteIcon size={16} color={t.featured ? BRAND : TEXT_S}/>
                    </div>
                    {t.featured && <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: BRAND, background: BRAND_LIGHT, padding: '3px 9px', borderRadius: '5px' }}>Featured</span>}
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: 1.75, color: TEXT_P, fontStyle: 'italic', marginBottom: 16 }}>"{t.testimonial}"</p>
                  <div style={{ fontSize: '11px', color: TEXT_S, marginBottom: 14 }}>
                    {new Date(t.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => copyWidget(t.id, t.testimonial)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: '8px', border: `1px solid ${BORDER}`, background: copiedId === t.id ? `${SUCCESS}15` : '#fff', color: copiedId === t.id ? SUCCESS : TEXT_P, fontSize: '12px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                      {copiedId === t.id ? <><CheckIcon size={13}/> Copied</> : <><CopyIcon size={13}/> Copy Widget</>}
                    </button>
                    <button onClick={() => toggleFeatured(t.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: '8px', border: `1px solid ${BORDER}`, background: t.featured ? '#FFFBEB' : '#fff', color: TEXT_P, fontSize: '12px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                      <StarIcon size={14} filled={t.featured}/> {t.featured ? 'Unfeature' : 'Feature'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)}/>}
    </>
  );
}

/* ═══════════ PROTECTED ROUTE ═══════════ */
function RequireAuth({ children }) {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/signin" replace/>;
  return children;
}

/* ═══════════ APP ═══════════ */
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; background: ${SURFACE}; color: ${TEXT_P}; -webkit-font-smoothing: antialiased; line-height: 1.6; }
  ::selection { background: ${BRAND_LIGHT}; color: ${BRAND_DARK}; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); }}
  @keyframes spin { to { transform: rotate(360deg); }}
  @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); }}
  @keyframes slideIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); }}
  textarea:focus, input:focus { outline: none; }
  ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-thumb { background: ${BORDER}; border-radius: 3px; }
`;

export default function App() {
  const [user, setUser] = useState(null);

  const authValue = {
    user,
    signIn: (u) => setUser(u),
    signOut: () => { userStore.signOut(); setUser(null); },
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }}/>
      <AuthContext.Provider value={authValue}>
        <BrowserRouter>
          <Nav/>
          <Routes>
            <Route path="/" element={<Landing/>}/>
            <Route path="/signin" element={<SignInPage/>}/>
            <Route path="/signup" element={<SignUpPage/>}/>
            <Route path="/forgot" element={<ForgotPasswordPage/>}/>
            <Route path="/submit/:linkId" element={<SubmitForm/>}/>
            <Route path="/dashboard" element={<RequireAuth><Dashboard/></RequireAuth>}/>
            <Route path="*" element={<Navigate to="/" replace/>}/>
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    </>
  );
}
