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

  return (
    <div className="page">
      <h1 className="page-title">News</h1>

      <div style={{ marginBottom: 28 }}>
        <SearchField
          id="news-search"
          value={keywordInput}
          onChange={setKeywordInput}
          onSubmit={() => { setKeyword(keywordInput.trim()); setCurrentPage(1); }}
          placeholder="Search"
        />
      </div>

      {loading ? <Loader label="Loading news" />
        : error ? <StateMessage error>{error}</StateMessage>
        : items.length === 0 ? <StateMessage>No news found. Try a different keyword.</StateMessage>
        : (
          <>
            <div className="news-list">
              {items.map((item) => (
                <a
                  className="news-card"
                  key={item._id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <div className="news-card__media">
                    {item.imgUrl ? <img src={item.imgUrl} alt="" loading="lazy" /> : null}
                  </div>
                  <h2 className="news-card__title">{item.title}</h2>
                  <p className="news-card__text">{item.text}</p>
                  <div className="news-card__meta">
                    <span className="news-card__date">{formatDate(item.date)}</span>
                    <span className="news-card__more">Read more</span>
                  </div>
                </a>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setCurrentPage} />
          </>
        )}
    </div>
  );
}
