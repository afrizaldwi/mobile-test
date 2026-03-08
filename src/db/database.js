import SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase(
  { name: 'kost.db', location: 'default' },
  () => console.log('DB opened'),
  error => console.log('DB error:', error),
);

export const initDB = () => {
  db.transaction(tx => {
    tx.executeSql(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      nama TEXT NOT NULL
    )`);

    tx.executeSql(`CREATE TABLE IF NOT EXISTS kamar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nomor_kamar TEXT NOT NULL,
      fasilitas TEXT NOT NULL,
      harga INTEGER NOT NULL,
      status TEXT NOT NULL
    )`);

    tx.executeSql(`CREATE TABLE IF NOT EXISTS tagihan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      kode_invoice TEXT NOT NULL,
      total INTEGER NOT NULL,
      jatuh_tempo TEXT NOT NULL,
      status TEXT NOT NULL
    )`);

    tx.executeSql(`CREATE TABLE IF NOT EXISTS keluhan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      judul TEXT NOT NULL,
      status TEXT NOT NULL,
      tanggal TEXT NOT NULL
    )`);

    tx.executeSql(`CREATE TABLE IF NOT EXISTS pengeluaran (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      judul TEXT NOT NULL,
      jumlah INTEGER NOT NULL,
      tanggal TEXT NOT NULL
    )`);

    tx.executeSql('SELECT COUNT(*) as count FROM users', [], (_, result) => {
      if (result.rows.item(0).count === 0) {
        seedData(tx);
      }
    });
  });
};

const seedData = tx => {
  tx.executeSql(`INSERT INTO users (email, password, role, nama) VALUES
    ('admin@kost.com', '123', 'admin', 'Admin Kost'),
    ('budi@kost.com', '123', 'penyewa', 'Budi Santoso'),
    ('sari@kost.com', '123', 'penyewa', 'Sari Dewi'),
    ('doni@kost.com', '123', 'penyewa', 'Doni Pratama')`);

  tx.executeSql(`INSERT INTO kamar (nomor_kamar, fasilitas, harga, status) VALUES
    ('A01', 'AC, WiFi, Kasur', 1200000, 'terisi'),
    ('A02', 'AC, WiFi, Kasur', 1200000, 'terisi'),
    ('B01', 'AC, WiFi, Kasur, TV', 1500000, 'terisi'),
    ('B02', 'Kipas, Kasur', 800000, 'tersedia'),
    ('C01', 'Kipas, Kasur', 800000, 'tersedia'),
    ('C02', 'AC, Kasur', 1000000, 'perbaikan')`);

  tx.executeSql(`INSERT INTO tagihan (id_user, kode_invoice, total, jatuh_tempo, status) VALUES
    (2, 'INV-2026-0301', 1200000, '2026-03-10', 'belum_bayar'),
    (3, 'INV-2026-0302', 1200000, '2026-03-10', 'belum_bayar'),
    (4, 'INV-2026-0303', 1500000, '2026-03-15', 'telat'),
    (2, 'INV-2026-0201', 1200000, '2026-02-10', 'lunas'),
    (3, 'INV-2026-0202', 1200000, '2026-02-10', 'lunas')`);

  tx.executeSql(`INSERT INTO keluhan (id_user, judul, status, tanggal) VALUES
    (2, 'AC tidak dingin', 'pending', '2026-02-25'),
    (3, 'Lampu mati', 'pending', '2026-02-26'),
    (4, 'Kran bocor', 'selesai', '2026-02-20'),
    (2, 'WiFi lambat', 'proses', '2026-02-28')`);

  tx.executeSql(`INSERT INTO pengeluaran (judul, jumlah, tanggal) VALUES
    ('Listrik', 500000, '2026-03-01'),
    ('Air', 200000, '2026-03-01'),
    ('Perbaikan AC', 350000, '2026-03-05'),
    ('Kebersihan', 280000, '2026-03-06')`);
};

export const loginUser = (email, password) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM users WHERE email = ? AND password = ? LIMIT 1',
        [email, password],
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

// Session
export const saveSession = (id, email, role, nama) => {
  db.transaction(tx => {
    tx.executeSql('DROP TABLE IF EXISTS session');
    tx.executeSql(`CREATE TABLE IF NOT EXISTS session (
      id INTEGER, email TEXT, role TEXT, nama TEXT
    )`);
    tx.executeSql(
      'INSERT INTO session (id, email, role, nama) VALUES (?, ?, ?, ?)',
      [id, email, role, nama],
    );
  });
};

export const getSession = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'CREATE TABLE IF NOT EXISTS session (id INTEGER, email TEXT, role TEXT, nama TEXT)',
        [],
        () => {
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
        },
      );
    });
  });
};

export const clearSession = () => {
  db.transaction(tx => {
    tx.executeSql('DELETE FROM session');
  });
};

// Admin Dashboard
export const getAdminStats = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      const stats = {};

      tx.executeSql('SELECT COUNT(*) as total FROM kamar', [], (_, r) => {
        stats.totalKamar = r.rows.item(0).total;
      });
      tx.executeSql(
        "SELECT COUNT(*) as total FROM kamar WHERE status = 'terisi'",
        [],
        (_, r) => {
          stats.terisi = r.rows.item(0).total;
        },
      );
      tx.executeSql(
        "SELECT COUNT(*) as total FROM kamar WHERE status = 'tersedia'",
        [],
        (_, r) => {
          stats.tersedia = r.rows.item(0).total;
        },
      );
      tx.executeSql(
        "SELECT COUNT(*) as total FROM keluhan WHERE status = 'pending'",
        [],
        (_, r) => {
          stats.keluhanPending = r.rows.item(0).total;
        },
      );
      tx.executeSql(
        "SELECT SUM(jumlah) as total FROM pengeluaran WHERE tanggal LIKE '2026-03%'",
        [],
        (_, r) => {
          stats.pengeluaran = r.rows.item(0).total ?? 0;
        },
      );
      tx.executeSql(
        'SELECT COUNT(*) as total FROM users WHERE role = ?',
        ['penyewa'],
        (_, r) => {
          stats.tamu = r.rows.item(0).total;
          resolve(stats);
        },
        error => reject(error),
      );
    });
  });
};

// Penyewa Dashboard
export const getPenyewaStats = id_user => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      const data = {};

      tx.executeSql('SELECT * FROM kamar LIMIT 1', [], (_, r) => {
        data.kamar = r.rows.length > 0 ? r.rows.item(0) : null;
      });

      tx.executeSql(
        "SELECT * FROM tagihan WHERE id_user = ? AND status IN ('belum_bayar', 'telat') ORDER BY jatuh_tempo ASC LIMIT 1",
        [id_user],
        (_, r) => {
          data.tagihan = r.rows.length > 0 ? r.rows.item(0) : null;
        },
      );

      tx.executeSql(
        "SELECT COUNT(*) as total FROM keluhan WHERE id_user = ? AND status = 'pending'",
        [id_user],
        (_, r) => {
          data.keluhanPending = r.rows.item(0).total;
          resolve(data);
        },
        error => reject(error),
      );
    });
  });
};
