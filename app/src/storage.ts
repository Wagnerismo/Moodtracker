// Capa de datos. Hoy usa AsyncStorage (funciona en iOS, Android y web).
// Si más adelante se cambia a SQLite o a la nube, solo cambia este archivo.
import AsyncStorage from '@react-native-async-storage/async-storage';

const P = 'mt.';

export type Perfil = {
  nombre: string;
  nacimiento?: string | null; // AAAA-MM-DD
  sexo?: string | null;
  ciudad?: string | null;
  tema?: 'sistema' | 'oscuro' | 'claro';
  recordatorio?: boolean;
  horaRecordatorio?: string; // "22:00"
};

export type Dia = {
  mood: number | null; // 1-10, lo único obligatorio
  energy: number | null; // 1-10
  sleep: number | null; // calidad 1-5
  hours: number | null;
  noSleep: boolean;
  sleepNd: boolean; // prefiero no decir
  calm: number | null; // 1 = muy tranquilo, 5 = muy tenso
  calmNd: boolean;
  emo: string[]; // máximo 3
  emoNd: boolean;
  tags: string[]; // máximo 5
  tagNd: boolean;
  note: string;
  intimidad: 'Sí' | 'No' | 'Prefiero no decir' | null;
};

export const diaVacio = (): Dia => ({
  mood: null, energy: null, sleep: null, hours: null, noSleep: false, sleepNd: false,
  calm: null, calmNd: false, emo: [], emoNd: false, tags: [], tagNd: false, note: '', intimidad: null,
});

async function getJSON<T>(k: string): Promise<T | null> {
  try {
    const v = await AsyncStorage.getItem(P + k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

async function setJSON(k: string, v: unknown) {
  try {
    await AsyncStorage.setItem(P + k, JSON.stringify(v));
  } catch {
    // sin almacenamiento disponible: la app sigue funcionando en memoria
  }
}

export const loadPerfil = () => getJSON<Perfil>('perfil');
export const savePerfil = (p: Perfil) => setJSON('perfil', p);

export const loadDia = async (key: string) => {
  const d = await getJSON<Partial<Dia>>('dia.' + key);
  return d ? { ...diaVacio(), ...d } : null;
};
export const saveDia = (key: string, d: Dia) => setJSON('dia.' + key, d);

/** Pregunta en la que quedó el registro de un día (1-7), para retomarlo. */
export const loadPaso = async (key: string) => (await getJSON<number>('paso.' + key)) ?? 0;
export const savePaso = (key: string, p: number) =>
  p >= 1 && p <= 7 ? setJSON('paso.' + key, p) : AsyncStorage.removeItem(P + 'paso.' + key).catch(() => {});

/** Todos los días guardados, por clave AAAA-MM-DD. */
export async function loadTodos(): Promise<Record<string, Dia>> {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(P + 'dia.'));
    const pairs = await AsyncStorage.multiGet(keys);
    const out: Record<string, Dia> = {};
    for (const [k, v] of pairs) {
      if (!v) continue;
      const d = { ...diaVacio(), ...JSON.parse(v) } as Dia;
      if (typeof d.mood === 'number') out[k.slice((P + 'dia.').length)] = d;
    }
    return out;
  } catch {
    return {};
  }
}

/** Borra perfil y registros (Cerrar sesión). */
export async function borrarTodo() {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(P));
    await AsyncStorage.multiRemove(keys);
  } catch {}
}
