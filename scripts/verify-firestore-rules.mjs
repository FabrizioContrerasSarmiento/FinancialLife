import { deleteApp, initializeApp } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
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

function refs(parts) {
  return {
    owner: doc(ownerDb, ...parts),
    other: doc(otherUserDb, ...parts),
    guest: doc(guestDb, ...parts),
  };
}

async function createAndUpdateOwnedDocument(label, parts, data, update) {
  const documentRefs = refs(parts);
  await expectDenied(() => setDoc(documentRefs.other, data), `bob crea ${label} de alice`);
  await expectDenied(() => setDoc(documentRefs.guest, data), `visitante crea ${label} de alice`);
  await expectAllowed(() => setDoc(documentRefs.owner, data), `alice crea su ${label}`);
  await expectAllowed(() => getDoc(documentRefs.owner), `alice lee su ${label}`);
  await expectDenied(() => getDoc(documentRefs.other), `bob lee ${label} de alice`);
  await expectDenied(() => getDoc(documentRefs.guest), `visitante lee ${label} de alice`);
  await expectDenied(() => updateDoc(documentRefs.other, update), `bob actualiza ${label} de alice`);
  await expectAllowed(() => updateDoc(documentRefs.owner, update), `alice actualiza su ${label}`);
  return documentRefs;
}

async function deleteOwnedDocument(label, documentRefs) {
  await expectDenied(() => deleteDoc(documentRefs.other), `bob elimina ${label} de alice`);
  await expectDenied(() => deleteDoc(documentRefs.guest), `visitante elimina ${label} de alice`);
  await expectAllowed(() => deleteDoc(documentRefs.owner), `alice elimina su ${label}`);
}

const ownerCollections = [
  "transactions",
  "goals",
  "budgets",
  "projections",
  "backtests",
  "savedItems",
  "alerts",
];

