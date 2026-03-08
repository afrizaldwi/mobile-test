import { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { initDB, getSession } from './src/db/database';
import LoginScreen from './src/screens/LoginScreen';
import AdminDashboard from './src/screens/AdminDashboard';
import PenyewaDashboard from './src/screens/PenyewaDashboard';

const App = () => {
  const [screen, setScreen] = useState(null);

  useEffect(() => {
    setupApp();
  }, []);

  const setupApp = async () => {
    initDB();
    const session = await getSession();
    if (session) {
      setScreen(session.role);
    } else {
      setScreen('login');
    }
  };

  const handleLogin = role => {
    setScreen(role);
  };

  const handleLogout = () => {
    setScreen('login');
  };

  if (screen === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#535c91" />
      </View>
    );
  }

  if (screen === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (screen === 'penyewa') {
    return <PenyewaDashboard onLogout={handleLogout} />;
  }

  return <LoginScreen onLogin={handleLogin} />;
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: '#070f2b',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
