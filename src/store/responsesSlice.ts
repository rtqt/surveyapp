import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Response } from '@/db/database';

interface ResponsesState {
  items: Response[];
  loading: boolean;
}

const initialState: ResponsesState = {
  items: [],
  loading: false,
};

const responsesSlice = createSlice({
  name: 'responses',
  initialState,
  reducers: {
    setResponses: (state, action: PayloadAction<Response[]>) => {
      state.items = action.payload;
    },
    addResponse: (state, action: PayloadAction<Response>) => {
      state.items.push(action.payload);
    },
    deleteResponse: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((r) => r.id !== action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setResponses, addResponse, deleteResponse, setLoading } =
  responsesSlice.actions;

export default responsesSlice.reducer;
