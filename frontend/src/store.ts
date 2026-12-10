import { configureStore, createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { api } from "./api";

/* ---------- domain types (mirror the API contract) ---------- */
export type Pet = {
  _id: string;
  name: string;
  title: string;
  imgURL: string;
  species: string;
  birthday: string;
  sex: string;
};

export type Notice = {
  _id: string;
  title: string;
  name: string;
  species: string;
  category: string;
  birthday: string;
  comment: string;
  sex: string;
  imgURL?: string;
  imageUrl?: string;
  popularity: number;
  price?: number;
  location?: { _id?: string; cityEn?: string; stateEn?: string } | string;
  user?: { _id?: string; email?: string; phone?: string } | string;
  createdAt?: string;
  updatedAt?: string;
};

export type NewsItem = { _id: string; title: string; text: string; date: string; imgUrl: string; url: string };

export type Friend = {
  _id: string;
  title: string;
  url: string;
  addressUrl?: string;
  address?: string;
  imageUrl?: string;
  phone?: string;
  email?: string;
  workDays?: Array<{ isOpen?: boolean; from?: string; to?: string }>;
};

export type User = {
  _id: string;
  name: string;
  email: string;
  avatar?: string | null;
  phone?: string | null;
  token?: string;
  pets?: Pet[];
  noticesFavorites?: Notice[];
  noticesViewed?: Notice[];
};

export type Page<T> = { page: number; perPage: number; totalPages: number; results: T[] };

const TOKEN_KEY = "petlove:token";
const readToken = () => localStorage.getItem(TOKEN_KEY);

/* ---------- auth ---------- */
export const restore = createAsyncThunk("auth/restore", async () => {
  if (!readToken()) return null;
  try {
    return (await api.get<User>("/users/current/full")).data;
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
});

export const login = createAsyncThunk("auth/login", async (payload: { email: string; password: string }) => {
  const data = (await api.post<{ name: string; email: string; token: string }>("/users/signin", payload)).data;
  localStorage.setItem(TOKEN_KEY, data.token);
  return (await api.get<User>("/users/current/full")).data;
});

export const register = createAsyncThunk(
  "auth/register",
  async (payload: { name: string; email: string; password: string }) => {
    const data = (await api.post<{ name: string; email: string; token: string }>("/users/signup", payload)).data;
    localStorage.setItem(TOKEN_KEY, data.token);
    return (await api.get<User>("/users/current/full")).data;
  },
);

export const googleLogin = createAsyncThunk("auth/google", async (credential: string) => {
  const data = (await api.post<{ name: string; email: string; token: string }>("/users/google", { credential })).data;
  localStorage.setItem(TOKEN_KEY, data.token);
  return (await api.get<User>("/users/current/full")).data;
});

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await api.post("/users/signout");
  } catch {
    /* the client is signed out regardless */
  }
  localStorage.removeItem(TOKEN_KEY);
});

/* ---------- catalog ---------- */
export const fetchNotices = createAsyncThunk(
  "notices/fetch",
  async (params: Record<string, unknown>) => (await api.get<Page<Notice>>("/notices", { params })).data,
);

export const fetchNoticeById = createAsyncThunk(
  "notices/fetchOne",
  async (id: string) => (await api.get<Notice>(`/notices/${id}`)).data,
);

export const fetchMeta = createAsyncThunk("notices/meta", async () => {
  const [categories, sex, species, locations] = await Promise.all([
    api.get<string[]>("/notices/categories"),
    api.get<string[]>("/notices/sex"),
    api.get<string[]>("/notices/species"),
    api.get<Array<{ _id: string; cityEn: string; stateEn: string }>>("/cities/locations"),
  ]);
  return { categories: categories.data, sex: sex.data, species: species.data, locations: locations.data };
});

export const fetchNews = createAsyncThunk(
  "news/fetch",
  async (params: Record<string, unknown>) => (await api.get<Page<NewsItem>>("/news", { params })).data,
);

