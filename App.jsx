import { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet, BackHandler } from 'react-native';
import { initDB, getSession } from './src/db/database';
import LoginScreen from './src/screens/LoginScreen';
import AdminDashboard from './src/screens/AdminDashboard';
import PenyewaDashboard from './src/screens/PenyewaDashboard';

const App = () => {
  const [stack, setStack] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setupApp();
  }, []);

  useEffect(() => {
    const backAction = () => {
      if (stack.length > 1) {
        setStack(prevStack => prevStack.slice(0, -1));
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  }, [stack]);

  const setupApp = async () => {
    initDB();
    const session = await getSession();

    if (session) {
      setStack([session.role === 'admin' ? 'admin' : 'penyewa']);
    } else {
      setStack(['login']);
    }
    setIsReady(true);
  };

  const navigate = screenName => {
    setStack(prev => [...prev, screenName]);
  };

  const replace = screenName => {
    setStack([screenName]);
  };

  const goBack = () => {
    if (stack.length > 1) {
      setStack(prev => prev.slice(0, -1));
    }
  };

  const navigation = { navigate, replace, goBack };

  if (!isReady || stack.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#535c91" />
      </View>
    );
  }

  const currentScreen = stack[stack.length - 1];

  if (currentScreen === 'admin') {
    return <AdminDashboard navigation={navigation} />;
  }

  if (currentScreen === 'penyewa') {
    return <PenyewaDashboard navigation={navigation} />;
  }

  return <LoginScreen navigation={navigation} />;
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
