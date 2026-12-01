import { createClient } from '@supabase/supabase-js';
import { type SportId } from '../data/igniteData';

export interface RegistrationRecord {
  id: string;
  athleteName: string;
  email: string;
  phone: string;
  college: string;
  branch: string;
  sports: SportId[];
  createdAt: string;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

interface DbRow {
  id: string;
  athlete_name: string;
  email: string;
  phone: string;
  college: string;
  branch?: string | null;
  sports: SportId[];
  created_at: string;
}

function mapRow(row: DbRow): RegistrationRecord {
  return {
    id: row.id,
    athleteName: row.athlete_name,
    email: row.email,
    phone: row.phone,
    college: row.college,
    branch: row.branch ?? '',
    sports: row.sports,
    createdAt: row.created_at,
  };
}

export async function getRegistrations(): Promise<RegistrationRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('registrations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) {
    console.error('Failed to fetch registrations:', error);
    return [];
  }
  return (data as DbRow[]).map(mapRow);
}

export async function addRegistration(
  input: Omit<RegistrationRecord, 'id' | 'createdAt'>
): Promise<RegistrationRecord> {
  const id = `IGN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const createdAt = new Date().toISOString();

  if (supabase) {
    const { error } = await supabase.from('registrations').insert({
      id,
      athlete_name: input.athleteName,
      email: input.email,
      phone: input.phone,
      college: input.college,
      branch: input.branch,
      sports: input.sports,
      created_at: createdAt,
    });
    if (error) {
      console.error('Failed to insert registration:', error);
    }
  }

  return { ...input, id, createdAt };
}

export async function deleteRegistration(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('registrations').delete().eq('id', id);
  if (error) {
    console.error('Failed to delete registration:', error);
  }
}

export function subscribeRegistrations(
  onUpdate: (records: RegistrationRecord[]) => void
): () => void {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('ignite-registrations-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'registrations' },
      () => {
        void getRegistrations().then(onUpdate);
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export function exportRegistrationsCsv(records: RegistrationRecord[]): void {
  const headers = ['ID', 'Athlete Name', 'Email', 'Phone', 'College/Club', 'Branch', 'Sports', 'Submitted At'];
  const rows = records.map((r) => [
    r.id,
    r.athleteName,
    r.email,
    r.phone,
    r.college,
    r.branch,
    r.sports.join(' | '),
    new Date(r.createdAt).toLocaleString(),
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ignite-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
