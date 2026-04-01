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
import { getPenyewaStats, getSession, clearSession } from '../db/database';
import { SafeAreaView } from 'react-native-safe-area-context';

const PenyewaDashboard = ({ navigation }) => {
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
      const stats = await getPenyewaStats();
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

  const nominal = data?.tagihan
    ? 'Rp ' + parseInt(data.tagihan.total).toLocaleString('id-ID')
    : 'Tidak ada tagihan';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Halo, {session?.nama ?? '-'}</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informasi Kamar</Text>
          <View style={styles.divider} />
          <Row label="Nomor Kamar" value={data?.kamar?.nomor_kamar ?? '-'} />
          <Row label="Fasilitas" value={data?.kamar?.fasilitas ?? '-'} />
          <Row label="Status Kamar" value={data?.kamar?.status ?? '-'} />
          <Row
            label="Harga Bulanan"
            value={
              'Rp ' + parseInt(data?.kamar?.harga ?? 0).toLocaleString('id-ID')
            }
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tagihan Terdekat</Text>
          <View style={styles.divider} />
          <Row
            label="Kode Invoice"
            value={data?.tagihan?.kode_invoice ?? '-'}
          />
          <Row label="Nominal" value={nominal} />
          <Row label="Jatuh Tempo" value={data?.tagihan?.jatuh_tempo ?? '-'} />
          <Row
            label="Status Tagihan"
            value={
              data?.tagihan?.status
                ? data?.tagihan?.status.split('_').join(' ')
                : '-'
            }
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Keluhan</Text>
          <View style={styles.divider} />
          <Row
            label="Keluhan Pending"
            value={String(data?.keluhanPending ?? '0')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const Row = ({ label, value }) => (
  <View style={rowStyles.container}>
    <Text style={rowStyles.label}>{label}</Text>
    <Text style={rowStyles.value}>{value}</Text>
  </View>
);

const rowStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  label: {
    color: '#aaa',
    fontSize: 14,
  },
  value: {
    color: '#f1f1f1',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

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
  card: {
    backgroundColor: '#1b1a55',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    color: '#f1f1f1',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#535c91',
    marginBottom: 8,
  },
});

export default PenyewaDashboard;
