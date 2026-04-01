import SQLite from 'react-native-sqlite-storage';

const API_URL = 'http://192.168.0.9/server/api';

const db = SQLite.openDatabase(
  { name: 'kost.db', location: 'default' },
  () => console.log('DB opened'),
  error => console.log('DB error:', error),
);

export const initDB = () => {
  db.transaction(tx => {
    tx.executeSql(`CREATE TABLE IF NOT EXISTS session (
      id INTEGER, email TEXT, role TEXT, nama TEXT, token TEXT
    )`);

    tx.executeSql(`CREATE TABLE IF NOT EXISTS dashboard_cache (
      key TEXT PRIMARY KEY, data TEXT
    )`);
  });
};

export const loginUser = async (email, pass) => {
  try {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('pass', pass);

    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (result.status === 'success') {
      return {
        id: result.data.id_auth,
        email: result.data.email,
        role: result.data.role,
        nama: result.data.email.split('@')[0],
        token: result.data.token,
      };
    }
    return null;
  } catch (error) {
    console.error('Login API Error:', error);
    throw error;
  }
};

export const saveSession = (id, email, role, nama, token) => {
  db.transaction(tx => {
    tx.executeSql('DELETE FROM session');

    tx.executeSql(
      'INSERT INTO session (id, email, role, nama, token) VALUES (?, ?, ?, ?, ?)',
      [id, email, role, nama, token],
    );
  });
};

export const getSession = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM session LIMIT 1',
        [],
        (_, result) => {
          if (result.rows.length > 0) {
            resolve(result.rows.item(0));
          } else {
            resolve(null);
          }
        },
        error => reject(error),
      );
    });
  });
};

export const clearSession = () => {
  db.transaction(tx => {
    tx.executeSql('DELETE FROM session');
  });
};

export const getAdminStats = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const session = await getSession();
      console.log(session);

      const response = await fetch(`${API_URL}/dashboard/admin`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      });

      const result = await response.json();

      if (result.status === 'success') {
        const d = result.data;

        let totalKamar = 0,
          terisi = 0,
          tersedia = 0;
        d.kamar.forEach(row => {
          totalKamar += parseInt(row.total);
          if (row.status_kamar === 'terisi') terisi += parseInt(row.total);
          if (row.status_kamar === 'tersedia') tersedia += parseInt(row.total);
        });

        const stats = {
          pengeluaran: d.pengeluaran[0]?.sum ?? 0,
          tamu: d.tamu[0]?.count ?? 0,
          totalKamar,
          terisi,
          tersedia,
          keluhanPending: d.keluhan[0]?.count ?? 0,
        };

        db.transaction(tx => {
          tx.executeSql(
            `INSERT OR REPLACE INTO dashboard_cache (key, data) VALUES (?, ?)`,
            ['admin', JSON.stringify(stats)],
          );
        });

        resolve(stats);
      } else {
        reject(new Error('Server returned an error'));
      }
    } catch (error) {
      console.log('Network failed, loading from SQLite cache...');

      db.transaction(tx => {
        tx.executeSql(
          `SELECT data FROM dashboard_cache WHERE key = 'admin'`,
          [],
          (_, results) => {
            if (results.rows.length > 0) {
              resolve(JSON.parse(results.rows.item(0).data));
            } else {
              reject(new Error('No offline data available'));
            }
          },
          (_, err) => reject(err),
        );
      });
    }
  });
};

export const getPenyewaStats = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const session = await getSession();
      console.log(session);

      const response = await fetch(`${API_URL}/dashboard/penyewa`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      });

      const result = await response.json();

      if (result.status === 'success') {
        const data = result.data;

        let keluhanPending = 0;
        if (data.keluhan && Array.isArray(data.keluhan)) {
          const pendingRow = data.keluhan.find(
            k => k.status_keluhan === 'pending',
          );
          if (pendingRow) keluhanPending = parseInt(pendingRow.total);
        }

        const stats = {
          kamar: data.kamar
            ? {
                nomor_kamar: data.kamar.nomor_kamar,
                fasilitas: data.kamar.fasilitas,
                harga: data.kamar.harga_bulanan,
                status: data.kamar.status_sewa,
              }
            : null,
          tagihan: data.tagihan
            ? {
                kode_invoice: data.tagihan.kode_invoice,
                total: data.tagihan.total_tagihan,
                jatuh_tempo: data.tagihan.tanggal_jatuh_tempo,
                status: data.tagihan.status_tagihan,
              }
            : null,
          keluhanPending: keluhanPending,
        };

        db.transaction(tx => {
          tx.executeSql(
            `INSERT OR REPLACE INTO dashboard_cache (key, data) VALUES (?, ?)`,
            ['penyewa', JSON.stringify(stats)],
          );
        });

        resolve(stats);
      } else {
        reject(new Error('Server returned an error'));
      }
    } catch (error) {
      console.log('Network failed, loading from SQLite cache...');

      db.transaction(tx => {
        tx.executeSql(
          `SELECT data FROM dashboard_cache WHERE key = 'penyewa'`,
          [],
          (_, results) => {
            if (results.rows.length > 0) {
              resolve(JSON.parse(results.rows.item(0).data));
            } else {
              reject(new Error('No offline data available'));
            }
          },
          (_, err) => reject(err),
        );
      });
    }
  });
};
