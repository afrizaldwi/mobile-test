import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { getAdminStats, clearSession, getSession } from '../db/database';
import { SafeAreaView } from 'react-native-safe-area-context';

const AdminDashboard = ({ navigation }) => {
  const [data, setData] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const s = await getSession();
      setSession(s);
      const stats = await getAdminStats();
      setData(stats);
      console.log(stats);
    } catch (err) {
      Alert.alert('Error', 'Gagal mengambil data!');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigation.replace('login');
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#535c91" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Halo {session?.nama ?? '-'}</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Ringkasan Operasional</Text>

        <View style={styles.row}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Pengeluaran Bulan Ini</Text>
            <Text style={[styles.cardValue, { color: '#ffcfcf' }]}>
              Rp {parseInt(data?.pengeluaran ?? 0).toLocaleString('id-ID')}
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Total Penyewa</Text>
            <Text style={[styles.cardValue, { color: '#f87171' }]}>
              {data?.tamu ?? 0}
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Total Kamar</Text>
            <Text style={styles.cardValue}>{data?.totalKamar ?? 0}</Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Kamar Terisi</Text>
            <Text style={[styles.cardValue, { color: '#4ade80' }]}>
              {data?.terisi ?? 0}
            </Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Kamar Kosong</Text>
            <Text style={[styles.cardValue, { color: '#fbbf24' }]}>
              {data?.tersedia ?? 0}
            </Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.cardLabel}>Keluhan Baru</Text>
            <Text style={[styles.cardValue, { color: '#f87171' }]}>
              {data?.keluhanPending ?? 0}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070f2b',
    padding: 16,
  },
  centered: {
    flex: 1,
    backgroundColor: '#070f2b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#1b1a55',
  },
  headerTitle: {
    color: '#f1f1f1',
    fontSize: 20,
    fontWeight: 'bold',
  },
  logoutBtn: {
    backgroundColor: '#535c91',
    padding: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#f1f1f1',
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#f1f1f1',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#1b1a55',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridCard: {
    width: '47%',
    backgroundColor: '#1b1a55',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    margin: '1.5%',
  },
  cardLabel: {
    color: '#aaa',
    fontSize: 13,
    textAlign: 'center',
  },
  cardValue: {
    color: '#f1f1f1',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default AdminDashboard;
