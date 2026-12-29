import type { AddressForReadDto, AddressForWriteDto, CartLine, PointsEntryDto, ProductSlug } from '@app-types';

const client = async () => (await import('@api/config/SupabaseClient')).supabase;

const rows = <T>({ data, error }: { data: unknown; error: unknown }): T => {
  if (error) throw error;
  return data as T;
};

/** What a signed-in buyer keeps with the shop. Row level security answers only with their own. */
export const accountApi = {
  /** The cart as it was left on any of their devices; null when there has never been one. */
  async getCart(): Promise<CartLine[] | null> {
    return rows<{ lines: CartLine[] } | null>(await (await client()).from('carts').select('lines').maybeSingle())?.lines ?? null;
  },
  async saveCart(userId: string, lines: CartLine[]): Promise<void> {
    rows(await (await client()).from('carts').upsert({ user_id: userId, lines, updated_at: new Date().toISOString() }));
  },

  async getSaved(): Promise<ProductSlug[]> {
    return rows<{ slug: ProductSlug }[]>(await (await client()).from('saved').select('slug').order('created_at', { ascending: false })).map(
      (row) => row.slug,
    );
  },
  async changeSaved(added: ProductSlug[], removed: ProductSlug[]): Promise<void> {
    const saved = () => client().then((supabase) => supabase.from('saved'));
    if (added.length)
      rows(
        await (
          await saved()
        ).upsert(
          added.map((slug) => ({ slug })),
          { ignoreDuplicates: true },
        ),
      );
    if (removed.length) rows(await (await saved()).delete().in('slug', removed));
  },

  async getAddresses(): Promise<AddressForReadDto[]> {
    return rows(await (await client()).from('addresses').select('id, label, name, phone, address, zip, city, country').order('created_at'));
  },
  async saveAddress({ id, ...address }: AddressForWriteDto & { id: string | null }): Promise<void> {
    const addresses = (await client()).from('addresses');
    rows(id ? await addresses.update(address).eq('id', id) : await addresses.insert(address));
  },
  async removeAddress(id: string): Promise<void> {
    rows(await (await client()).from('addresses').delete().eq('id', id));
  },

  async getPoints(): Promise<PointsEntryDto[]> {
    return rows(await (await client()).from('points').select('id, amount, why, at:created_at').order('created_at', { ascending: false }));
  },
};
