import { supabase } from '@/lib/supabase';

/**
 * Generate the next sequential request number for a table.
 * Format: EXT-0001 / LOC-0001 (zero-padded to 4 digits).
 * Scans existing rows for the highest trailing number.
 */
export async function generateRequestNumber(
  table: 'external_requests' | 'local_requests',
  prefix: string,
): Promise<string> {
  const { data, error } = await supabase
    .from(table)
    .select('request_number')
    .order('request_number', { ascending: false })
    .limit(1);

  if (error) throw error;

  let next = 1;
  if (data && data.length > 0) {
    const last = data[0].request_number as string;
    const match = last.match(/(\d+)$/);
    if (match) next = parseInt(match[1], 10) + 1;
  }
  return `${prefix}-${String(next).padStart(4, '0')}`;
}

/** Generate the next SP number like SP-0013 */
export async function generateSpNumber(): Promise<string> {
  const { data, error } = await supabase
    .from('spare_parts')
    .select('sp_number')
    .order('sp_number', { ascending: false })
    .limit(1);

  if (error) throw error;

  let next = 1;
  if (data && data.length > 0) {
    const last = data[0].sp_number as string;
    const match = last.match(/(\d+)$/);
    if (match) next = parseInt(match[1], 10) + 1;
  }
  return `SP-${String(next).padStart(4, '0')}`;
}
