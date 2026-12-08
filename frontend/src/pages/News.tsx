import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNews, type AppDispatch, type RootState } from '../store';
import { Loader, Pagination, SearchField, StateMessage } from '../ui';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
}

export function News() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, page, totalPages, loading, error } = useSelector((state: RootState) => state.news);
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchNews({ keyword: keyword || undefined, page: currentPage, limit: 6 }));
  }, [dispatch, keyword, currentPage]);

  const submitSearch = () => { setKeyword(keywordInput.trim()); setCurrentPage(1); };

  return (
    <div className="page">
      <h1 className="page-title">News</h1>

      <div style={{ maxWidth: 420, marginBottom: 28 }}>
        <SearchField id="news-search" value={keywordInput} onChange={setKeywordInput} onSubmit={submitSearch} placeholder="Search news" />
      </div>

      {loading ? <Loader label="Loading news" />
        : error ? <StateMessage error>{error}</StateMessage>
        : items.length === 0 ? <StateMessage>No news found. Try a different keyword.</StateMessage>
        : (
          <>
            <div className="grid-cards">
              {items.map((item) => (
                <article className="card" key={item._id}>
                  <div className="card__media">
                    {item.imgUrl ? <img src={item.imgUrl} alt="" loading="lazy" /> : null}
                  </div>
                  <div className="card__body">
                    <h2 className="card__title">{item.title}</h2>
                    <p className="card__text">{item.text}</p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', gap: 12 }}>
                      <span style={{ fontSize: 14, color: 'var(--muted)' }}>{formatDate(item.date)}</span>
                      <a className="learn-more" href={item.url} target="_blank" rel="noreferrer noopener">Read more</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setCurrentPage} />
          </>
        )}
    </div>
  );
}