export const fetchFriends = createAsyncThunk("friends/fetch", async () => (await api.get<Friend[]>("/friends")).data);

/* ---------- profile, pets, favourites ---------- */
export const fetchProfile = createAsyncThunk(
  "profile/fetch",
  async () => (await api.get<User>("/users/current/full")).data,
);

export const updateProfile = createAsyncThunk(
  "profile/update",
  async (payload: { name?: string; email?: string; phone?: string; avatar?: string }) =>
    (await api.patch<User>("/users/current/edit", payload)).data,
);

export const addPet = createAsyncThunk(
  "profile/addPet",
  async (payload: Omit<Pet, "_id">) => (await api.post<User>("/users/current/pets/add", payload)).data,
);

export const removePet = createAsyncThunk(
  "profile/removePet",
  async (id: string) => (await api.delete<User>(`/users/current/pets/remove/${id}`)).data,
);

export const addFavorite = createAsyncThunk(
  "notices/favorite",
  async ({ id, active }: { id: string; active: boolean }) => {
    const response = active
      ? await api.delete<string[]>(`/notices/favorites/remove/${id}`)
      : await api.post<string[]>(`/notices/favorites/add/${id}`);
    return response.data;
  },
);

/* ---------- slices ---------- */
type AuthState = { user: User | null; loading: boolean; restored: boolean; error: string };

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, loading: false, restored: false, error: "" } as AuthState,
  reducers: {
    clearAuthError: (state) => {
      state.error = "";
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restore.pending, (state) => {
        state.loading = true;
      })
      .addCase(restore.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.restored = true;
      })
      .addCase(restore.rejected, (state) => {
        state.loading = false;
        state.restored = true;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not log in.";
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not register.";
      })
      .addCase(googleLogin.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Google login failed.";
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.restored = true;
      });
  },
});

type NoticesState = {
  items: Notice[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string;
  meta: {
    categories: string[];
    sex: string[];
    species: string[];
    locations: Array<{ _id: string; cityEn: string; stateEn: string }>;
  };
};

const noticesSlice = createSlice({
  name: "notices",
  initialState: {
    items: [],
    page: 1,
    totalPages: 1,
    loading: false,
    error: "",
    meta: { categories: [], sex: [], species: [], locations: [] },
  } as NoticesState,
  reducers: {
    removeNoticeLocally: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotices.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchNotices.fulfilled, (state, action) => {
        state.items = action.payload.results;
        state.page = action.payload.page;
        state.totalPages = action.payload.totalPages;
        state.loading = false;
      })
      .addCase(fetchNotices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not load notices.";
      })
      .addCase(fetchMeta.fulfilled, (state, action) => {
        state.meta = action.payload;
      });
  },
});

type NewsState = { items: NewsItem[]; page: number; totalPages: number; loading: boolean; error: string };

const newsSlice = createSlice({
  name: "news",
  initialState: { items: [], page: 1, totalPages: 1, loading: false, error: "" } as NewsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNews.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchNews.fulfilled, (state, action) => {
        state.items = action.payload.results;
        state.page = action.payload.page;
        state.totalPages = action.payload.totalPages;
        state.loading = false;
      })
      .addCase(fetchNews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not load news.";
      });
  },
});

const friendsSlice = createSlice({
  name: "friends",
  initialState: { items: [] as Friend[], loading: false, error: "" },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFriends.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchFriends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not load partners.";
      });
  },
});

const profileSlice = createSlice({
  name: "profile",
  initialState: { user: null as User | null, loading: false, error: "" },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not load the profile.";
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(addPet.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(removePet.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export const { clearAuthError, setUser } = authSlice.actions;
export const { removeNoticeLocally } = noticesSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    notices: noticesSlice.reducer,
    news: newsSlice.reducer,
    friends: friendsSlice.reducer,
    profile: profileSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
