import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { loginUser, saveSession } from '../db/database';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !pass) {
      Alert.alert('Error', 'Email dan password harus diisi!');
      return;
    }

    try {
      setLoading(true);
      const user = await loginUser(email, pass);

      if (user) {
        saveSession(user.id, user.email, user.role, user.nama, user.token);
        navigation.replace(user.role === 'admin' ? 'admin' : 'penyewa');
      } else {
        Alert.alert('Error', 'Email atau password salah!');
      }
    } catch (err) {
      Alert.alert('Error', 'Terjadi kesalahan!');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Login Kost</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#aaa"
          value={pass}
          onChangeText={setPass}
          secureTextEntry
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Masuk</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070f2b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '85%',
    backgroundColor: '#1b1a55',
    borderRadius: 16,
    padding: 24,
    gap: 16,
  },
  title: {
    color: '#f1f1f1',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#535c91',
    color: '#f1f1f1',
    borderRadius: 8,
    padding: 12,
  },
  btn: {
    backgroundColor: '#535c91',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: {
    color: '#f1f1f1',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default LoginScreen;
