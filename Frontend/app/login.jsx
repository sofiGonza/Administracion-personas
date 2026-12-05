// Pantalla de inicio de sesión: correo/contraseña + Google + Facebook.
// Diseño sobrio empresarial: tarjeta centrada sobre fondo corporativo.
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import { useAuth } from '../src/provides/AuthContext';
import { mensajeDeError } from '../src/provides/apiClient';
import { API_AUTH } from '../src/config';
import { colores, radios, tipografia } from '../src/theme/tokens';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function entrar() {
    setError('');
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

  // Ingreso OAuth: abre el navegador del proveedor. El callback del backend
  // redirige a miapp://auth?codigo=... (enlace profundo configurado en app.json).
  function ingresoOAuth(proveedor) {
    const url = proveedor === 'google' ? `${API_AUTH}/api/auth/google` : `${API_AUTH}/api/auth/facebook`;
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

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={({ pressed }) => [styles.boton, pressed && styles.botonPresionado]} onPress={entrar} disabled={cargando}>
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Entrar</Text>}
        </Pressable>

        <View style={styles.divisor} />

        <Pressable style={styles.botonOAuth} onPress={() => ingresoOAuth('google')}>
          <Text style={styles.textoOAuth}>Continuar con Google</Text>
        </Pressable>
        <Pressable style={styles.botonOAuth} onPress={() => ingresoOAuth('facebook')}>
          <Text style={styles.textoOAuth}>Continuar con Facebook</Text>
        </Pressable>

        <Text style={styles.nota}>
          ¿Sin cuenta? Regístrate y verifica tu correo desde la web, o ingresa con Google/Facebook.
        </Text>
      </View>
    </View>
  );
}

import { Linking } from 'react-native';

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
