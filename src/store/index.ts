import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { chroniclesSlice } from './chronicles';

type User = { id: number; username: string };
const initialAuth: { user: User | null; pending: boolean } = { user: null, pending: false };
const auth = createSlice({
  name: 'auth', initialState: initialAuth,
  reducers: {
    signedIn: (state, action: PayloadAction<User>) => { state.user = action.payload; },
    signedOut: () => initialAuth,
    setAuthPending: (state, action: PayloadAction<boolean>) => { state.pending = action.payload; },
  },
});
const filter = createSlice({
  name: 'filter', initialState: { date: '', year: null as number | null },
  reducers: {
    setDate: (state, action: PayloadAction<string>) => { state.date = action.payload; },
    applyDate: state => { state.year = state.date ? Number(state.date.split('-')[0]) : null; },
  },
  extraReducers: builder => builder.addCase(auth.actions.signedOut, () => ({ date: '', year: null })),
});
export const store = configureStore({
  reducer: { auth: auth.reducer, filter: filter.reducer, chronicles: chroniclesSlice.reducer },
});
export const { signedIn, signedOut, setAuthPending } = auth.actions;
export const { setDate, applyDate } = filter.actions;
export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
