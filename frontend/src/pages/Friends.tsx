import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFriends, type AppDispatch, type RootState, type Friend } from '../store';
import { Loader, StateMessage } from '../ui';

function openingHours(friend: Friend) {
  const days = friend.workDays ?? [];
  const open = days.filter((day) => day.isOpen);
  if (open.length === 0) return null;
  const allDay = open.every((day) => !day.from && !day.to);
  if (allDay) return 'Day and night';
  const ranges = Array.from(new Set(open.map((day) => (day.from && day.to ? `${day.from} - ${day.to}` : 'Day and night'))));
  return ranges.slice(0, 2).join(', ');
}

export function Friends() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.friends);

  useEffect(() => { dispatch(fetchFriends()); }, [dispatch]);

  return (
    <div className="page">
      <h1 className="page-title">Our friends</h1>

      {loading ? <Loader label="Loading partners" />
        : error ? <StateMessage error>{error}</StateMessage>
        : items.length === 0 ? <StateMessage>No partners published yet.</StateMessage>
        : (
          <div className="grid-cards">
            {items.map((friend) => {
              const hours = openingHours(friend);
              return (
                <article className="card" key={friend._id}>
                  <div className="card__body">
                    <div className="friend__logo">
                      {friend.imageUrl ? <img src={friend.imageUrl} alt={friend.title} loading="lazy" /> : <span>{friend.title}</span>}
                    </div>
                    <h2 className="card__title">{friend.title}</h2>
                    {hours ? <p className="friend__hours">{hours}</p> : null}

                    {friend.email ? (
                      <p className="friend__row">Email: <a href={`mailto:${friend.email}`}>{friend.email}</a></p>
                    ) : null}
                    {friend.address ? (
                      <p className="friend__row">
                        Address:{' '}
                        {friend.addressUrl
                          ? <a href={friend.addressUrl} target="_blank" rel="noreferrer noopener">{friend.address}</a>
                          : friend.address}
                      </p>
                    ) : null}
                    {friend.phone ? (
                      <p className="friend__row">Phone: <a href={`tel:${friend.phone.replace(/\s+/g, '')}`}>{friend.phone}</a></p>
                    ) : null}

                    <a className="learn-more" href={friend.url} target="_blank" rel="noreferrer noopener" style={{ marginTop: 14 }}>
                      Visit website
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
    </div>
  );
}
