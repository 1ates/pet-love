import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchFriends, type AppDispatch, type Friend, type RootState } from "../store";
import { Loader, StateMessage } from "../../components/UI/UI";
import styles from './Friends.module.css';

function openingHours(friend: Friend) {
  const open = (friend.workDays ?? []).filter((day) => day.isOpen);
  if (open.length === 0) return null;
  if (open.every((day) => !day.from && !day.to)) return "Day and night";
  const ranges = Array.from(
    new Set(open.map((day) => (day.from && day.to ? `${day.from}-${day.to}` : "Day and night"))),
  );
  return ranges.slice(0, 2).join(", ");
}

export function Friends() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, error } = useSelector((state: RootState) => state.friends);

  useEffect(() => {
    dispatch(fetchFriends());
  }, [dispatch]);

  return (
    <div className='page'>
      <h1 className='page-title'>Our friends</h1>

      {loading ? (
        <Loader label='Loading partners' />
      ) : error ? (
        <StateMessage error>{error}</StateMessage>
      ) : items.length === 0 ? (
        <StateMessage>No partners published yet.</StateMessage>
      ) : (
        <div className='friends-grid'>
          {items.map((friend) => {
            const hours = openingHours(friend);
            return (
              <article className='friend-card' key={friend._id}>
                <div className='friend-card__logo'>
                  {friend.imageUrl ? (
                    <img src={friend.imageUrl} alt={friend.title} loading='lazy' />
                  ) : (
                    <span>{friend.title}</span>
                  )}
                </div>

                <h2 className='friend-card__name'>{friend.title}</h2>
                {hours ? <p className='friend-card__hours'>{hours}</p> : null}
                {friend.email ? (
                  <p className='friend-card__row'>
                    Email: <a href={`mailto:${friend.email}`}>{friend.email}</a>
                  </p>
                ) : null}
                {friend.address ? (
                  <p className='friend-card__row'>
                    Address:{" "}
                    {friend.addressUrl ? (
                      <a href={friend.addressUrl} target='_blank' rel='noreferrer noopener'>
                        {friend.address}
                      </a>
                    ) : (
                      friend.address
                    )}
                  </p>
                ) : null}
                {friend.phone ? (
                  <p className='friend-card__row'>
                    Phone: <a href={`tel:${friend.phone.replace(/\s+/g, "")}`}>{friend.phone}</a>
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
