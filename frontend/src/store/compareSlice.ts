import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type CompareState = { ids: string[] };

const initialState: CompareState = { ids: [] };

const slice = createSlice({
  name: "compare",
  initialState,
  reducers: {
    toggle(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.ids = state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id].slice(0, 4);
    },
    clear(state) {
      state.ids = [];
    }
  }
});

export const { toggle, clear } = slice.actions;
export default slice.reducer;
