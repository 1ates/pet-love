import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
import styles from './Notices.module.css';
  addFavorite,
  fetchMeta,
  fetchNoticeById,
  fetchNotices,
  setUser,
  type AppDispatch,
  type Notice,
  type RootState,
} from "../store";
import { CloseIcon, Dropdown, Heart, Loader, Modal, Pagination, SearchField, StateMessage } from "../../components/Common";

type SortKey = "popular" | "unpopular" | "cheap" | "expensive";

const sorts: Array<{ key: SortKey; label: string }> = [
  { key: "popular", label: "Popular" },
  { key: "unpopular", label: "Unpopular" },
  { key: "cheap", label: "Cheap" },
  { key: "expensive", label: "Expensive" },
];

const SPEC_KEYS = ["name", "birthday", "sex", "species", "category"] as const;
const SPEC_LABELS: Record<(typeof SPEC_KEYS)[number], string> = {
  name: "Name",
  birthday: "Birthday",
  sex: "Sex",
  species: "Species",
  category: "Category",
};

function toDisplayDate(value?: string) {
  if (!value) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) return `${match[3]}.${match[2]}.${match[1]}`;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB");
}

function sortParams(sort: SortKey): Record<string, unknown> {
  if (sort === "popular") return { byPopularity: true };
  if (sort === "cheap") return { byPrice: true };
  if (sort === "expensive") return { byPrice: true, priceOrder: "desc" };
  return {};
}

function SpecStrip({ notice }: { notice: Notice }) {
  const values: Record<(typeof SPEC_KEYS)[number], string> = {
    name: notice.name ?? "—",
    birthday: toDisplayDate(notice.birthday),
    sex: notice.sex ?? "—",
    species: notice.species ?? "—",
    category: notice.category ?? "—",
  };
  return (
    <div className='specs'>
      {SPEC_KEYS.map((key) => (
        <div className='specs__cell' key={key}>
          <span className='specs__label'>{SPEC_LABELS[key]}</span>
          <span className='specs__value'>{values[key]}</span>
        </div>
      ))}
    </div>
  );
}

