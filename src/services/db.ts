let db: any = null;

async function getDB() {
  if (db) return db;
  const mod = await import('pouchdb-browser');
  const PouchDB = (mod as any).default || (mod as any);
  db = new PouchDB('triage-zero-db');
  return db;
}

export interface PatientRecord {
  _id?: string; // PouchDB requires _id
  _rev?: string; // PouchDB revision hash
  id?: string; // Application ID
  name: string;
  age: number | string;
  location: string;
  status: string;
  lastVisit: string;
  image?: string;
  history: any[];
  synced?: boolean; // For future mesh sync status
}

// Save or Update a patient
export const savePatient = async (patient: PatientRecord) => {
  try {
    const db = await getDB();
    // If no _id is provided, generate one or use the app id
    if (!patient._id && patient.id) {
      patient._id = patient.id;
    }
    
    // Check if document exists to get revision for update
    try {
      if (patient._id) {
        const existing = await db.get(patient._id);
        patient._rev = existing._rev;
      }
    } catch (e) {
      // Document doesn't exist, new creation
    }

    const response = await db.put(patient);
    return response;
  } catch (err) {
    console.error('Database Error (Save):', err);
    throw err;
  }
};

// Get all patients
export const getPatients = async (): Promise<PatientRecord[]> => {
  try {
    const db = await getDB();
    const result = await db.allDocs({ include_docs: true });
    return result.rows.map(row => row.doc as PatientRecord);
  } catch (err) {
    console.error('Database Error (Get All):', err);
    return [];
  }
};

// Sync handler (placeholder for future implementation)
export const syncWithCloud = () => {
  // PouchDB can sync with CouchDB/Cloudant/MongoDB Realm compatible endpoints
  // const remoteDB = new PouchDB('http://remote-url/db');
  // db.sync(remoteDB, {
  //   live: true,
  //   retry: true
  // });
};
