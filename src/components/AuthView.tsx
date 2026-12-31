import { useState } from 'react';
import { ArrowRight, BarChart3, Bot, CalendarDays, CheckCircle2, Loader2, Mail, Sparkles } from 'lucide-react';

interface AuthViewProps {
  onSignIn: () => Promise<void>;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onSendPasswordReset: (email: string) => Promise<void>;
  onSendEmailLink: (email: string) => Promise<void>;
  signingIn: boolean;
  registering: boolean;
  sendingReset: boolean;
  resetSent: boolean;
  sendingEmailLink: boolean;
  emailLinkSent: boolean;
  error: string;
}

export function AuthView({
  onSignIn,
  onRegister,
  onEmailSignIn,
  onSendPasswordReset,
  onSendEmailLink,
  signingIn,
  registering,
  sendingReset,
  resetSent,
  sendingEmailLink,
  emailLinkSent,
  error,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [localError, setLocalError] = useState('');

  const switchMode = (nextMode: 'login' | 'register' | 'reset') => {
    setMode(nextMode);
    setLocalError('');
    setPassword('');
    setPasswordConfirmation('');
  };

  const submitPasswordLogin = () => {
    if (!email || !password) {
      setLocalError('Completa tu correo y contraseña.');
      return;
    }
    setLocalError('');
    void onEmailSignIn(email, password);
  };

  const submitRegistration = () => {
    if (!name.trim() || !email || !password || !passwordConfirmation) {
      setLocalError('Completa el nombre, el correo y ambas contraseñas.');
      return;
    }
    if (password !== passwordConfirmation) {
      setLocalError('Las contraseñas no coinciden. Escríbelas nuevamente.');
      return;
    }
    if (password.length < 6) {
      setLocalError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setLocalError('');
    void onRegister(name, email, password);
  };

  const displayedError = localError || error;

  return (
    <main className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4 sm:p-6">
      <section className="w-full max-w-5xl min-h-[680px] overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.12)] grid lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#101828] p-12 text-white">
          <img src={`${import.meta.env.BASE_URL}src/assets/images/agency_studio_hero_1798760612092.jpg`} alt="Equipo creativo de AgenciaOS" className="absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101828]/20 via-[#101828]/45 to-[#101828]" />

          <div className="relative flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#1D4ED8] flex items-center justify-center font-bold shadow-lg">A</div>
            <div><p className="font-semibold leading-tight">AgenciaOS</p><p className="text-xs text-white/70">Gestión creativa e IA</p></div>
          </div>

          <div className="relative max-w-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />Todo tu estudio en una sola operación
            </div>
            <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight">Crea, programa y mide contenido sin perder el ritmo.</h1>
            <p className="mt-4 text-sm leading-6 text-white/75">Coordina clientes, agentes de IA y publicaciones verticales desde un mismo centro de control.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              <Feature icon={<CalendarDays />} label="Agenda" />
              <Feature icon={<Bot />} label="Agentes" />
              <Feature icon={<BarChart3 />} label="Resultados" />
            </div>
          </div>
        </aside>

        <div className="flex min-h-[680px] items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">AgenciaOS</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A]">
              {mode === 'login' ? 'Iniciar sesión' : mode === 'register' ? 'Registrarse' : 'Recuperar contraseña'}
            </h2>

            {displayedError && (
              <div className="mt-5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]" role="alert">
                {displayedError}
              </div>
            )}

            {mode === 'login' && (
              <>
                <button type="button" onClick={() => void onSignIn()} disabled={signingIn} className="mt-7 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition hover:bg-[#F8FAFC] disabled:opacity-70">
                  {signingIn ? <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" /> : <GoogleMark />}
                  <span>{signingIn ? 'Conectando...' : 'Continuar con Google'}</span>
                  {!signingIn && <ArrowRight className="ml-auto w-4 h-4 text-[#94A3B8]" />}
                </button>

                <button type="button" onClick={() => void onSendEmailLink(email)} disabled={sendingEmailLink || !email} className="mt-3 w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#1D4ED8] transition hover:bg-[#F8FAFC] disabled:opacity-60">
                  {sendingEmailLink ? <Loader2 className="w-4 h-4 animate-spin" /> : emailLinkSent ? <CheckCircle2 className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                  {sendingEmailLink ? 'Enviando enlace...' : emailLinkSent ? 'Enlace enviado a tu correo' : 'Recibir enlace por correo'}
                </button>

                <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-[#E8ECF2]" /><span className="text-[11px] uppercase tracking-wider text-[#94A3B8]">también puedes</span><div className="h-px flex-1 bg-[#E8ECF2]" /></div>

                <Field label="Correo electrónico" id="login-email" type="email" value={email} onChange={setEmail} placeholder="tu@gmail.com" />
                <div className="mt-4"><Field label="Contraseña" id="login-password" type="password" value={password} onChange={setPassword} placeholder="Tu contraseña" /></div>
                <button type="button" onClick={submitPasswordLogin} disabled={signingIn} className="mt-4 w-full h-12 rounded-xl bg-[#1D4ED8] text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:opacity-70">
                  {signingIn ? 'Iniciando sesión...' : 'Entrar'}
                </button>

                <button type="button" onClick={() => switchMode('reset')} className="mt-4 w-full text-sm font-medium text-[#64748B] hover:text-[#1D4ED8]">¿Olvidaste tu contraseña?</button>

                <div className="mt-7 border-t border-[#E8ECF2] pt-5 text-center">
                  <p className="text-sm text-[#64748B]">¿Aún no tienes una cuenta?</p>
                  <button type="button" onClick={() => switchMode('register')} className="mt-2 w-full h-11 rounded-xl border border-[#C7D2FE] bg-[#EFF6FF] text-sm font-semibold text-[#1D4ED8] transition hover:bg-[#DBEAFE]">Registrarse</button>
                </div>
              </>
            )}

            {mode === 'register' && (
              <form className="mt-7" onSubmit={(event) => { event.preventDefault(); submitRegistration(); }}>
                <Field label="Nombre" id="register-name" type="text" value={name} onChange={setName} placeholder="Tu nombre completo" />
                <div className="mt-4"><Field label="Correo electrónico" id="register-email" type="email" value={email} onChange={setEmail} placeholder="tu@gmail.com" /></div>
                <div className="mt-4"><Field label="Contraseña" id="register-password" type="password" value={password} onChange={setPassword} placeholder="Mínimo 6 caracteres" /></div>
                <div className="mt-4"><Field label="Confirmar contraseña" id="register-password-confirm" type="password" value={passwordConfirmation} onChange={setPasswordConfirmation} placeholder="Escribe la contraseña otra vez" /></div>

                {passwordConfirmation && password !== passwordConfirmation && (
                  <p className="mt-2 text-xs font-medium text-[#DC2626]">Las contraseñas no coinciden.</p>
                )}

                <button type="submit" disabled={registering} className="mt-5 w-full h-12 rounded-xl bg-[#1D4ED8] text-sm font-semibold text-white transition hover:bg-[#1E40AF] disabled:opacity-70">
                  {registering ? 'Creando cuenta...' : 'Crear cuenta'}
                </button>

                <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-[#E8ECF2]" /><span className="text-[11px] uppercase tracking-wider text-[#94A3B8]">también puedes</span><div className="h-px flex-1 bg-[#E8ECF2]" /></div>

                <button type="button" onClick={() => void onSignIn()} disabled={signingIn} className="w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] disabled:opacity-70">
                  {signingIn ? <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" /> : <GoogleMark />}Continuar con Google
                </button>

                <button type="button" onClick={() => switchMode('login')} className="mt-5 w-full text-sm font-semibold text-[#1D4ED8]">Ya tengo una cuenta · Iniciar sesión</button>
              </form>
            )}

            {mode === 'reset' && (
              <div className="mt-7">
                <p className="text-sm leading-6 text-[#64748B]">Escribe tu correo y te enviaremos un enlace para restablecer la contraseña.</p>
                <div className="mt-5"><Field label="Correo electrónico" id="reset-email" type="email" value={email} onChange={setEmail} placeholder="tu@gmail.com" /></div>
                <button type="button" onClick={() => void onSendPasswordReset(email)} disabled={sendingReset || !email} className="mt-4 w-full h-12 rounded-xl bg-[#1D4ED8] text-sm font-semibold text-white disabled:opacity-70">
                  {sendingReset ? 'Enviando...' : 'Enviar enlace de recuperación'}
                </button>
                {resetSent && <p className="mt-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">Revisa tu Gmail. Te enviamos las instrucciones.</p>}
                <button type="button" onClick={() => switchMode('login')} className="mt-5 w-full text-sm font-semibold text-[#1D4ED8]">Volver a iniciar sesión</button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function Field({ label, id, type, value, onChange, placeholder }: { label: string; id: string; type: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="block text-sm font-medium text-[#0F172A]">{label}</span>
      <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} autoComplete={type === 'password' ? 'new-password' : type === 'email' ? 'email' : 'name'} className="mt-2 block w-full rounded-xl border border-[#D8DEE8] bg-white px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]" required />
    </label>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md"><div className="w-7 h-7 text-[#BFDBFE] [&_svg]:w-full [&_svg]:h-full [&_svg]:stroke-[1.5]">{icon}</div><p className="mt-2 text-xs font-medium text-white/85">{label}</p></div>;
}

function GoogleMark() {
  return <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.227c0-.709-.064-1.391-.182-2.045H12v3.868h5.382a4.6 4.6 0 0 1-1.995 3.018v2.509h3.232c1.891-1.741 2.981-4.305 2.981-7.35Z"/><path fill="#34A853" d="M12 22c2.7 0 4.964-.895 6.619-2.423l-3.232-2.509c-.895.6-2.039.955-3.387.955-2.605 0-4.809-1.759-5.6-4.123H3.064v2.591A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 13.9A6.01 6.01 0 0 1 6.08 12c0-.659.113-1.3.32-1.9V7.509H3.064A10 10 0 0 0 2 12c0 1.614.386 3.142 1.064 4.491L6.4 13.9Z"/><path fill="#EA4335" d="M12 5.977c1.468 0 2.786.505 3.823 1.495l2.864-2.864C16.959 3.012 14.7 2 12 2a10 10 0 0 0-8.936 5.509L6.4 10.1C7.191 7.736 9.395 5.977 12 5.977Z"/></svg>;
}
