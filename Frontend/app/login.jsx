// Pantalla de inicio de sesión: correo/contraseña + Google.
// Diseño sobrio empresarial: tarjeta centrada sobre fondo corporativo.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/provides/AuthContext';
import { mensajeDeError } from '../src/provides/apiClient';
import { API_AUTH } from '../src/config';
import { colores, radios, tipografia } from '../src/theme/tokens';

export default function Login() {
  const { iniciarSesion, isSession, errorOAuth, limpiarErrorOAuth } = useAuth();
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Si ya hay una sesión guardada (o el login acaba de completarse), salimos del
  // login y entramos a las pestañas. Sin esto la app se quedaba en esta pantalla.
  useEffect(() => {
    if (isSession) {
      router.replace('/(tabs)');
    }
  }, [isSession, router]);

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

  // Ingreso OAuth con Google: en web se navega en la misma pestaña y el callback
  // vuelve al frontend con ?codigo=..., que AuthContext canjea por el JWT.
  // En móvil se abre el navegador y se regresa por el enlace profundo de la app.
  function ingresoGoogle() {
    limpiarErrorOAuth();
    const url = `${API_AUTH}/api/auth/google`;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.assign(url);
      return;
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

        <Pressable style={({ pressed }) => [styles.boton, pressed && styles.botonPresionado]} onPress={entrar} disabled={cargando}>
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Entrar</Text>}
        </Pressable>

        <View style={styles.divisor} />

        <Pressable style={styles.botonOAuth} onPress={ingresoGoogle}>
          <Text style={styles.textoOAuth}>Continuar con Google</Text>
        </Pressable>

        <Text style={styles.nota}>
          ¿Sin cuenta? Regístrate y verifica tu correo desde la web, o ingresa con Google.
        </Text>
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
  tituloForm: {
    ...tipografia.titulo,
    fontSize: 20,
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
  error: {
    color: colores.peligro,
    fontSize: 13,
    marginBottom: 10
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
    textAlign: 'center',
    lineHeight: 18
  }
});
