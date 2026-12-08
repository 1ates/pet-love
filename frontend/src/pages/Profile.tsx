import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  addFavorite, fetchProfile, logout, removePet, updateProfile,
  type AppDispatch, type Notice, type RootState,
} from '../store';
import { BinIcon, Field, Heart, Loader, Modal, StateMessage } from '../ui';

const editSchema = yup.object({
  name: yup.string().trim().min(2, 'At least 2 characters').optional(),
  email: yup.string().trim().email('Enter a valid email').optional(),
  phone: yup.string().trim()
    .test('phone', 'Format: +38XXXXXXXXXX', (value) => !value || /^\+38\d{10}$/.test(value))
    .optional(),
  avatar: yup.string().trim()
    .test('avatar', 'Enter a valid image URL', (value) => !value || /^https?:\/\/\S+$/i.test(value))
    .optional(),
});
type EditValues = yup.InferType<typeof editSchema>;

function NoticeMini({ notice, onRemove }: { notice: Notice; onRemove?: () => void }) {
  return (
    <article className="card">
      <div className="card__media" style={{ aspectRatio: '16 / 10' }}>
        {notice.imgURL || notice.imageUrl
          ? <img src={notice.imgURL || notice.imageUrl} alt="" loading="lazy" />
          : <div style={{ height: '100%', display: 'grid', placeItems: 'center' }} aria-hidden="true">🐾</div>}
        <span className="tag">{notice.category}</span>
      </div>
      <div className="card__body">
        <h3 className="card__title">{notice.title}</h3>
        <p className="card__text">{notice.comment}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
          {typeof notice.price === 'number' ? <span className="price">${notice.price}</span> : <span />}
          {onRemove ? (
            <button type="button" className="icon-button" onClick={onRemove} aria-label={`Remove ${notice.title} from favorites`}>
              <BinIcon />
            </button>
          ) : <Heart />}
        </div>
      </div>
    </article>
  );
}

