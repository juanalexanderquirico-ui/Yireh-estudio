import { useState } from 'react';
import { ArrowRight, BarChart3, Bot, CalendarDays, CheckCircle2, Loader2, Mail, Sparkles } from 'lucide-react';

interface LoginViewProps {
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

export function LoginView({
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
}: LoginViewProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <main className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4 sm:p-6">
      <section className="w-full max-w-5xl min-h-[680px] overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.12)] grid lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#101828] p-12 text-white">
          <img
            src={`${import.meta.env.BASE_URL}src/assets/images/agency_studio_hero_1798760612092.jpg`}
            alt="Equipo creativo trabajando en una producción"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#101828]/20 via-[#101828]/45 to-[#101828]" />

          <div className="relative flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#1D4ED8] flex items-center justify-center font-bold shadow-lg">A</div>
            <div>
              <p className="font-semibold leading-tight">AgenciaOS</p>
              <p className="text-xs text-white/70">Gestión creativa e IA</p>
            </div>
          </div>

          <div className="relative max-w-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />
              Todo tu estudio en una sola operación
            </div>
            <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight">
              Crea, programa y mide contenido sin perder el ritmo.
            </h1>
            <p className="mt-4 text-sm leading-6 text-white/75">
              Coordina clientes, agentes de IA y publicaciones verticales desde un mismo centro de control.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3">
              <FeatureIcon icon={<CalendarDays />} label="Agenda" />
              <FeatureIcon icon={<Bot />} label="Agentes" />
              <FeatureIcon icon={<BarChart3 />} label="Resultados" />
            </div>
          </div>
        </div>

        <div className="flex min-h-[680px] items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-sm">
            <div className="lg:hidden mb-10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center font-bold">A</div>
              <div>
                <p className="font-semibold text-[#0F172A]">AgenciaOS</p>
                <p className="text-xs text-[#64748B]">Gestión creativa e IA</p>
              </div>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">Bienvenido</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A]">
              {mode === 'register' ? 'Crea tu cuenta' : mode === 'reset' ? 'Recupera tu cuenta' : 'Inicia sesión'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#64748B]">
              {mode === 'register'
                ? 'Regístrate con Google o con tu correo. Si usas correo y contraseña, te enviaremos un mensaje para verificar tu cuenta.'
                : 'Accede a tu espacio de trabajo y continúa desde donde lo dejaste.'}
            </p>

            {error && (
              <div className="mt-5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]" role="alert">
                {error}
              </div>
            )}

            <div className="mt-8">
              <label htmlFor="email" className="block text-sm font-medium text-[#0F172A]">
                Correo electrónico
              </label>
              <div className="mt-2 flex gap-3">
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 block w-full rounded-xl border border-[#D8DEE8] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-70"
                  placeholder="tu-correo@ejemplo.com"
                  disabled={signingIn || sendingEmailLink}
                  required
                />
                <button
                  type="button"
                  onClick={() => void onSendEmailLink(email)}
                  disabled={sendingEmailLink}
                  className="flex-shrink-0 rounded-xl bg-[#1D4ED8] px-4 py-3 text-sm font-semibold text-white shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition hover:bg-[#1D4ED8]/90 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {sendingEmailLink ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : emailLinkSent ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Mail className="w-5 h-5" />
                  )}
                  <span className="ml-2">{sendingEmailLink ? 'Enviando...' : emailLinkSent ? 'Enlace enviado' : 'Enviar enlace'}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void onSignIn()}
              disabled={signingIn}
              className="mt-4 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition hover:border-[#AEB8C7] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {signingIn ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
              ) : (
                <GoogleMark />
              )}
              <span>{signingIn ? 'Conectando...' : 'Continuar con Google'}</span>
              {!signingIn && <ArrowRight className="ml-auto w-4 h-4 text-[#94A3B8]" />}
            </button>

            <div className="mt-8 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E8ECF2]" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">Acceso seguro</span>
              <div className="h-px flex-1 bg-[#E8ECF2]" />
            </div>

            <p className="mt-6 text-center text-xs leading-5 text-[#94A3B8]">
              Al continuar, podrás sincronizar datos y colaborar en tu cuenta empresarial.
            </p>

            <div className="mt-6 flex gap-4">
              <button
                onClick={() => setMode('login')}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-[#1D4ED8] text-white shadow-[0_5px_18px_rgba(15,23,42,0.06)]'
                    : 'bg-white text-[#0F172A] shadow-md'
                }`}
              >
                Iniciar sesión
              </button>
              <button
                onClick={() => setMode('register')}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-[#1D4ED8] text-white shadow-[0_5px_18px_rgba(15,23,42,0.06)]'
                    : 'bg-white text-[#0F172A] shadow-md'
                }`}
              >
                Registrarse
              </button>
            </div>

            {mode === 'login' && (
              <div className="mt-4">
                <p className="text-sm text-center text-[#64748B]">
                  ¿Olvidaste tu contraseña?{' '}
                  <button
                    onClick={() => setMode('reset')}
                    className="font-semibold text-[#1D4ED8] transition hover:underline"
                  >
                    Recuperar contraseña
                  </button>
                </p>
              </div>
            )}

            {mode === 'register' && (
              <div className="mt-4">
                <label htmlFor="name" className="block text-sm font-medium text-[#0F172A]">
                  Nombre completo
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-[#D8DEE8] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-70"
                  placeholder="Tu nombre completo"
                  disabled={signingIn || registering}
                  required
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register') && (
              <div className="mt-4">
                <label htmlFor="password" className="block text-sm font-medium text-[#0F172A]">
                  Contraseña
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-[#D8DEE8] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-70"
                  placeholder="Tu contraseña"
                  disabled={signingIn || registering}
                  required
                />
              </div>
            )}

            {mode === 'login' && (
              <button
                type="button"
                onClick={() => void onEmailSignIn(email, password)}
                disabled={signingIn}
                className="mt-4 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition hover:border-[#AEB8C7] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {signingIn ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
                ) : (
                  'Iniciar sesión con correo'
                )}
              </button>
            )}

            {mode === 'register' && (
              <button
                type="button"
                onClick={() => void onRegister(name, email, password)}
                disabled={registering}
                className="mt-4 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition hover:border-[#AEB8C7] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {registering ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
                ) : (
                  'Registrarse con correo'
                )}
              </button>
            )}

            {mode === 'reset' && (
              <div className="mt-4">
                <p className="text-sm text-center text-[#64748B]">
                  Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
                </p>
                <div className="mt-4">
                  <label htmlFor="reset-email" className="block text-sm font-medium text-[#0F172A]">
                    Correo electrónico
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-[#D8DEE8] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-70"
                    placeholder="tu-correo@ejemplo.com"
                    disabled={signingIn || sendingReset}
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void onSendPasswordReset(email)}
                  disabled={sendingReset}
                  className="mt-4 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-[0_5px_18px_rgba(15,23,42,0.06)] transition hover:border-[#AEB8C7] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {sendingReset ? (
                    <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
                  ) : (
                    'Enviar enlace de restablecimiento'
                  )}
                </button>
              </div>
            )}

            {mode === 'reset' && resetSent && (
              <div className="mt-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0" />
                  <span>Revisa Gmail. Te enviamos las instrucciones para cambiar tu contraseña.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

interface VerifyEmailViewProps {
  email: string;
  onResend: () => Promise<void>;
  onCheck: (code: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  sending: boolean;
  sent: boolean;
  checking: boolean;
  error: string;
}

export function VerifyEmailView({ email, onResend, onCheck, onSignOut, sending, sent, checking, error }: VerifyEmailViewProps) {
  const [code, setCode] = useState('');

  return (
    <main className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4 sm:p-6">
      <section className="w-full max-w-md rounded-[28px] border border-white/80 bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.12)] sm:p-10">
        <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
          <Mail className="w-6 h-6" />
        </div>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight text-[#0F172A]">Verifica tu correo</h2>
        <p className="mt-3 text-sm leading-6 text-[#64748B]">
          Enviamos un código de 6 dígitos a <strong className="text-[#0F172A]">{email}</strong>. Escríbelo o pégalo abajo.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]" role="alert">
            {error}
          </div>
        )}
        {sent && !error && (
          <div className="mt-5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0" />
              <span>Código enviado. Revisa tu bandeja de entrada.</span>
            </div>
          </div>
        )}

        <label htmlFor="otp-code" className="mt-6 block text-sm font-medium text-[#0F172A]">
          Código de verificación
        </label>
        <input
          id="otp-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
          onPaste={(event) => {
            event.preventDefault();
            setCode(event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6));
          }}
          placeholder="000000"
          className="mt-2 h-14 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-center text-2xl font-bold tracking-[0.35em] text-[#0F172A]"
        />

        <button
          type="button"
          onClick={() => void onCheck(code)}
          disabled={checking || code.length !== 6}
          className="mt-5 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl bg-[#1D4ED8] px-4 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {checking ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verificar código'}
        </button>
        <button
          type="button"
          onClick={() => void onResend()}
          disabled={sending}
          className="mt-3 w-full h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-[#D8DEE8] bg-white px-4 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {sending ? <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" /> : 'Enviar otro código'}
        </button>
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="mt-4 w-full text-center text-sm font-semibold text-[#64748B] transition hover:text-[#0F172A]"
        >
          Cerrar sesión y usar otra cuenta
        </button>
      </section>
    </main>
  );
}

function FeatureIcon({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
      <div className="w-7 h-7 [&_svg]:w-full [&_svg]:h-full [&_svg]:stroke-[1.5] text-[#BFDBFE]">{icon}</div>
      <p className="mt-2 text-xs font-medium text-white/85">{label}</p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M21.6 12.227c0-.709-.064-1.391-.182-2.045H12v3.868h5.382a4.6 4.6 0 0 1-1.995 3.018v2.509h3.232c1.891-1.741 2.981-4.305 2.981-7.35Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.964-.895 6.619-2.423l-3.232-2.509c-.895.6-2.039.955-3.387.955-2.605 0-4.809-1.759-5.6-4.123H3.064v2.591A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.9A6.01 6.01 0 0 1 6.08 12c0-.659.113-1.3.32-1.9V7.509H3.064A10 10 0 0 0 2 12c0 1.614.386 3.142 1.064 4.491L6.4 13.9Z" />
      <path fill="#EA4335" d="M12 5.977c1.468 0 2.786.505 3.823 1.495l2.864-2.864C16.959 3.012 14.7 2 12 2a10 10 0 0 0-8.936 5.509L6.4 10.1C7.191 7.736 9.395 5.977 12 5.977Z" />
    </svg>
  );
}
