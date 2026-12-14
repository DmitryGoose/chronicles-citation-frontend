import axios from 'axios';
import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import type { RootState } from './index';
import type { components } from '../api/generated/schema';
import { chroniclesApi } from '../api/generated/chronicles';
import { errorMessage, mediaSource } from '../api/http';
import { chronicles } from '../mocks/chronicles';
import type { Chronicle } from '../mocks/chronicles';

type Data = components['schemas'];
export type Source = Omit<Chronicle, 'authorshipYear' | 'startYear' | 'likesCount'> & {
  authorshipYear: number | null; startYear: number | null; likesCount?: number;
  own: boolean; liked: boolean;
};
const mock = (item: Chronicle): Source => ({ ...item, own: false, liked: false });
function source(item: Data['ChronicleListItem'] | Data['ChronicleFeedItem'], signedIn: boolean): Source {
  return {
    id: item.id, name: item.name, shortDescription: item.short_description ?? '',
    authorshipYear: item.authorship_year, startYear: item.start_year,
    imageUrl: mediaSource(item.image_url), videoUrl: mediaSource(item.video_url),
    own: signedIn && item.is_owner === 1,
    liked: signedIn && 'is_liked' in item && item.is_liked === 1,
    likesCount: 'likes_count' in item ? item.likes_count : undefined,
  };
}
function offline(error: unknown, signedIn: boolean) {
  return !signedIn && axios.isAxiosError(error) &&
    (!error.response || error.response.status >= 500);
}
const pages = import.meta.env.MODE === 'pages';
const thunk = createAsyncThunk.withTypes<{ state: RootState; rejectValue: string }>();
export const loadChronicles = thunk('chronicles/list', async (_, { getState, rejectWithValue }) => {
  const { filter, auth } = getState();
  const signedIn = !!auth.user;
  const year = filter.year;
  const mockList = () => ({ items: chronicles.filter(item => year === null || year === item.startYear).map(mock), mock: true });
  if (pages) return mockList();
  try {
    return { items: (await chroniclesApi.listChronicles(year ?? undefined)).map(item => source(item, signedIn)), mock: false };
  } catch (error) {
    if (!offline(error, signedIn)) return rejectWithValue(errorMessage(error));
    return mockList();
  }
});
export const loadChronicleFeed = thunk('chronicles/feed', async (
  { id, next }: { id?: number; next?: boolean }, { getState, rejectWithValue }
) => {
  const signedIn = !!getState().auth.user;
  const mockFeed = () => {
    const index = Math.max(0, chronicles.findIndex(item => item.id === id));
    return { item: mock(chronicles[(index + (next ? 1 : 0)) % chronicles.length]), mock: true };
  };
  if (pages) return mockFeed();
  try {
    return { item: source(await chroniclesApi.getFeed(id, next), signedIn), mock: false };
  } catch (error) {
    if (!offline(error, signedIn)) return rejectWithValue(errorMessage(error));
    return mockFeed();
  }
});
export const loadChronicleDraft = thunk('chronicles/draft', async (_, { rejectWithValue }) => {
  try { return await chroniclesApi.getDraft(); }
  catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    return rejectWithValue(errorMessage(error));
  }
});
export const createChronicle = thunk('chronicles/create', async (
  { name, image, video }: { name: string; image: File; video: File }, { rejectWithValue }
) => {
  const form = new FormData();
  form.append('name', name);
  form.append('image', image);
  form.append('video', video);
  try { return await chroniclesApi.createDraft(form); }
  catch (error) { return rejectWithValue(errorMessage(error)); }
});
export const publishChronicle = thunk('chronicles/publish', async (
  { id, payload }: { id: number; payload: Data['PublishChronicleRequest'] }, { rejectWithValue }
) => {
  try { return await chroniclesApi.publishChronicle(id, payload); }
  catch (error) { return rejectWithValue(errorMessage(error)); }
});
export const removeChronicle = thunk('chronicles/remove', async (id: number, { rejectWithValue }) => {
  try { await chroniclesApi.deleteChronicle(id); return id; }
  catch (error) { return rejectWithValue(errorMessage(error)); }
});
export const likeChronicle = thunk('chronicles/like', async (
  { id, value }: { id: number; value: 0 | 1 }, { rejectWithValue }
) => {
  try { return source(await chroniclesApi.setLike(id, { value }), true); }
  catch (error) { return rejectWithValue(errorMessage(error)); }
});

const requests = [loadChronicles, loadChronicleFeed, loadChronicleDraft, createChronicle, publishChronicle, removeChronicle, likeChronicle] as const;
type State = {
  items: Source[]; feed: Source | null; draft: Data['ChronicleDraft'] | null;
  listMock: boolean; feedMock: boolean; pending: string[]; error: string | null;
  listRequest: string; feedRequest: string;
};
const initialState: State = {
  items: [], feed: null, draft: null, listMock: false, feedMock: false,
  pending: [], error: null, listRequest: '', feedRequest: '',
};
export const chroniclesSlice = createSlice({
  name: 'chronicles',
  initialState,
  reducers: { resetChronicles: () => initialState, clearError: state => { state.error = null; } },
  extraReducers: builder => builder
    .addCase(loadChronicles.pending, (s,a) => { s.listRequest = a.meta.requestId; })
    .addCase(loadChronicleFeed.pending, (s,a) => { s.feedRequest = a.meta.requestId; })
    .addCase(loadChronicles.fulfilled, (s,a) => {
      if (s.listRequest !== a.meta.requestId) return;
      s.items = a.payload.items; s.listMock = a.payload.mock;
    })
    .addCase(loadChronicleFeed.fulfilled, (s,a) => {
      if (s.feedRequest !== a.meta.requestId) return;
      s.feed = a.payload.item; s.feedMock = a.payload.mock;
    })
    .addCase(loadChronicleDraft.fulfilled, (s,a) => { s.draft = a.payload; })
    .addCase(createChronicle.fulfilled, (s,a) => { s.draft = a.payload; })
    .addCase(publishChronicle.fulfilled, s => { s.draft = null; })
    .addCase(removeChronicle.fulfilled, (s,a) => { s.items = s.items.filter(i => i.id !== a.payload); })
    .addCase(likeChronicle.fulfilled, (s,a) => { s.feed = a.payload; })
    .addMatcher(isAnyOf(...requests.map(r => r.pending)), (s,a) => { s.pending.push(a.meta.requestId); s.error = null; })
    .addMatcher(isAnyOf(...requests.flatMap(r => [r.fulfilled, r.rejected])), (s,a) => {
      s.pending = s.pending.filter(id => id !== a.meta.requestId);
    })
    .addMatcher(isAnyOf(...requests.map(r => r.rejected)), (s,a) => {
      if (a.meta.aborted) return;
      s.error = a.payload ?? 'Не удалось загрузить данные.';
    }),
});
