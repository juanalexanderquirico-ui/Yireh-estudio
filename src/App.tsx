import React, { Component, useEffect, useState } from 'react';
import { Menu, Search, Plus, Cloud } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  finishEmailSignInLink,
  finishGoogleRedirect,
  logOutUser,
  registerWithEmail,
  sendEmailSignInLink,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from './lib/firebase';
import {
  createAgencyDoc,
  deleteAgencyDoc,
  loadAgencyFromFirestore,
  loadLocalPreview,
  saveLocalPreview,
  seedDemoToFirestore,
  updateAgencyDoc,
  type CollectionName,
} from './lib/agencyStore';
import {
  type AgencyState,
  type ContentFormat,
  type ContentItem,
  type NavSection,
  type SocialPlatform,
  type TaskItem,
  makeSafeId,
} from './types';
import { Sidebar } from './components/Sidebar';
import { ResearchModal, ResearchPanel } from './components/ResearchPanel';
import { InicioView, MiDiaView, ModulosView } from './components/OverviewView';
import {
  ArchivosView,
  ClientesView,
  ComunicacionesView,
  InteraccionesView,
  ProyectosView,
  TareasView,
} from './components/WorkViews';
import { AgentesView, ConexionesView } from './components/ConnectionsAndAgentsView';
import { CalendarioView, ContentStudioModal, ContenidoView } from './components/ContentStudioView';
import { ResultadosView } from './components/ResultsView';
import { VerifyEmailView } from './components/LoginView';
import { AuthView } from './components/AuthView';

