import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { AgencyState } from '../types';
import { buildDemoAgencyState } from './seedData';

export type CollectionName = keyof AgencyState;

export const ALL_COLLECTIONS: CollectionName[] = [
  'clients',
  'connections',
  'agents',
  'projects',
  'tasks',
  'contents',
  'interactions',
  'communications',
  'files',
  'research',
];

export async function loadAgencyFromFirestore(uid: string): Promise<AgencyState> {
  const result = {} as AgencyState;
  await Promise.all(
    ALL_COLLECTIONS.map(async (colName) => {
      try {
        const q = query(
          collection(db, colName),
          where('ownerId', '==', uid),
          limit(100)
        );
        const snap = await getDocs(q);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (result as any)[colName] = snap.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        }));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, colName);
      }
    })
  );
  return result;
}

export async function createAgencyDoc<T extends { id: string; ownerId: string }>(
  colName: CollectionName,
  item: T
): Promise<void> {
  try {
    const { id, ...rest } = item;
    await setDoc(doc(db, colName, id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${colName}/${item.id}`);
  }
}

export async function updateAgencyDoc(
  colName: CollectionName,
  id: string,
  patch: Record<string, unknown>
): Promise<void> {
  try {
    await updateDoc(doc(db, colName, id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${colName}/${id}`);
  }
}

export async function deleteAgencyDoc(
  colName: CollectionName,
  id: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function seedDemoToFirestore(uid: string): Promise<AgencyState> {
  const demo = buildDemoAgencyState(uid);
  const batch = writeBatch(db);
  for (const colName of ALL_COLLECTIONS) {
    const items = demo[colName] as unknown as Array<{ id: string; [key: string]: unknown }>;
    for (const item of items) {
      const { id, ...rest } = item;
      batch.set(doc(db, colName, id), {
        ...rest,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
  return demo;
}

const LOCAL_KEY = 'agenciaos_local_preview_v1';

export function loadLocalPreview(): AgencyState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AgencyState;
      if (parsed && Array.isArray(parsed.clients) && Array.isArray(parsed.contents)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage parse error and return fresh demo state
  }
  return buildDemoAgencyState('preview_user');
}

export function saveLocalPreview(state: AgencyState): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}
