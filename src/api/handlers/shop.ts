import type {
  Coupon,
  ProductSlug,
  QuestionForReadDto,
  ReviewForCreateDto,
  ReviewForReadDto,
  ReviewState,
  Shelf,
  StockAlertDto,
} from '@app-types';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** What anyone may read, asked for directly: browsing the shop never downloads Supabase's library. */
async function read<T>(path: string, body?: unknown): Promise<T> {
  const headers = { apikey: KEY, 'Accept-Profile': 'audiophile', 'Content-Profile': 'audiophile', 'Content-Type': 'application/json' };
  const response = await fetch(`${URL}/rest/v1/${path}`, body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
  if (!response.ok) throw new Error(`The shop answered ${response.status}`);
  return (await response.json()) as T;
}

const client = async () => (await import('@api/config/SupabaseClient')).supabase;

type ReviewRow = {
  id: string;
  slug: ProductSlug;
  user_id: string | null;
  author: string;
  stars: number;
  title: string;
  body: string;
  lang: 'en' | 'ar';
  is_verified: boolean;
  is_sample: boolean;
  state: ReviewState;
  helpful: number;
  created_at: string;
};
type QuestionRow = {
  id: string;
  slug: ProductSlug;
  author: string;
  body: string;
  lang: 'en' | 'ar';
  answer: string | null;
  is_sample: boolean;
  created_at: string;
};

const REVIEW = 'id, slug, user_id, author, stars, title, body, lang, is_verified, is_sample, state, helpful, created_at';
const QUESTION = 'id, slug, author, body, lang, answer, is_sample, created_at';

export const toReview = (row: ReviewRow, userId: string | null): ReviewForReadDto => ({
  id: row.id,
  slug: row.slug,
  author: row.author,
  stars: row.stars,
  title: row.title,
  body: row.body,
  lang: row.lang,
  isVerified: row.is_verified,
  isSample: row.is_sample,
  isMine: !!userId && row.user_id === userId,
  state: row.state,
  helpful: row.helpful,
  createdAt: row.created_at,
});

export const toQuestion = ({ is_sample: isSample, created_at: createdAt, ...row }: QuestionRow): QuestionForReadDto => ({
  ...row,
  isSample,
  createdAt,
});

const rows = <T>({ data, error }: { data: unknown; error: unknown }): T => {
  if (error) throw error;
  return data as T;
};

export const shopApi = {
  getShelf: () => read<Shelf>('rpc/shelf', {}),

  /** Null when there is no such coupon, or it has ended. */
  findCoupon: (code: string) => read<Coupon | null>('rpc/find_coupon', { p_code: code }),

  /** What everyone sees, and the reader's own while it waits. */
  async getReviews(slug: ProductSlug, userId: string | null): Promise<ReviewForReadDto[]> {
    const found = userId
      ? rows<ReviewRow[]>(
          await (await client()).from('reviews').select(REVIEW).eq('slug', slug).order('created_at', { ascending: false }).limit(200),
        )
      : await read<ReviewRow[]>(`reviews?slug=eq.${slug}&select=${REVIEW.replaceAll(' ', '')}&order=created_at.desc&limit=200`);
    return found.map((row) => toReview(row, userId));
  },

  /** Answers with whether it is shown already ('shown') or waits to be read first ('waiting'). */
  async writeReview({ slug, stars, title, body, lang }: ReviewForCreateDto): Promise<ReviewState> {
    const answer = await (await client()).rpc('write_review', { p_slug: slug, p_stars: stars, p_title: title, p_body: body, p_lang: lang });
    return rows<ReviewState>(answer);
  },

  async getMyVotes(): Promise<string[]> {
    return rows<{ review_id: string }[]>(await (await client()).from('review_votes').select('review_id')).map((vote) => vote.review_id);
  },
  async vote(reviewId: string, isHelpful: boolean): Promise<void> {
    const votes = (await client()).from('review_votes');
    rows(isHelpful ? await votes.insert({ review_id: reviewId }) : await votes.delete().eq('review_id', reviewId));
  },

  async getQuestions(slug: ProductSlug, userId: string | null): Promise<QuestionForReadDto[]> {
    const found = userId
      ? rows<QuestionRow[]>(
          await (await client()).from('questions').select(QUESTION).eq('slug', slug).order('created_at', { ascending: false }).limit(100),
        )
      : await read<QuestionRow[]>(`questions?slug=eq.${slug}&select=${QUESTION.replaceAll(' ', '')}&order=created_at.desc&limit=100`);
    return found.map(toQuestion);
  },
  async ask(slug: ProductSlug, body: string, lang: 'en' | 'ar'): Promise<void> {
    rows(await (await client()).rpc('ask_question', { p_slug: slug, p_body: body, p_lang: lang }));
  },

  async getAlerts(): Promise<StockAlertDto[]> {
    return rows(await (await client()).from('alerts').select('slug, colour').order('created_at'));
  },
  async setAlert({ slug, colour }: StockAlertDto, isOn: boolean): Promise<void> {
    const alerts = (await client()).from('alerts');
    rows(isOn ? await alerts.upsert({ slug, colour }, { ignoreDuplicates: true }) : await alerts.delete().match({ slug, colour }));
  },

  /**
   * Says when to look at the shelf again: something was bought or put back. Anyone can speak on an open channel, so
   * nothing it says is believed but that. Returns what stops it.
   */
  watchShelf(onChange: () => void): () => void {
    let isStopped = false;
    let stop: (() => void) | undefined;
    const start = async () => {
      const supabase = await client();
      if (isStopped) return;
      const channel = supabase.channel('audiophile:shelf').on('broadcast', { event: 'stock' }, onChange).subscribe();
      stop = () => void supabase.removeChannel(channel);
    };
    // Without it the numbers are a minute old at most: nothing to tell the visitor about.
    start().catch(() => undefined);
    return () => {
      isStopped = true;
      stop?.();
    };
  },
};
