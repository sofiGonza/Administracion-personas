// Pantalla de inicio de sesión: correo/contraseña, registro con verificación
// por correo y Google. Diseño sobrio empresarial: tarjeta centrada sobre fondo
// corporativo.
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import axios from 'axios';
import Feather from '@expo/vector-icons/Feather';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/provides/AuthContext';
import { mensajeDeError } from '../src/provides/apiClient';
import { API_AUTH, APP_SCHEME } from '../src/config';
import { colores, radios, tipografia } from '../src/theme/tokens';

// Regla del backend: mínimo 8 caracteres, una mayúscula, una minúscula y un número.
const PASSWORD_SEGURA = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;

export default function Login() {
  const { iniciarSesion, isSession, errorOAuth, limpiarErrorOAuth, procesarUrlOAuth } = useAuth();
  const router = useRouter();
  // 'login' = iniciar sesión | 'registro' = crear cuenta | 'verificar' = código
  const [modo, setModo] = useState('login');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  // Mostrar u ocultar cada contraseña mientras se escribe.
  const [verPassword, setVerPassword] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);

  // Si ya hay una sesión guardada (o el login acaba de completarse), salimos del
  // login y entramos a las pestañas. Sin esto la app se quedaba en esta pantalla.
  useEffect(() => {
    if (isSession) {
      router.replace('/(tabs)');
    }
  }, [isSession, router]);

  function cambiarModo(nuevo) {
    setModo(nuevo);
    setError('');
    setAviso('');
    limpiarErrorOAuth();
  }

  async function entrar() {
    setError('');
    limpiarErrorOAuth();
    setCargando(true);
    try {
      const respuesta = await axios.post(`${API_AUTH}/api/auth/login`, { correo, password });
      await iniciarSesion(respuesta.data.cuenta, respuesta.data.token);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }

  // Crea la cuenta en el backend. El backend envía el código de 6 dígitos al
  // correo y deja la cuenta pendiente hasta verificarla.
  async function registrarse() {
    setError('');
    setAviso('');

    if (!nombre.trim() || !apellido.trim()) {
      setError('Escribe tu nombre y tu apellido');
      return;
    }
    if (!correo.trim()) {
      setError('Escribe tu correo');
      return;
    }
    if (!PASSWORD_SEGURA.test(password)) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número');
      return;
    }
    if (password !== confirmar) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setCargando(true);
    try {
      // El backend guarda un solo campo "nombre"; se envía nombre + apellido.
      const nombreCompleto = `${nombre.trim()} ${apellido.trim()}`.slice(0, 100);
      const respuesta = await axios.post(`${API_AUTH}/api/auth/registro`, {
        nombre: nombreCompleto,
        correo: correo.trim(),
        password
      });
      setCodigo('');
      setAviso(respuesta.data.mensaje || 'Cuenta creada. Revisa tu correo para el código de verificación.');
      setModo('verificar');
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }

  // Valida el código y, si es correcto, inicia sesión automáticamente con las
  // credenciales que la persona acaba de registrar.
  async function verificarCodigo() {
    setError('');
    if (!/^\d{6}$/.test(codigo.trim())) {
      setError('Escribe el código de 6 dígitos que llegó a tu correo');
      return;
    }

    setCargando(true);
    try {
      await axios.post(`${API_AUTH}/api/auth/verificar`, {
        correo: correo.trim(),
        codigo: codigo.trim()
      });
    } catch (err) {
      setError(mensajeDeError(err));
      setCargando(false);
      return;
    }

    try {
      const respuesta = await axios.post(`${API_AUTH}/api/auth/login`, {
        correo: correo.trim(),
        password
      });
      await iniciarSesion(respuesta.data.cuenta, respuesta.data.token);
    } catch (err) {
      // La cuenta quedó verificada aunque el ingreso automático falle.
      setAviso('Cuenta verificada. Ya puedes iniciar sesión.');
      setModo('login');
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }

  async function reenviarCodigo() {
    setError('');
    setAviso('');
    setCargando(true);
    try {
      const respuesta = await axios.post(`${API_AUTH}/api/auth/reenviar-verificacion`, {
        correo: correo.trim()
      });
      setAviso(respuesta.data.mensaje || 'Si el correo corresponde a una cuenta sin verificar, se envió un nuevo código.');
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }

  // Ingreso OAuth con Google: en web se navega en la misma pestaña y el callback
  // vuelve al frontend con ?codigo=..., que AuthContext canjea por el JWT.
  // En móvil se abre una pestaña segura que se cierra sola al volver al enlace
  // profundo miapp://login?codigo=... . Si el sistema no la soporta, se abre el
  // navegador externo y AuthContext recibe el enlace por Linking.
  async function ingresoGoogle() {
    limpiarErrorOAuth();
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.assign(`${API_AUTH}/api/auth/google`);
      return;
    }

    const url = `${API_AUTH}/api/auth/google?redirect=${encodeURIComponent(APP_SCHEME)}`;
    try {
      const resultado = await WebBrowser.openAuthSessionAsync(url, APP_SCHEME);
      if (resultado.type === 'success' && resultado.url) {
        await procesarUrlOAuth(resultado.url);
        return;
      }
      if (resultado.type === 'cancel' || resultado.type === 'dismiss') {
        return; // La persona cerró la ventana de Google.
      }
    } catch {
      // Sin pestaña segura disponible: se intenta con el navegador del sistema.
    }
    Linking.openURL(url).catch(() => setError('No fue posible abrir el navegador de inicio de sesión'));
  }

  return (
    <View style={styles.fondo}>
      <View style={styles.cabecera}>
        <Text style={styles.marca}>Administración Personas</Text>
        <Text style={styles.eslogan}>Gestión de personal, clara y centralizada</Text>
      </View>

      <View style={styles.tarjeta}>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          {modo === 'login' ? (
            <>
              <Text style={styles.tituloForm}>Iniciar sesión</Text>

              <Text style={styles.etiqueta}>Correo</Text>
              <TextInput
                style={styles.input}
                value={correo}
                onChangeText={setCorreo}
                placeholder="correo@ejemplo.com"
                placeholderTextColor={colores.textoSuave}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={styles.etiqueta}>Contraseña</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colores.textoSuave}
                secureTextEntry
              />

              {error || errorOAuth ? <Text style={styles.error}>{error || errorOAuth}</Text> : null}
              {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}

              <Pressable style={({ pressed }) => [styles.boton, pressed && styles.botonPresionado]} onPress={entrar} disabled={cargando}>
                {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Entrar</Text>}
              </Pressable>

              <View style={styles.divisor} />

              <Pressable style={styles.botonOAuth} onPress={ingresoGoogle}>
                <Text style={styles.textoOAuth}>Continuar con Google</Text>
              </Pressable>

              <Text style={styles.nota}>¿Sin cuenta?</Text>
              <Pressable onPress={() => cambiarModo('registro')} hitSlop={8}>
                <Text style={styles.enlace}>Crear una cuenta</Text>
              </Pressable>
            </>
          ) : null}

          {modo === 'registro' ? (
            <>
              <Text style={styles.tituloForm}>Crear cuenta</Text>

              <Text style={styles.etiqueta}>Nombre</Text>
              <TextInput
                style={styles.input}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Tu nombre"
                placeholderTextColor={colores.textoSuave}
                autoCapitalize="words"
              />

              <Text style={styles.etiqueta}>Apellido</Text>
              <TextInput
                style={styles.input}
                value={apellido}
                onChangeText={setApellido}
                placeholder="Tu apellido"
                placeholderTextColor={colores.textoSuave}
                autoCapitalize="words"
              />

              <Text style={styles.etiqueta}>Correo</Text>
              <TextInput
                style={styles.input}
                value={correo}
                onChangeText={setCorreo}
                placeholder="correo@ejemplo.com"
                placeholderTextColor={colores.textoSuave}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={styles.etiqueta}>Contraseña</Text>
              <View style={styles.campoPassword}>
                <TextInput
                  style={[styles.input, styles.inputPassword]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Mínimo 8, con mayúscula y número"
                  placeholderTextColor={colores.textoSuave}
                  secureTextEntry={!verPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  style={styles.botonOjo}
                  onPress={() => setVerPassword(visible => !visible)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <Feather name={verPassword ? 'eye-off' : 'eye'} size={20} color={colores.textoSuave} />
                </Pressable>
              </View>

              <Text style={styles.etiqueta}>Verificar contraseña</Text>
              <View style={styles.campoPassword}>
                <TextInput
                  style={[styles.input, styles.inputPassword]}
                  value={confirmar}
                  onChangeText={setConfirmar}
                  placeholder="Repite la contraseña"
                  placeholderTextColor={colores.textoSuave}
                  secureTextEntry={!verConfirmar}
                  autoCapitalize="none"
                />
                <Pressable
                  style={styles.botonOjo}
                  onPress={() => setVerConfirmar(visible => !visible)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={verConfirmar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <Feather name={verConfirmar ? 'eye-off' : 'eye'} size={20} color={colores.textoSuave} />
                </Pressable>
              </View>

              {/* Aviso en vivo: la confirmación debe ser igual a la contraseña inicial. */}
              {confirmar ? (
                <Text style={password === confirmar ? styles.coincideOk : styles.coincideError}>
                  {password === confirmar
                    ? '✓ Las contraseñas coinciden'
                    : 'Las contraseñas aún no coinciden'}
                </Text>
              ) : null}

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable style={({ pressed }) => [styles.boton, pressed && styles.botonPresionado]} onPress={registrarse} disabled={cargando}>
                {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Registrarme</Text>}
              </Pressable>

              <Pressable onPress={() => cambiarModo('login')} hitSlop={8} style={styles.volver}>
                <Text style={styles.enlace}>Volver a iniciar sesión</Text>
              </Pressable>
            </>
          ) : null}

          {modo === 'verificar' ? (
            <>
              <Text style={styles.tituloForm}>Verifica tu correo</Text>
              <Text style={styles.textoAyuda}>
                Enviamos un código de 6 dígitos a {correo.trim() || 'tu correo'}. Escríbelo para activar tu cuenta.
                {' '}Si no llega, revisa Spam o Promociones y pulsa Reenviar código.
              </Text>

              <Text style={styles.etiqueta}>Código de verificación</Text>
              <TextInput
                style={[styles.input, styles.inputCodigo]}
                value={codigo}
                onChangeText={setCodigo}
                placeholder="000000"
                placeholderTextColor={colores.textoSuave}
                keyboardType="number-pad"
                maxLength={6}
              />

              {error ? <Text style={styles.error}>{error}</Text> : null}
              {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}

              <Pressable style={({ pressed }) => [styles.boton, pressed && styles.botonPresionado]} onPress={verificarCodigo} disabled={cargando}>
                {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Verificar y entrar</Text>}
              </Pressable>

              <Pressable onPress={reenviarCodigo} disabled={cargando} hitSlop={8} style={styles.volver}>
                <Text style={styles.enlace}>Reenviar código</Text>
              </Pressable>

              <Pressable onPress={() => cambiarModo('login')} hitSlop={8} style={styles.volver}>
                <Text style={styles.enlaceSuave}>Volver a iniciar sesión</Text>
              </Pressable>
            </>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: colores.primario
  },
  cabecera: {
    paddingHorizontal: 28,
    paddingTop: 70,
    paddingBottom: 34
  },
  marca: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3
  },
  eslogan: {
    marginTop: 6,
    fontSize: 14,
    color: '#B9C6D8'
  },
  tarjeta: {
    flex: 1,
    backgroundColor: colores.fondo,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingTop: 30
  },
  contenido: {
    paddingBottom: 28
  },
  tituloForm: {
    ...tipografia.titulo,
    fontSize: 20,
    marginBottom: 18
  },
  textoAyuda: {
    fontSize: 14,
    color: colores.textoSuave,
    lineHeight: 20,
    marginBottom: 18
  },
  etiqueta: {
    ...tipografia.etiqueta,
    marginBottom: 6
  },
  input: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.input,
    height: 50,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colores.texto,
    marginBottom: 14
  },
  campoPassword: {
    position: 'relative',
    marginBottom: 14
  },
  inputPassword: {
    marginBottom: 0,
    paddingRight: 48
  },
  botonOjo: {
    position: 'absolute',
    right: 8,
    top: 0,
    width: 40,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center'
  },
  coincideOk: {
    color: colores.exito,
    fontSize: 12,
    marginTop: -4,
    marginBottom: 10
  },
  coincideError: {
    color: colores.peligro,
    fontSize: 12,
    marginTop: -4,
    marginBottom: 10
  },
  inputCodigo: {
    fontSize: 22,
    letterSpacing: 6,
    textAlign: 'center',
    fontWeight: '700'
  },
  error: {
    color: colores.peligro,
    fontSize: 13,
    marginBottom: 10
  },
  aviso: {
    color: colores.exito,
    fontSize: 13,
    marginBottom: 10,
    lineHeight: 18
  },
  boton: {
    backgroundColor: colores.primario,
    borderRadius: radios.boton,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6
  },
  botonPresionado: {
    opacity: 0.85
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15
  },
  divisor: {
    height: 1,
    backgroundColor: colores.borde,
    marginVertical: 20
  },
  botonOAuth: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radios.boton,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  textoOAuth: {
    color: colores.texto,
    fontWeight: '600',
    fontSize: 14
  },
  nota: {
    marginTop: 14,
    fontSize: 12,
    color: colores.textoSuave,
    textAlign: 'center'
  },
  enlace: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '700',
    color: colores.primario,
    textAlign: 'center'
  },
  enlaceSuave: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: colores.textoSuave,
    textAlign: 'center'
  },
  volver: {
    marginTop: 14
  }
});
