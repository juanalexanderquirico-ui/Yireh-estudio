<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/5fb1b925-0fa6-4320-b5c0-9529294cb67a

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Inicio de sesión y registro (Firebase Authentication)

La app ya incluye inicio de sesión real con Google, registro con correo y
contraseña, enlace de acceso por correo y recuperación de contraseña. Al
registrarse con correo y contraseña, Firebase envía un mensaje de
verificación y la cuenta no entra al sistema hasta verificarlo. Las cuentas
de Google ya llegan verificadas.

Para que funcione, en la [consola de Firebase](https://console.firebase.google.com/)
del proyecto configurado en `firebase-applet-config.json`:

1. Ve a **Authentication > Sign-in method** y activa:
   - **Google** (elige el correo de soporte del proyecto).
   - **Correo electrónico/contraseña**. Activa también el enlace por correo
     si quieres usar el botón “Enviar enlace”.
2. Ve a **Authentication > Settings > Dominios autorizados** y agrega
   `localhost` para probar en Visual Studio Code y el dominio público donde
   publiques la app. Sin esto, Google y los correos de verificación fallan
   con errores de dominio no autorizado.
3. En **Authentication > Templates** puedes personalizar en español el
   asunto y el texto del correo de verificación, el de restablecer
   contraseña y el de enlace de acceso.

Nota: Firebase no envía un correo de bienvenida cuando alguien se registra
con Google. Para eso se necesita un servicio de correo en el servidor
(por ejemplo, una Cloud Function con Resend o SendGrid).
