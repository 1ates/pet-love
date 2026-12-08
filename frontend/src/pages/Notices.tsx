import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Select from 'react-select';
import { Link } from 'react-router-dom';
import {
  addFavorite, fetchMeta, fetchNoticeById, fetchNotices, setUser,
  type AppDispatch, type Notice, type RootState,
} from '../store';
import { Heart, Loader, Modal, Pagination, SearchField, StateMessage } from '../ui';

type SortKey = 'popular' | 'unpopular' | 'cheap' | 'expensive';

const sortOptions: Array<{ key: SortKey; label: string }> = [
  { key: 'popular', label: 'Popular' },
  { key: 'unpopular', label: 'Unpopular' },
  { key: 'cheap', label: 'Cheap' },
  { key: 'expensive', label: 'Expensive' },
];

function toDisplayDate(value?: string) {
  if (!value) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) return `${match[3]}.${match[2]}.${match[1]}`;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB');
}

function sortParams(sort: SortKey): Record<string, unknown> {
  if (sort === 'popular') return { byPopularity: true };
  if (sort === 'cheap') return { byPrice: true };
  if (sort === 'expensive') return { byPrice: true, priceOrder: 'desc' };
  return {};
}

export function Notices() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, page, totalPages, loading, error, meta } = useSelector((state: RootState) => state.notices);
  const user = useSelector((state: RootState) => state.auth.user);

  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [sex, setSex] = useState('');
  const [species, setSpecies] = useState('');
  const [locationId, setLocationId] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');
  const [currentPage, setCurrentPage] = useState(1);

  const [attention, setAttention] = useState(false);
  const [detail, setDetail] = useState<Notice | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => { dispatch(fetchMeta()); }, [dispatch]);

  const query = useMemo(() => {
    const params: Record<string, unknown> = {
      page: currentPage,
      limit: 6,
      ...sortParams(sort),
    };
    if (keyword) params.keyword = keyword;
    if (category) params.category = category;
    if (sex) params.sex = sex;
    if (species) params.species = species;
    if (locationId) params.locationId = locationId;
    return params;
  }, [currentPage, sort, keyword, category, sex, species, locationId]);

  useEffect(() => { dispatch(fetchNotices(query)); }, [dispatch, query]);

  const resetFilters = () => {
    setKeywordInput(''); setKeyword(''); setCategory(''); setSex('');
    setSpecies(''); setLocationId(''); setSort('popular'); setCurrentPage(1);
  };

  const locationOptions = meta.locations.map((city) => ({
    value: city._id,
    label: `${city.cityEn}${city.stateEn ? `, ${city.stateEn}` : ''}`,
  }));

  const openDetail = async (notice: Notice) => {
    if (!user) { setAttention(true); return; }
    setDetailLoading(true);
    try {
      const result = await dispatch(fetchNoticeById(notice._id)).unwrap();
      setDetail(result);
    } catch {
      setDetail(notice);
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleFavorite = (notice: Notice) => {
    if (!user) { setAttention(true); return; }
    const active = Boolean(user.noticesFavorites?.some((item) => item._id === notice._id));
    dispatch(addFavorite({ id: notice._id, active }));
    // keep the header/profile copy in sync without a full refetch
    dispatch(setUser({
      ...user,
      noticesFavorites: active
        ? (user.noticesFavorites ?? []).filter((item) => item._id !== notice._id)
        : [...(user.noticesFavorites ?? []), notice],
    }));
  };

  const isFavorite = (notice: Notice) =>
    Boolean(user?.noticesFavorites?.some((item) => item._id === notice._id));

  return (
    <div className="page">
      <h1 className="page-title">Find your favorite pet</h1>

      <div className="filters">
        <div>
          <label className="field__label" htmlFor="notices-search">Search</label>
          <SearchField
            id="notices-search"
            value={keywordInput}
            onChange={setKeywordInput}
            onSubmit={() => { setKeyword(keywordInput.trim()); setCurrentPage(1); }}
            placeholder="Search"
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="filter-category">Category</label>
          <select id="filter-category" className="select" value={category}
            onChange={(event) => { setCategory(event.target.value); setCurrentPage(1); }}>
            <option value="">Show all</option>
            {meta.categories.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="filter-sex">By gender</label>
          <select id="filter-sex" className="select" value={sex}
            onChange={(event) => { setSex(event.target.value); setCurrentPage(1); }}>
            <option value="">Show all</option>
            {meta.sex.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="filter-species">By type</label>
          <select id="filter-species" className="select" value={species}
            onChange={(event) => { setSpecies(event.target.value); setCurrentPage(1); }}>
            <option value="">Show all</option>
            {meta.species.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="filter-location">Location</label>
          <Select
            inputId="filter-location"
            options={locationOptions}
            value={locationOptions.find((option) => option.value === locationId) ?? null}
            onChange={(option) => { setLocationId(option?.value ?? ''); setCurrentPage(1); }}
            placeholder="Show all"
            isClearable
            styles={{
              control: (base) => ({ ...base, borderRadius: 14, borderColor: 'rgba(38,38,38,.1)', minHeight: 46 }),
              menu: (base) => ({ ...base, borderRadius: 14, overflow: 'hidden', zIndex: 20 }),
            }}
          />
        </div>
      </div>

      <div className="sorts" role="radiogroup" aria-label="Sort notices">
        {sortOptions.map((option) => (
          <label className="sort" key={option.key}>
            <input
              type="radio"
              name="sort"
              value={option.key}
              checked={sort === option.key}
              onChange={() => { setSort(option.key); setCurrentPage(1); }}
            />
            {option.label}
          </label>
        ))}
        <button type="button" className="link-upper" style={{ marginLeft: 'auto' }} onClick={resetFilters}>
          Reset
        </button>
      </div>

      {loading || detailLoading ? <Loader label="Loading notices" />
        : error ? <StateMessage error>{error}</StateMessage>
        : items.length === 0 ? <StateMessage>No notices found. Try clearing the filters.</StateMessage>
        : (
          <>
            <div className="grid-cards">
              {items.map((notice) => (
                <article className="card" key={notice._id}>
                  <div className="card__media">
                    {notice.imgURL || notice.imageUrl
                      ? <img src={notice.imgURL || notice.imageUrl} alt={notice.title} loading="lazy" />
                      : <div style={{ height: '100%', display: 'grid', placeItems: 'center', fontSize: 40 }} aria-hidden="true">🐾</div>}
                    <span className="tag">{notice.category}</span>
                    <button
                      type="button"
                      className="popularity"
                      onClick={() => toggleFavorite(notice)}
                      aria-pressed={isFavorite(notice)}
                      aria-label={isFavorite(notice) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Heart filled={isFavorite(notice)} />
                      {notice.popularity ?? 0}
                    </button>
                  </div>

                  <div className="card__body">
                    <h2 className="card__title">{notice.title}</h2>

                    <div className="specs">
                      <div className="specs__cell"><span className="specs__label">Name</span><span className="specs__value">{notice.name}</span></div>
                      <div className="specs__cell"><span className="specs__label">Birthday</span><span className="specs__value">{toDisplayDate(notice.birthday)}</span></div>
                      <div className="specs__cell"><span className="specs__label">Sex</span><span className="specs__value">{notice.sex}</span></div>
                      <div className="specs__cell"><span className="specs__label">Species</span><span className="specs__value">{notice.species}</span></div>
                      <div className="specs__cell"><span className="specs__label">Category</span><span className="specs__value">{notice.category}</span></div>
                      {typeof notice.price === 'number'
                        ? <div className="specs__cell"><span className="specs__label">Price</span><span className="specs__value">${notice.price}</span></div>
                        : <div className="specs__cell"><span className="specs__label">Price</span><span className="specs__value">—</span></div>}
                    </div>

                    <p className="card__text">{notice.comment}</p>
                    {typeof notice.price === 'number' ? <p className="price">${notice.price}</p> : null}

                    <button type="button" className="learn-more" onClick={() => openDetail(notice)}>
                      Learn more
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setCurrentPage} />
          </>
        )}

      {attention && (
        <Modal title="Attention" onClose={() => setAttention(false)}>
          <p>
            We would like to remind you that certain functionality is available only to authorized users.
            If you have an account, please log in with your credentials. If you do not already have an account,
            you must register to access these features.
          </p>
          <div className="modal__actions">
            <Link className="btn btn--solid" to="/login">Log in</Link>
            <Link className="btn btn--cream" to="/register">Registration</Link>
          </div>
        </Modal>
      )}

      {detail && (
        <Modal title={detail.title} onClose={() => setDetail(null)}>
          {detail.imgURL || detail.imageUrl ? (
            <img
              src={detail.imgURL || detail.imageUrl}
              alt=""
              style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 18, marginBottom: 14 }}
            />
          ) : null}

          <div className="specs" style={{ marginBottom: 14 }}>
            <div className="specs__cell"><span className="specs__label">Name</span><span className="specs__value">{detail.name}</span></div>
            <div className="specs__cell"><span className="specs__label">Birthday</span><span className="specs__value">{toDisplayDate(detail.birthday)}</span></div>
            <div className="specs__cell"><span className="specs__label">Sex</span><span className="specs__value">{detail.sex}</span></div>
            <div className="specs__cell"><span className="specs__label">Species</span><span className="specs__value">{detail.species}</span></div>
            <div className="specs__cell"><span className="specs__label">Category</span><span className="specs__value">{detail.category}</span></div>
            {typeof detail.price === 'number'
              ? <div className="specs__cell"><span className="specs__label">Price</span><span className="specs__value">${detail.price}</span></div>
              : null}
          </div>

          <p style={{ color: 'var(--ink-soft)' }}>{detail.comment}</p>

          <div className="modal__actions">
            <button type="button" className="btn btn--cream" onClick={() => toggleFavorite(detail)}>
              {isFavorite(detail) ? 'Remove from' : 'Add to'} favorites
            </button>
            {typeof detail.user === 'object' && detail.user?.email ? (
              <a className="btn btn--solid" href={`mailto:${detail.user.email}`}>Contact</a>
            ) : (
              <span className="btn btn--solid" aria-disabled="true" style={{ opacity: 0.5 }}>Contact</span>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