/* Location combobox: filters the city list already loaded from /cities/locations. */
function LocationPicker({
  value,
  options,
  onChange,
}: {
  value: string;
  options: Array<{ _id: string; cityEn: string; stateEn: string }>;
  onChange: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option._id === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const pool = needle
      ? options.filter(
          (option) => option.cityEn.toLowerCase().includes(needle) || option.stateEn.toLowerCase().includes(needle),
        )
      : options;
    return pool.slice(0, 40);
  }, [options, query]);

  return (
    <div className='field'>
      <label className='field__label' htmlFor='filter-location'>
        Location
      </label>
      <div className='dropdown' ref={wrapRef}>
        <input
          id='filter-location'
          className='input'
          autoComplete='off'
          placeholder={selected ? selected.cityEn : "Show all"}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          aria-expanded={open}
          aria-controls='location-options'
        />
        {value ? (
          <button
            type='button'
            className='search__button'
            aria-label='Clear location'
            onClick={() => {
              onChange("");
              setQuery("");
            }}
          >
            <CloseIcon size={16} />
          </button>
        ) : null}
        {open && matches.length > 0 ? (
          <div className='dropdown__panel' id='location-options' role='listbox'>
            <button
              type='button'
              role='option'
              aria-selected={!value}
              className='dropdown__option'
              onClick={() => {
                onChange("");
                setQuery("");
                setOpen(false);
              }}
            >
              Show all
            </button>
            {matches.map((option) => (
              <button
                key={option._id}
                type='button'
                role='option'
                aria-selected={option._id === value}
                className='dropdown__option'
                onClick={() => {
                  onChange(option._id);
                  setQuery("");
                  setOpen(false);
                }}
              >
                {option.cityEn}
                {option.stateEn ? `, ${option.stateEn}` : ""}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Notices() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, page, totalPages, loading, error, meta } = useSelector((state: RootState) => state.notices);
  const user = useSelector((state: RootState) => state.auth.user);

  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sex, setSex] = useState("");
  const [species, setSpecies] = useState("");
  const [locationId, setLocationId] = useState("");
  const [sort, setSort] = useState<SortKey>("popular");
  const [currentPage, setCurrentPage] = useState(1);

  const [attention, setAttention] = useState(false);
  const [detail, setDetail] = useState<Notice | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchMeta());
  }, [dispatch]);

  const query = useMemo(() => {
    const params: Record<string, unknown> = { page: currentPage, limit: 6, ...sortParams(sort) };
    if (keyword) params.keyword = keyword;
    if (category) params.category = category;
    if (sex) params.sex = sex;
    if (species) params.species = species;
    if (locationId) params.locationId = locationId;
    return params;
  }, [currentPage, sort, keyword, category, sex, species, locationId]);

  useEffect(() => {
    dispatch(fetchNotices(query));
  }, [dispatch, query]);

  const resetFilters = () => {
    setKeywordInput("");
    setKeyword("");
    setCategory("");
    setSex("");
    setSpecies("");
    setLocationId("");
    setSort("popular");
    setCurrentPage(1);
  };

  const withAll = (values: string[]) => [
    { value: "", label: "Show all" },
    ...values.map((value) => ({ value, label: value })),
  ];

  const openDetail = async (notice: Notice) => {
    if (!user) {
      setAttention(true);
      return;
    }
    setDetailLoading(true);
    try {
      setDetail(await dispatch(fetchNoticeById(notice._id)).unwrap());
    } catch {
      setDetail(notice);
    } finally {
      setDetailLoading(false);
    }
  };

  const isFavorite = (notice: Notice) => Boolean(user?.noticesFavorites?.some((item) => item._id === notice._id));

  const toggleFavorite = (notice: Notice) => {
    if (!user) {
      setAttention(true);
      return;
    }
    const active = isFavorite(notice);
    dispatch(addFavorite({ id: notice._id, active }));
    dispatch(
      setUser({
        ...user,
        noticesFavorites: active
          ? (user.noticesFavorites ?? []).filter((item) => item._id !== notice._id)
          : [...(user.noticesFavorites ?? []), notice],
      }),
    );
  };

  const hasFilters = Boolean(keyword || category || sex || species || locationId) || sort !== "popular";

  return (
    <div className='page'>
      <h1 className='page-title'>Find your favorite pet</h1>

      <div className='filters'>
        <div className='filters__row filters__row--three'>
          <div className='filters__search'>
            <label className='field__label' htmlFor='notices-search'>
              Search
            </label>
            <SearchField
              id='notices-search'
              value={keywordInput}
              onChange={setKeywordInput}
              onSubmit={() => {
                setKeyword(keywordInput.trim());
                setCurrentPage(1);
              }}
              placeholder='Search'
            />
          </div>

          <Dropdown
            id='filter-category'
            label='Category'
            value={category}
            options={withAll(meta.categories)}
            onChange={(value) => {
              setCategory(value);
              setCurrentPage(1);
            }}
          />
          <Dropdown
            id='filter-sex'
            label='By gender'
            value={sex}
            options={withAll(meta.sex)}
            onChange={(value) => {
              setSex(value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className='filters__row filters__row--two'>
          <Dropdown
            id='filter-species'
            label='By type'
            value={species}
            options={withAll(meta.species)}
            onChange={(value) => {
              setSpecies(value);
              setCurrentPage(1);
            }}
          />
          <LocationPicker
            value={locationId}
            options={meta.locations}
            onChange={(value) => {
              setLocationId(value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      <div className='sorts' role='radiogroup' aria-label='Sort notices'>
        {sorts.map((option) => (
          <label className='sort' key={option.key}>
            <input
              type='radio'
              name='sort'
              value={option.key}
              checked={sort === option.key}
              onChange={() => {
                setSort(option.key);
                setCurrentPage(1);
              }}
            />
            {option.label}
          </label>
        ))}
        {hasFilters ? (
          <button type='button' className='sorts__clear' onClick={resetFilters} aria-label='Reset filters'>
            <CloseIcon size={18} />
          </button>
        ) : null}
      </div>

      {loading || detailLoading ? (
        <Loader label='Loading notices' />
      ) : error ? (
        <StateMessage error>{error}</StateMessage>
      ) : items.length === 0 ? (
        <StateMessage>No notices found. Try clearing the filters.</StateMessage>
      ) : (
        <>
          <div className='grid-cards'>
            {items.map((notice) => (
              <article className='card' key={notice._id}>
                <button
                  type='button'
                  className='card__media'
                  style={{ border: 0, padding: 0, width: "100%" }}
                  onClick={() => openDetail(notice)}
                  aria-label={`Open ${notice.title}`}
                >
                  {notice.imgURL || notice.imageUrl ? (
                    <img src={notice.imgURL || notice.imageUrl} alt='' loading='lazy' />
                  ) : (
                    <span className='card__media--empty' aria-hidden='true'>
                      🐾
                    </span>
                  )}
                  <span className='tag'>{notice.category}</span>
                </button>

                <div className='card__body'>
                  <div className='notice-head'>
                    <h2 className='card__title'>
                      <button type='button' className='card__title-btn' onClick={() => openDetail(notice)}>
                        {notice.title}
                      </button>
                    </h2>
                    <span className='notice-pop' aria-label={`Popularity ${notice.popularity ?? 0}`}>
                      <Heart filled={isFavorite(notice)} />
                      {notice.popularity ?? 0}
                    </span>
                  </div>

                  <SpecStrip notice={notice} />

                  <p className='card__text'>{notice.comment}</p>

                  <div className='card-foot'>
                    {typeof notice.price === "number" ? (
                      <span className='price'>${notice.price}</span>
                    ) : (
                      <span className='price'>—</span>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button type='button' className='learn-more' onClick={() => openDetail(notice)}>
                        Learn more
                      </button>
                      <button
                        type='button'
                        className='icon-button icon-button--bare'
                        onClick={() => toggleFavorite(notice)}
                        aria-pressed={isFavorite(notice)}
                        aria-label={isFavorite(notice) ? "Remove from favorites" : "Add to favorites"}
                      >
                        <Heart filled={isFavorite(notice)} size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setCurrentPage} />
        </>
      )}

      {attention ? (
        <Modal title='Attention' onClose={() => setAttention(false)}>
          <p className='modal__text'>
            We would like to remind you that certain functionality is available only to authorized users. If you have an
            account, please log in with your credentials. If you do not already have an account, you must register to
            access these features.
          </p>
          <div className='modal__actions modal__actions--row'>
            <Link className='btn btn--solid' to='/login'>
              Log in
            </Link>
            <Link className='btn btn--cream' to='/register'>
              Registration
            </Link>
          </div>
        </Modal>
      ) : null}

      {detail ? (
        <Modal title={detail.title} onClose={() => setDetail(null)} wide>
          {detail.imgURL || detail.imageUrl ? (
            <img className='modal__image' src={detail.imgURL || detail.imageUrl} alt='' />
          ) : null}
          <span
            className='tag'
            style={{ position: "static", display: "inline-block", marginBottom: 10, background: "var(--brand-soft)" }}
          >
            {detail.category}
          </span>
          <SpecStrip notice={detail} />
          <p className='modal__text' className={styles.detailText}>
            {detail.comment}
          </p>
          {typeof detail.price === "number" ? (
            <p className='price' className={styles.detailPrice}>
              ${detail.price}
            </p>
          ) : null}
          <div className='modal__actions modal__actions--row'>
            <button type='button' className='btn btn--cream' onClick={() => toggleFavorite(detail)}>
              {isFavorite(detail) ? "Remove from" : "Add to"} favorites
            </button>
            {typeof detail.user === "object" && detail.user?.email ? (
              <a className='btn btn--solid' href={`mailto:${detail.user.email}`}>
                Contact
              </a>
            ) : (
              <span className='btn btn--solid' aria-disabled='true' className={styles.contactDisabled}>
                Contact
              </span>
            )}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