try {
  for (const name of ownerCollections) {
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

  const transactionRefs = await createAndUpdateOwnedDocument(
    "movimiento",
    ["users", "alice", "transactions", "transaction-1"],
    {
      type: "income",
      amount: 1000,
      category: "Sueldo",
      description: "Prueba",
      date: "2026-11-16",
      currency: "ARS",
      unit: "major",
      createdAt: serverTimestamp(),
    },
    { description: "Prueba actualizada" },
  );

  const goalRefs = await createAndUpdateOwnedDocument(
    "meta",
    ["users", "alice", "goals", "goal-1"],
    {
      name: "Fondo de prueba",
      currency: "ARS",
      unit: "major",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      targetAmount: 10000,
      periodicContribution: 1000,
      deadlineYears: 1,
      targetMonths: 12,
      currentAmount: 0,
      selectedType: "GENERAL",
      status: "ACTIVO",
      assumedInflation: 0,
      assumedReturnRate: 0,
      isInvesting: false,
    },
    { name: "Fondo actualizado", updatedAt: serverTimestamp() },
  );

  await expectAllowed(
    () => getDocs(collection(ownerDb, "users", "alice", "goals", "goal-1", "contributions")),
    "alice lista aportes de su objetivo",
  );
  await expectDenied(
    () => getDocs(collection(otherUserDb, "users", "alice", "goals", "goal-1", "contributions")),
    "bob lista aportes de alice",
  );
  await expectDenied(
    () => getDocs(collection(guestDb, "users", "alice", "goals", "goal-1", "contributions")),
    "visitante lista aportes de alice",
  );
  const contributionRefs = refs(["users", "alice", "goals", "goal-1", "contributions", "contribution-1"]);
  const contribution = {
    amount: 500,
    currency: "ARS",
    unit: "major",
    contributionDate: "2026-11-16",
    note: "Prueba",
    createdAt: serverTimestamp(),
  };
  await expectDenied(() => setDoc(contributionRefs.other, contribution), "bob crea un aporte de alice");
  await expectAllowed(() => setDoc(contributionRefs.owner, contribution), "alice crea un aporte propio");
  await expectAllowed(() => deleteDoc(contributionRefs.owner), "alice elimina un aporte propio");

  const budgetRefs = await createAndUpdateOwnedDocument(
    "presupuesto",
    ["users", "alice", "budgets", "budget-1"],
    {
      name: "Noviembre",
      currency: "ARS",
      unit: "major",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      period: "MONTHLY",
      month: "2026-11",
      totalIncome: 1000,
      totalExpenses: 400,
    },
    { name: "Noviembre actualizado", updatedAt: serverTimestamp() },
  );
  const entryRefs = await createAndUpdateOwnedDocument(
    "partida de presupuesto",
    ["users", "alice", "budgets", "budget-1", "entries", "expense-1"],
    {
      name: "Alquiler",
      amount: 400,
      frequency: "MONTHLY",
      kind: "expenses",
      currency: "ARS",
      unit: "major",
      category: "Vivienda",
      type: "FIXED",
    },
    { amount: 450 },
  );

  const projectionInput = {
    initialCapital: 1000,
    periodicContribution: 100,
    contributionFrequency: "MONTHLY",
    durationYears: 1,
    expectedAnnualRate: 0,
    annualInflationRate: 0,
    currency: "ARS",
    isInvesting: false,
  };
  const projectionRefs = await createAndUpdateOwnedDocument(
    "proyección",
    ["users", "alice", "projections", "projection-1"],
    {
      name: "Proyección de prueba",
      currency: "ARS",
      unit: "major",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      initialCapital: 1000,
      periodicContribution: 100,
      frequency: "MONTHLY",
      years: 1,
      assumedRate: 0,
      assumedInflation: 0,
      input: projectionInput,
    },
    { name: "Proyección actualizada", updatedAt: serverTimestamp() },
  );

  const backtestRefs = await createAndUpdateOwnedDocument(
    "backtest",
    ["users", "alice", "backtests", "backtest-1"],
    {
      name: "Backtest de prueba",
      unit: "major",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      config: {
        strategy: "PERIODIC_CONTRIBUTION",
        initialCapital: 1000,
        periodicContribution: 100,
        frequency: "MONTHLY",
        currency: "USD",
        assetId: "SPY",
        allocations: [],
        periodPreset: "3Y",
        startDate: "",
        endDate: "",
        compareMode: "LUMP_SUM_SAME_TOTAL",
      },
    },
    { name: "Backtest actualizado", updatedAt: serverTimestamp() },
  );

  const savedItemRefs = await createAndUpdateOwnedDocument(
    "resultado guardado",
    ["users", "alice", "savedItems", "saved-1"],
    {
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
    },
    { name: "Prueba actualizada", updatedAt: serverTimestamp() },
  );

  const preferenceRefs = await createAndUpdateOwnedDocument(
    "preferencia de alertas",
    ["users", "alice", "preferences", "alerts"],
    {
      goalReminders: true,
      contributionReminders: true,
      budgetAlerts: true,
      reviewReminders: true,
    },
    { reviewReminders: false },
  );

  const alertRefs = await createAndUpdateOwnedDocument(
    "alerta",
    ["users", "alice", "alerts", "alert-1"],
    {
      category: "OBJETIVOS",
      level: "INFO",
      status: "UNREAD",
      message: "Recordatorio de prueba",
      actionUrl: "/planificador?id=goal-1",
      createdAt: serverTimestamp(),
      readAt: null,
    },
    { status: "READ", readAt: serverTimestamp() },
  );

  await deleteOwnedDocument("alerta", alertRefs);
  await deleteOwnedDocument("preferencia de alertas", preferenceRefs);
  await deleteOwnedDocument("resultado guardado", savedItemRefs);
  await deleteOwnedDocument("backtest", backtestRefs);
  await deleteOwnedDocument("proyección", projectionRefs);
  await deleteOwnedDocument("partida de presupuesto", entryRefs);
  await deleteOwnedDocument("presupuesto", budgetRefs);
  await deleteOwnedDocument("meta", goalRefs);
  await deleteOwnedDocument("movimiento", transactionRefs);

  console.log(`${assertions} verificaciones de aislamiento y CRUD Firestore superadas.`);
} finally {
  await Promise.all(apps.map((app) => deleteApp(app)));
}
