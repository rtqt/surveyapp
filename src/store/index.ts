import { configureStore } from '@reduxjs/toolkit';
import surveysReducer from './surveysSlice';
import responsesReducer from './responsesSlice';

export const store = configureStore({
  reducer: {
    surveys: surveysReducer,
    responses: responsesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['surveys/addSurvey', 'surveys/updateSurvey'],
        ignoredPaths: ['surveys.items', 'responses.items'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