export function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const profile = useSelector((state: RootState) => state.profile);
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [tab, setTab] = useState<'favorites' | 'viewed'>('favorites');
  const [editing, setEditing] = useState(false);
  const [pendingPet, setPendingPet] = useState<string | null>(null);

  const user = profile.user ?? authUser;

  useEffect(() => { dispatch(fetchProfile()); }, [dispatch]);

  const { register: field, handleSubmit, formState: { errors, isSubmitting } } = useForm<EditValues>({
    resolver: yupResolver(editSchema),
    values: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      avatar: user?.avatar ?? '',
    },
  });

  const saveProfile = async (values: EditValues) => {
    const payload: Record<string, string> = {};
    if (values.name) payload.name = values.name;
    if (values.email) payload.email = values.email;
    if (values.phone) payload.phone = values.phone;
    if (values.avatar) payload.avatar = values.avatar;
    try {
      await dispatch(updateProfile(payload)).unwrap();
      setEditing(false);
    } catch { /* keep the modal open; the API message is not exposed here */ }
  };

  if (profile.loading && !user) return <div className="page"><Loader label="Loading profile" /></div>;
  if (!user) return <div className="page"><StateMessage error>{profile.error || 'Could not load your profile.'}</StateMessage></div>;

  const favorites = user.noticesFavorites ?? [];
  const viewed = user.noticesViewed ?? [];
  const pets = user.pets ?? [];

  const removeFavorite = (notice: Notice) => {
    dispatch(addFavorite({ id: notice._id, active: true }));
  };

  const deletePet = async (id: string) => {
    setPendingPet(id);
    try { await dispatch(removePet(id)).unwrap(); } finally { setPendingPet(null); }
  };

  return (
    <div className="page">
      <h1 className="page-title">Profile</h1>

      <div className="profile">
        <aside className="panel">
          <div className="avatar-upload">
            {user.avatar
              ? <img src={user.avatar} alt="" />
              : <span aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>}
          </div>
          <button type="button" className="btn btn--ghost" style={{ marginBottom: 18 }} onClick={() => setEditing(true)}>
            Upload photo
          </button>

          <h2 className="section-title" style={{ fontSize: 18 }}>My information</h2>
          <p className="info-row">Name: <b>{user.name}</b></p>
          <p className="info-row">Email: <b>{user.email}</b></p>
          <p className="info-row">Phone: <b>{user.phone || '—'}</b></p>

          <button type="button" className="btn btn--cream btn--wide" style={{ marginTop: 16 }} onClick={() => setEditing(true)}>
            Edit information
          </button>
          <button type="button" className="link-upper" style={{ marginTop: 18 }} onClick={() => dispatch(logout())}>
            Log out
          </button>
        </aside>

        <div style={{ display: 'grid', gap: 24 }}>
          <section className="panel">
            <div className="tabs" role="tablist" aria-label="Notices">
              <button type="button" role="tab" aria-selected={tab === 'favorites'}
                className={`tab${tab === 'favorites' ? ' is-active' : ''}`} onClick={() => setTab('favorites')}>
                My favorite pets
              </button>
              <button type="button" role="tab" aria-selected={tab === 'viewed'}
                className={`tab${tab === 'viewed' ? ' is-active' : ''}`} onClick={() => setTab('viewed')}>
                Viewed
              </button>
            </div>

            {tab === 'favorites' ? (
              favorites.length === 0
                ? (
                  <div className="empty">
                    <strong>Oops, looks like there aren&apos;t any furries on our adorable page yet.</strong>
                    Do not worry! View your pets on the <Link to="/notices" style={{ textDecoration: 'underline' }}>find your favorite pet</Link> page.
                  </div>
                )
                : (
                  <div className="grid-cards">
                    {favorites.map((notice) => (
                      <NoticeMini key={notice._id} notice={notice} onRemove={() => removeFavorite(notice)} />
                    ))}
                  </div>
                )
            ) : (
              viewed.length === 0
                ? <div className="empty"><strong>No viewed notices yet.</strong>Open a notice with “Learn more” and it will appear here.</div>
                : (
                  <div className="grid-cards">
                    {viewed.map((notice) => <NoticeMini key={notice._id} notice={notice} />)}
                  </div>
                )
            )}
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2 className="section-title" style={{ margin: 0, fontSize: 20 }}>My pets</h2>
              <Link className="btn btn--cream" to="/add-pet">Add pet +</Link>
            </div>

            {pets.length === 0
              ? <div className="empty"><strong>You have not added a pet yet.</strong>Use “Add pet” to publish your companion.</div>
              : (
                <div className="grid-cards">
                  {pets.map((pet) => (
                    <article className="card" key={pet._id}>
                      <div className="card__media" style={{ aspectRatio: '16 / 10' }}>
                        {pet.imgURL ? <img src={pet.imgURL} alt="" loading="lazy" /> : null}
                      </div>
                      <div className="card__body">
                        <h3 className="card__title">{pet.name}</h3>
                        <p className="card__text">{pet.title}</p>
                        <div className="specs">
                          <div className="specs__cell"><span className="specs__label">Birthday</span><span className="specs__value">{pet.birthday}</span></div>
                          <div className="specs__cell"><span className="specs__label">Sex</span><span className="specs__value">{pet.sex}</span></div>
                          <div className="specs__cell"><span className="specs__label">Species</span><span className="specs__value">{pet.species}</span></div>
                        </div>
                        <button type="button" className="icon-button" style={{ marginTop: 'auto' }}
                          disabled={pendingPet === pet._id} onClick={() => deletePet(pet._id)}
                          aria-label={`Delete ${pet.name}`}>
                          <BinIcon />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
          </section>
        </div>
      </div>

      {editing && (
        <Modal title="Edit information" onClose={() => setEditing(false)}>
          <form className="auth__form" onSubmit={handleSubmit(saveProfile)} noValidate>
            <Field label="Name" error={errors.name?.message}>
              <input className="input" {...field('name')} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input className="input" type="email" {...field('email')} />
            </Field>
            <Field label="Phone" error={errors.phone?.message}>
              <input className="input" placeholder="+380000000000" {...field('phone')} />
            </Field>
            <Field label="Avatar URL" error={errors.avatar?.message}>
              <input className="input" placeholder="https://…" {...field('avatar')} />
            </Field>

            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(false)}>Back</button>
              <button type="submit" className="btn btn--solid" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Submit'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
