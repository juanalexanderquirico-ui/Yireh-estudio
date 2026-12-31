import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, updateProfile, isSignInWithEmailLink, sendSignInLinkToEmail, signInWithEmailLink, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, type User } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
// Los correos de verificación, acceso y recuperación se envían en español.
auth.languageCode = 'es';
export const googleProvider = new GoogleAuthProvider();
// Permite elegir la cuenta de Google en cada inicio de sesión, en lugar de
// reutilizar silenciosamente la última cuenta usada en el navegador.
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle() {
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (error) {
    const code = error instanceof Error && 'code' in error ? String((error as { code?: string }).code) : '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}

export async function finishGoogleRedirect() {
  return getRedirectResult(auth);
}

export async function sendEmailSignInLink(email: string) {
  const actionCodeSettings = {
    url: `${window.location.origin}/`,
    handleCodeInApp: true,
  };
  await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  window.localStorage.setItem('agenciaos_email_for_sign_in', email);
}

export async function finishEmailSignInLink() {
  if (!isSignInWithEmailLink(auth, window.location.href)) return null;
  let email = window.localStorage.getItem('agenciaos_email_for_sign_in');
  if (!email) {
    email = window.prompt('Introduce el correo Gmail con el que solicitaste el enlace:');
  }
  if (!email) return null;
  const result = await signInWithEmailLink(auth, email, window.location.href);
  window.localStorage.removeItem('agenciaos_email_for_sign_in');
  window.history.replaceState({}, document.title, window.location.pathname);
  return result;
}

const verificationSettings = () => ({
  // Al verificar, Firebase ofrece volver a la app en este mismo origen.
  // Ese dominio debe estar en Firebase Authentication > Dominios autorizados.
  url: `${window.location.origin}/`,
  handleCodeInApp: false,
});

export async function sendVerificationEmail(user: User) {
  await sendEmailVerification(user, verificationSettings());
}

export async function registerWithEmail(email: string, password: string, name: string) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (name.trim()) {
    await updateProfile(result.user, { displayName: name.trim() });
  }
  // La cuenta ya existe aunque el envío falle (por ejemplo, si el dominio
  // aún no está autorizado); en ese caso la pantalla de verificación
  // permite reenviar el correo sin crear la cuenta otra vez.
  let verificationSent = true;
  try {
    await sendVerificationEmail(result.user);
  } catch {
    verificationSent = false;
  }
  return { ...result, verificationSent };
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function sendPasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email, { url: `${window.location.origin}/`, handleCodeInApp: false });
}

export async function logOutUser() {
  return signOut(auth);
}

testConnection();
