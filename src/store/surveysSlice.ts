import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Survey } from '@/db/database';

interface SurveysState {
  items: Survey[];
  currentSurvey: Survey | null;
  loading: boolean;
}

const initialState: SurveysState = {
  items: [],
  currentSurvey: null,
  loading: false,
};

const surveysSlice = createSlice({
  name: 'surveys',
  initialState,
  reducers: {
    setSurveys: (state, action: PayloadAction<Survey[]>) => {
      state.items = action.payload;
    },
    addSurvey: (state, action: PayloadAction<Survey>) => {
      state.items.push(action.payload);
    },
    updateSurvey: (state, action: PayloadAction<Survey>) => {
      const index = state.items.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deleteSurvey: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((s) => s.id !== action.payload);
    },
    setCurrentSurvey: (state, action: PayloadAction<Survey | null>) => {
      state.currentSurvey = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setSurveys,
  addSurvey,
  updateSurvey,
  deleteSurvey,
  setCurrentSurvey,
  setLoading,
} = surveysSlice.actions;

export default surveysSlice.reducer;
