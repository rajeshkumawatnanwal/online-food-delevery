// import { configureStore, combineReducers } from "@reduxjs/toolkit";
// import storage from "redux-persist/lib/storage";
// import { persistReducer } from "redux-persist";
// import cartReducer from './cart/cartSlice';

// const persistConfig = {
//   key: "root",
//   storage,
// };

// const reducers = combineReducers({
//     cart: cartReducer
// });

// const persistedReducer = persistReducer(persistConfig, reducers);
// export const store = configureStore({
//   reducer: persistedReducer,
// });

import { configureStore, combineReducers, getDefaultMiddleware } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import { persistReducer } from "redux-persist";
import cartReducer from './cart/cartSlice';

const persistConfig = {
  key: "root",
  storage,
};

const reducers = combineReducers({
    cart: cartReducer
});

const persistedReducer = persistReducer(persistConfig, reducers);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware({
    serializableCheck: {
      // Ignore redux-persist actions that are non-serializable
      ignoredActions: [
        'persist/PERSIST',
        'persist/REHYDRATE',
        'persist/REGISTER',
        'persist/FLUSH',
        'persist/PAUSE',
        'persist/PURGE',
        'persist/REJECT',
      ],
    },
  }),
});