const SECTION_LABELS: Record<NavSection, string> = {
  inicio: 'Inicio',
  'mi-dia': 'Mi día te toca',
  modulos: 'Módulos',
  proyectos: 'Proyectos',
  tareas: 'Tareas',
  contenido: 'Contenido',
  calendario: 'Calendario',
  archivos: 'Archivos',
  interacciones: 'Interacciones',
  resultados: 'Resultados',
  comunicaciones: 'Comunicaciones',
  conexiones: 'Más herramientas / Conexiones',
  'ia-agentes': 'IA y Agentes',
  clientes: 'Clientes',
  investigacion: 'Lupa de investigación',
};

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9] p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-3">
            <h1 className="text-lg font-semibold text-[#0F172A]">Ocurrió un problema inesperado</h1>
            <p className="text-sm text-[#475569]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AgencyApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [sendingEmailLink, setSendingEmailLink] = useState(false);
  const [emailLinkSent, setEmailLinkSent] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);
  const [otpPending, setOtpPending] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [, setVerificationTick] = useState(0);
  const [authError, setAuthError] = useState('');
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [state, setState] = useState<AgencyState>(() => loadLocalPreview());

  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [moreToolsOpen, setMoreToolsOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [researchModalOpen, setResearchModalOpen] = useState(false);

  // Content studio modal state
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioFormat, setStudioFormat] = useState<ContentFormat>('Reel');
  const [studioClientId, setStudioClientId] = useState<string | undefined>(undefined);
  const [studioPlatform, setStudioPlatform] = useState<SocialPlatform | undefined>(undefined);
  const [studioTopic, setStudioTopic] = useState('');

  const ownerId = user?.uid || 'preview_user';

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 3200);
  };

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load Firestore when signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    let active = true;
    setSyncingCloud(true);
    loadAgencyFromFirestore(user.uid)
      .then((cloudState) => {
        if (!active) return;
        const hasAnyData = cloudState.clients.length > 0 || cloudState.agents.length > 0;
        if (hasAnyData) {
          setState(cloudState);
        } else {
          setState(cloudState);
        }
      })
      .catch(() => {
        notify('No se pudo cargar tu espacio en la nube. Revisa permisos o conexión.');
      })
      .finally(() => {
        if (active) setSyncingCloud(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Persist local preview when not signed in
  useEffect(() => {
    if (!user) {
      saveLocalPreview(state);
    }
  }, [state, user]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithGoogle();
      notify('Sesión de Google iniciada. Te enviaremos un código de verificación.');
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String((error as { code?: string }).code) : '';
      if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
        setAuthError('El navegador bloqueó la ventana. Permite ventanas emergentes para este sitio e inténtalo de nuevo.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('Este dominio no está autorizado en Firebase. Agrega localhost y el dominio público en Autenticación > Dominios autorizados.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('El proveedor Google no está habilitado. Actívalo en Firebase Authentication > Sign-in method.');
      } else {
        setAuthError('No se pudo iniciar sesión con Google. Revisa tu conexión e inténtalo de nuevo.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOutUser();
    setState(loadLocalPreview());
    notify('Sesión cerrada.');
  };

  const handleSeedCloud = async () => {
    if (!user) return;
    setSyncingCloud(true);
    try {
      const seeded = await seedDemoToFirestore(user.uid);
      setState(seeded);
      notify('Datos iniciales guardados en Firebase.');
    } catch {
      notify('No se pudieron cargar los datos de ejemplo.');
    } finally {
      setSyncingCloud(false);
    }
  };

  const handleSendEmailLink = async (email: string) => {
    setSendingEmailLink(true);
    setEmailLinkSent(false);
    setAuthError('');
    try {
      await sendEmailSignInLink(email);
      setEmailLinkSent(true);
      notify('Te enviamos un enlace seguro a tu correo.');
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String((error as { code?: string }).code) : '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError('El acceso por correo no está habilitado en Firebase Authentication.');
      } else if (code === 'auth/invalid-email') {
        setAuthError('Introduce un correo electrónico válido.');
      } else {
        setAuthError('No se pudo enviar el enlace. Revisa el correo e inténtalo de nuevo.');
      }
    } finally {
      setSendingEmailLink(false);
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    setRegistering(true);
    setAuthError('');
    try {
      await registerWithEmail(email, password, name);
      setOtpVerified(false);
      setOtpPending(true);
      notify('Cuenta creada. Te enviaremos un código de verificación.');
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String((error as { code?: string }).code) : '';
      if (code === 'auth/email-already-in-use') setAuthError('Este correo ya tiene una cuenta registrada. Inicia sesión en lugar de registrarte.');
      else if (code === 'auth/weak-password') setAuthError('La contraseña debe tener al menos 6 caracteres.');
      else if (code === 'auth/invalid-email') setAuthError('Introduce un correo electrónico válido.');
      else if (code === 'auth/operation-not-allowed') setAuthError('El acceso por correo y contraseña no está habilitado en Firebase Authentication.');
      else setAuthError('No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.');
    } finally {
      setRegistering(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user?.uid || !user.email) return;
    setSendingVerification(true);
    setVerificationSent(false);
    setAuthError('');
    try {
      const response = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid, email: user.email }),
      });
      const text = await response.text();
      let payload: { error?: string; sent?: boolean; ticket?: string };
      try {
        payload = JSON.parse(text);
      } catch {
        throw new Error('El servidor devolvió una respuesta no válida. Intenta nuevamente.');
      }
      if (!response.ok) throw new Error(payload.error || 'No se pudo enviar el código.');
      setVerificationSent(Boolean(payload.sent));
      setOtpTicket(payload.ticket || '');
      setOtpPending(true);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'No se pudo enviar el código de verificación.');
    } finally {
      setSendingVerification(false);
    }
  };

  const handleCheckVerification = async (code: string) => {
    if (!user?.uid || !user.email) return;
    setCheckingVerification(true);
    setAuthError('');
    try {
      const response = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.uid, email: user.email, code, ticket: otpTicket }),
      });
      const text = await response.text();
      let payload: { error?: string; verified?: boolean };
      try {
        payload = JSON.parse(text);
      } catch {
        throw new Error('El servidor devolvió una respuesta no válida. Intenta nuevamente.');
      }
      if (!response.ok) throw new Error(payload.error || 'El código no es válido.');
      if (!payload.verified) throw new Error('No se pudo verificar el código.');
      window.localStorage.setItem(`agenciaos_verified_${user.uid}`, 'true');
      setOtpVerified(true);
      setOtpPending(false);
      notify('Correo verificado. Bienvenido a tu espacio de trabajo.');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'No se pudo verificar el código.');
    } finally {
      setCheckingVerification(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithEmail(email, password);
      notify('Sesión iniciada correctamente.');
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String((error as { code?: string }).code) : '';
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') setAuthError('El correo no está registrado o la contraseña no es correcta.');
      else if (code === 'auth/wrong-password') setAuthError('La contraseña no es correcta.');
      else if (code === 'auth/invalid-email') setAuthError('Introduce un correo electrónico válido.');
      else if (code === 'auth/too-many-requests') setAuthError('Demasiados intentos. Espera unos minutos antes de volver a intentar.');
      else setAuthError('No se pudo iniciar sesión. Revisa tus datos e inténtalo de nuevo.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSendPasswordReset = async (email: string) => {
    setSendingReset(true);
    setResetSent(false);
    setAuthError('');
    try {
      await sendPasswordReset(email);
      setResetSent(true);
      notify('Te enviamos las instrucciones para restablecer la contraseña.');
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String((error as { code?: string }).code) : '';
      if (code === 'auth/user-not-found') setAuthError('No existe una cuenta registrada con ese correo.');
      else if (code === 'auth/invalid-email') setAuthError('Introduce un correo electrónico válido.');
      else setAuthError('No se pudo enviar el correo de recuperación.');
    } finally {
      setSendingReset(false);
    }
  };

  // Generic state + Firestore mutation helpers
  async function addItem<K extends CollectionName>(
    colName: K,
    item: AgencyState[K][number],
    successMsg?: string
  ) {
    setState((prev) => ({
      ...prev,
      [colName]: [item, ...prev[colName]],
    }));
    if (user) {
      try {
        const record = { ...item, ownerId: user.uid } as Record<string, unknown> & {
          id: string;
          ownerId: string;
        };
        if (
          colName !== 'clients' &&
          colName !== 'agents' &&
          typeof record.clientId === 'string' &&
          record.clientId !== '' &&
          !state.clients.some((c) => c.id === record.clientId)
        ) {
          record.clientId = '';
        }
        await createAgencyDoc(colName, record);
      } catch {
        notify('Error al guardar en la base de datos.');
      }
    }
    if (successMsg) notify(successMsg);
  }

  async function patchItem<K extends CollectionName>(
    colName: K,
    id: string,
    patch: Partial<AgencyState[K][number]>
  ) {
    setState((prev) => ({
      ...prev,
      [colName]: prev[colName].map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
    if (user) {
      try {
        await updateAgencyDoc(colName, id, patch as Record<string, unknown>);
      } catch {
        notify('Error al actualizar en la base de datos.');
      }
    }
  }

  async function removeItem<K extends CollectionName>(colName: K, id: string) {
    setState((prev) => ({
      ...prev,
      [colName]: prev[colName].filter((row) => row.id !== id),
    }));
    if (user) {
      try {
        await deleteAgencyDoc(colName, id);
      } catch {
        notify('Error al eliminar en la base de datos.');
      }
    }
  }

  const openStudio = (
    format: ContentFormat = 'Reel',
    clientId?: string,
    platform?: SocialPlatform,
    topic?: string
  ) => {
    setStudioFormat(format);
    setStudioClientId(clientId);
    setStudioPlatform(platform);
    setStudioTopic(topic || '');
    setStudioOpen(true);
  };

  const handleToggleTask = (task: TaskItem) => {
    patchItem('tasks', task.id, {
      status: task.status === 'Completada' ? 'Pendiente' : 'Completada',
    });
  };

  const handleAddQuickTask = (title: string, clientId: string, isToday: boolean) => {
    addItem(
      'tasks',
      {
        id: makeSafeId('tsk'),
        ownerId,
        clientId,
        projectId: '',
        title,
        priority: 'Media',
        dueDate: new Date().toISOString().slice(0, 10),
        assignee: user?.displayName || 'Equipo',
        status: 'Pendiente',
        isToday,
      },
      'Tarea agregada.'
    );
  };

  const pendingTodayCount = state.tasks.filter(
    (t) => t.isToday && t.status !== 'Completada'
  ).length;
  const pendingInteractionsCount = state.interactions.filter(
    (i) => i.status !== 'Respondido'
  ).length;

  const isEmptyCloud = user && !syncingCloud && state.clients.length === 0 && state.agents.length === 0;

  // Auth redirect handler
  useEffect(() => {
    void (async () => {
      try {
        await finishGoogleRedirect();
        await finishEmailSignInLink();
      } catch (error) {
        const message = error instanceof Error ? error.message : 'No se pudo completar el inicio de sesión.';
        setAuthError(message);
      }
    })();
  }, []);

  // Verificación OTP automática al iniciar sesión
  useEffect(() => {
    if (!authReady || !user?.uid || !user.email) return;
    const alreadyVerified = window.localStorage.getItem(`agenciaos_verified_${user.uid}`) === 'true';
    if (alreadyVerified) {
      setOtpVerified(true);
      setOtpPending(false);
      return;
    }
    setOtpVerified(false);
    setOtpPending(true);
    if (!sendingVerification) {
      void handleResendVerification();
    }
  }, [authReady, user?.uid]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FB]">
        <div className="w-8 h-8 rounded-full border-2 border-[#CBD5E1] border-t-[#1D4ED8] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthView
      onSignIn={handleSignIn}
      onRegister={handleRegister}
      onEmailSignIn={handleEmailSignIn}
      onSendPasswordReset={handleSendPasswordReset}
      onSendEmailLink={handleSendEmailLink}
      signingIn={signingIn}
      registering={registering}
      sendingReset={sendingReset}
      resetSent={resetSent}
      sendingEmailLink={sendingEmailLink}
      emailLinkSent={emailLinkSent}
      error={authError}
    />;
  }

  // Las cuentas de correo/contraseña deben verificar su correo antes de
  // entrar. Google y el enlace por correo ya llegan verificados.
  if (!user.emailVerified) {
    return (
      <VerifyEmailView
        email={user.email || ''}
        onResend={handleResendVerification}
        onCheck={handleCheckVerification}
        onSignOut={handleSignOut}
        sending={sendingVerification}
        sent={verificationSent}
        checking={checkingVerification}
        error={authError}
      />
    );
  }

  // El usuario puede entrar solo después de introducir el código enviado por correo.
  if (!otpVerified) {
    return (
      <VerifyEmailView
        email={user.email || ''}
        onResend={handleResendVerification}
        onCheck={handleCheckVerification}
        onSignOut={handleSignOut}
        sending={sendingVerification}
        sent={verificationSent}
        checking={checkingVerification}
        error={authError}
      />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F6F7F9]">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        moreToolsOpen={moreToolsOpen}
        onToggleMoreTools={() => setMoreToolsOpen((o) => !o)}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        pendingTodayCount={pendingTodayCount}
        pendingInteractionsCount={pendingInteractionsCount}
        onOpenResearch={() => setResearchModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Clean Top Bar Contract: Breadcrumb | Search & Primary Action */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden p-2 -ml-2 text-[#475569] hover:text-[#0F172A] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm text-[#64748B] truncate whitespace-nowrap">
              <span>AgenciaOS</span>
              <span className="mx-2 text-[#CBD5E1]">/</span>
              <span className="font-semibold text-[#0F172A]">
                {SECTION_LABELS[activeSection]}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setResearchModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#475569] bg-[#F6F7F9] hover:bg-[#E2E8F0] border border-[#E5E7EB] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>Investigar</span>
            </button>
            <button
              type="button"
              onClick={() => openStudio('Reel')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear contenido</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-[1280px] mx-auto space-y-6">
            {/* Non-blocking cloud onboarding bar if signed in with empty Firestore */}
            {isEmptyCloud && (
              <div className="bg-white border border-[#DBEAFE] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Cloud className="w-5 h-5 text-[#1D4ED8] shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">
                      Tu base de datos en la nube está lista y vacía
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Puedes crear tus propios clientes o cargar un conjunto inicial de ejemplo para probar la agenda, redes y agentes.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSeedCloud}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
                >
                  Cargar datos de ejemplo
                </button>
              </div>
            )}

            {activeSection === 'inicio' && (
              <InicioView
                state={state}
                onNavigate={setActiveSection}
                onOpenResearch={() => setResearchModalOpen(true)}
                onOpenNewContent={(fmt) => openStudio(fmt || 'Reel')}
                onToggleTask={handleToggleTask}
                onAddQuickTask={handleAddQuickTask}
              />
            )}

            {activeSection === 'mi-dia' && (
              <MiDiaView
                state={state}
                onToggleTask={handleToggleTask}
                onAddQuickTask={handleAddQuickTask}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'modulos' && (
              <ModulosView
                state={state}
                onNavigate={setActiveSection}
                onOpenResearch={() => setResearchModalOpen(true)}
              />
            )}

            {activeSection === 'proyectos' && (
              <ProyectosView
                state={state}
                ownerId={ownerId}
                onCreateProject={(item) => addItem('projects', item, 'Proyecto creado.')}
                onUpdateProject={(id, patch) => patchItem('projects', id, patch)}
                onDeleteProject={(id) => removeItem('projects', id)}
              />
            )}

            {activeSection === 'tareas' && (
              <TareasView
                state={state}
                ownerId={ownerId}
                onCreateTask={(item) => addItem('tasks', item, 'Tarea creada.')}
                onToggleTask={handleToggleTask}
                onDeleteTask={(id) => removeItem('tasks', id)}
              />
            )}

            {activeSection === 'contenido' && (
              <ContenidoView
                state={state}
                onOpenStudio={(fmt) => openStudio(fmt)}
                onUpdateContent={(id, patch) => patchItem('contents', id, patch)}
                onDeleteContent={(id) => removeItem('contents', id)}
              />
            )}

            {activeSection === 'calendario' && (
              <CalendarioView
                state={state}
                onOpenStudio={(fmt) => openStudio(fmt)}
                onUpdateContent={(id, patch) => patchItem('contents', id, patch)}
              />
            )}

            {activeSection === 'archivos' && (
              <ArchivosView
                state={state}
                ownerId={ownerId}
                onCreateFile={(item) => addItem('files', item, 'Archivo registrado.')}
                onDeleteFile={(id) => removeItem('files', id)}
              />
            )}

            {activeSection === 'interacciones' && (
              <InteraccionesView
                state={state}
                onUpdateInteraction={(id, patch) => patchItem('interactions', id, patch)}
              />
            )}

            {activeSection === 'resultados' && <ResultadosView state={state} />}

            {activeSection === 'comunicaciones' && (
              <ComunicacionesView
                state={state}
                ownerId={ownerId}
                onCreateComm={(item) => addItem('communications', item, 'Mensaje guardado.')}
                onUpdateComm={(id, patch) => patchItem('communications', id, patch)}
              />
            )}

            {activeSection === 'conexiones' && (
              <ConexionesView
                state={state}
                ownerId={ownerId}
                onCreateConnection={(item) => addItem('connections', item, 'Red social conectada.')}
                onUpdateConnection={(id, patch) => patchItem('connections', id, patch)}
                onDeleteConnection={(id) => removeItem('connections', id)}
                onScheduleFromConnection={(conn) =>
                  openStudio('Reel', conn.clientId, conn.platform)
                }
              />
            )}

            {activeSection === 'ia-agentes' && (
              <AgentesView
                state={state}
                ownerId={ownerId}
                onCreateAgent={(item) => addItem('agents', item, 'Agente configurado.')}
                onUpdateAgent={(id, patch) => patchItem('agents', id, patch)}
                onDeleteAgent={(id) => removeItem('agents', id)}
                onScheduleProposedPost={(item: ContentItem) =>
                  addItem('contents', item, 'Propuesta agregada al calendario.')
                }
              />
            )}

            {activeSection === 'clientes' && (
              <ClientesView
                state={state}
                ownerId={ownerId}
                onCreateClient={(item) => addItem('clients', item, 'Cliente agregado.')}
                onDeleteClient={(id) => removeItem('clients', id)}
                onOpenConnections={() => {
                  setMoreToolsOpen(true);
                  setActiveSection('conexiones');
                }}
              />
            )}

            {activeSection === 'investigacion' && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#0F172A]">Lupa de investigación</h1>
                  <p className="text-sm text-[#64748B] mt-1">
                    Investiga tendencias, competencia e ideas de Reels, carretes y Shorts con datos web actualizados.
                  </p>
                </div>
                <ResearchPanel
                  clients={state.clients}
                  notes={state.research}
                  ownerId={ownerId}
                  onSaveNote={(note) => addItem('research', note)}
                  onSendToStudio={(topic, clientId, platform) =>
                    openStudio('Reel', clientId, platform as SocialPlatform, topic)
                  }
                />
              </div>
            )}
          </div>
        </main>
      </div>

      <ResearchModal
        open={researchModalOpen}
        onClose={() => setResearchModalOpen(false)}
        clients={state.clients}
        notes={state.research}
        ownerId={ownerId}
        onSaveNote={(note) => addItem('research', note)}
        onSendToStudio={(topic, clientId, platform) => {
          setResearchModalOpen(false);
          openStudio('Reel', clientId, platform as SocialPlatform, topic);
        }}
      />

      <ContentStudioModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        state={state}
        ownerId={ownerId}
        initialFormat={studioFormat}
        initialClientId={studioClientId}
        initialPlatform={studioPlatform}
        initialTopic={studioTopic}
        onSaveContent={(item) => addItem('contents', item, 'Pieza guardada in la agenda.')}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-lg shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AgencyApp />
    </ErrorBoundary>
  );
}
