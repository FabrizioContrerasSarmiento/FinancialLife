import { deleteApp, initializeApp } from "firebase/app";
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  getDocs,
  getFirestore,
  serverTimestamp,
} from "firebase/firestore";

const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
if (!emulatorHost) {
  throw new Error("Ejecutá este script mediante firebase emulators:exec --only firestore.");
}

const separator = emulatorHost.lastIndexOf(":");
const host = emulatorHost.slice(0, separator);
const port = Number(emulatorHost.slice(separator + 1));
const projectId = process.env.GCLOUD_PROJECT ?? "demo-finlife";
const apps = [];
let assertions = 0;

function firestoreFor(name, uid) {
  const app = initializeApp({ projectId }, name);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(
    db,
    host,
    port,
    uid ? { mockUserToken: { sub: uid, user_id: uid } } : undefined,
  );
  return db;
}

async function expectAllowed(operation, label) {
  try {
    await operation();
    assertions += 1;
  } catch (error) {
    throw new Error(`${label}: se esperaba acceso permitido.`, { cause: error });
  }
}

async function expectDenied(operation, label) {
  try {
    await operation();
  } catch (error) {
    if (error?.code === "permission-denied") {
      assertions += 1;
      return;
    }
    throw new Error(`${label}: falló con un error distinto de permission-denied.`, { cause: error });
  }
  throw new Error(`${label}: se esperaba permission-denied.`);
}

const ownerDb = firestoreFor("owner", "alice");
const otherUserDb = firestoreFor("other-user", "bob");
const guestDb = firestoreFor("guest");
const historyCollections = ["goals", "budgets", "projections", "backtests"];

try {
  for (const name of historyCollections) {
    await expectAllowed(
      () => getDocs(collection(ownerDb, "users", "alice", name)),
      `alice lista su colección ${name}`,
    );
    await expectDenied(
      () => getDocs(collection(otherUserDb, "users", "alice", name)),
      `bob intenta listar ${name} de alice`,
    );
    await expectDenied(
      () => getDocs(collection(guestDb, "users", "alice", name)),
      `visitante intenta listar ${name} de alice`,
    );
  }

  await expectAllowed(
    () => getDocs(collection(ownerDb, "users", "alice", "goals", "goal-1", "contributions")),
    "alice lista aportes de su objetivo",
  );
  await expectDenied(
    () => getDocs(collection(otherUserDb, "users", "alice", "goals", "goal-1", "contributions")),
    "bob intenta listar aportes de alice",
  );

  const savedItem = {
    name: "Prueba privada",
    toolId: "compound-interest",
    toolLabel: "Interés compuesto",
    category: "CALCULATOR",
    route: "/calculadoras/interes-compuesto",
    currency: "ARS",
    resultSummary: "Resultado de prueba",
    parametersJson: "{}",
    resultJson: "{}",
    version: 1,
    unit: "major",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await expectAllowed(
    () => addDoc(collection(ownerDb, "users", "alice", "savedItems"), savedItem),
    "alice guarda un resultado propio",
  );
  await expectAllowed(
    () => getDocs(collection(ownerDb, "users", "alice", "savedItems")),
    "alice lista sus resultados guardados",
  );
  await expectDenied(
    () => getDocs(collection(otherUserDb, "users", "alice", "savedItems")),
    "bob intenta listar guardados de alice",
  );
  await expectDenied(
    () => getDocs(collection(guestDb, "users", "alice", "savedItems")),
    "visitante intenta listar guardados de alice",
  );

  console.log(`${assertions} verificaciones de aislamiento Firestore superadas.`);
} finally {
  await Promise.all(apps.map((app) => deleteApp(app)));
}
