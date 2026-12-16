import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
import styles from './Profile.module.css';
  addFavorite,
  fetchProfile,
  logout,
  removePet,
  updateProfile,
  type AppDispatch,
  type Notice,
  type RootState,
} from "../store";
import { BinIcon, Field, Heart, Loader, Modal, StateMessage } from "../../components/Common";

const editSchema = yup.object({
  name: yup.string().trim().min(2, "At least 2 characters").optional(),
  email: yup.string().trim().email("Enter a valid email").optional(),
  phone: yup
    .string()
    .trim()
    .test("phone", "Format: +38XXXXXXXXXX", (value) => !value || /^\+38\d{10}$/.test(value))
    .optional(),
  avatar: yup
    .string()
    .trim()
    .test("avatar", "Enter a valid image URL", (value) => !value || /^https?:\/\/\S+$/i.test(value))
    .optional(),
});
type EditValues = yup.InferType<typeof editSchema>;

function toDisplayDate(value?: string) {
  if (!value) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : value;
}

function NoticeCard({ notice, onRemove }: { notice: Notice; onRemove?: () => void }) {
  return (
    <article className='card'>
      <div className='card__media'>
        {notice.imgURL || notice.imageUrl ? (
          <img src={notice.imgURL || notice.imageUrl} alt='' loading='lazy' />
        ) : (
          <span className='card__media--empty' aria-hidden='true'>
            🐾
          </span>
        )}
        <span className='tag'>{notice.category}</span>
      </div>
      <div className='card__body'>
        <div className='notice-head'>
          <h3 className='card__title'>{notice.title}</h3>
          <span className='notice-pop'>
            <Heart />
            {notice.popularity ?? 0}
          </span>
        </div>
        <div className='specs'>
          <div className='specs__cell'>
            <span className='specs__label'>Name</span>
            <span className='specs__value'>{notice.name}</span>
          </div>
          <div className='specs__cell'>
            <span className='specs__label'>Birthday</span>
            <span className='specs__value'>{toDisplayDate(notice.birthday)}</span>
          </div>
          <div className='specs__cell'>
            <span className='specs__label'>Sex</span>
            <span className='specs__value'>{notice.sex}</span>
          </div>
          <div className='specs__cell'>
            <span className='specs__label'>Species</span>
            <span className='specs__value'>{notice.species}</span>
          </div>
          <div className='specs__cell'>
            <span className='specs__label'>Category</span>
            <span className='specs__value'>{notice.category}</span>
          </div>
        </div>
        <p className='card__text'>{notice.comment}</p>
        <div className='card-foot'>
          {typeof notice.price === "number" ? <span className='price'>${notice.price}</span> : <span />}
          {onRemove ? (
            <button
              type='button'
              className='icon-button icon-button--bare'
              onClick={onRemove}
              aria-label={`Remove ${notice.title} from favorites`}
            >
              <BinIcon size={20} />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const profile = useSelector((state: RootState) => state.profile);
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [tab, setTab] = useState<"favorites" | "viewed">("favorites");
  const [editing, setEditing] = useState(false);
  const [pendingPet, setPendingPet] = useState<string | null>(null);

  const user = profile.user ?? authUser;

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  const {
    register: field,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditValues>({
    resolver: yupResolver(editSchema),
    values: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      avatar: user?.avatar ?? "",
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
    } catch {
      /* keep the modal open */
    }
  };

  if (profile.loading && !user)
    return (
      <div className='page'>
        <Loader label='Loading profile' />
      </div>
    );
  if (!user)
    return (
      <div className='page'>
        <StateMessage error>{profile.error || "Could not load your profile."}</StateMessage>
      </div>
    );

  const favorites = user.noticesFavorites ?? [];
  const viewed = user.noticesViewed ?? [];
  const pets = user.pets ?? [];

  const deletePet = async (id: string) => {
    setPendingPet(id);
    try {
      await dispatch(removePet(id)).unwrap();
    } finally {
      setPendingPet(null);
    }
  };

  return (
    <div className='page'>
      <div className='profile'>
        <div className='profile__side'>
          <section className='panel'>
            <div className='avatar-block'>
              <div className='avatar-upload'>
                {user.avatar ? (
                  <img src={user.avatar} alt='' />
                ) : (
                  <span aria-hidden='true'>{user.name.slice(0, 1).toUpperCase()}</span>
                )}
              </div>
              <button type='button' className='btn btn--cream btn--sm' onClick={() => setEditing(true)}>
                Upload photo
              </button>
            </div>

            <h2 className='section-title'>My information</h2>
            <p className='info-row'>
              Name: <b>{user.name}</b>
            </p>
            <p className='info-row'>
              Email: <b>{user.email}</b>
            </p>
            <p className='info-row'>
              Phone: <b>{user.phone || "—"}</b>
            </p>

            <button type='button' className='logout-link' onClick={() => dispatch(logout())}>
              Log out
            </button>
          </section>

          <section className='panel'>
            <div className='panel__head'>
              <h2 className='section-title' className={styles.profileSectionTitle}>
                My pets
              </h2>
              <Link className='btn btn--cream btn--sm' to='/add-pet'>
                Add pet +
              </Link>
            </div>

            {pets.length === 0 ? (
              <div className='empty'>
                <strong>No pets yet</strong>Use “Add pet” to publish your companion.
              </div>
            ) : (
              <div className='grid-cards'>
                {pets.map((pet) => (
                  <article className='card' key={pet._id}>
                    <div className='card__media'>
                      {pet.imgURL ? <img src={pet.imgURL} alt='' loading='lazy' /> : null}
                      <span className='tag'>{pet.species}</span>
                    </div>
                    <div className='card__body'>
                      <h3 className='card__title'>{pet.name}</h3>
                      <div className='specs'>
                        <div className='specs__cell'>
                          <span className='specs__label'>Name</span>
                          <span className='specs__value'>{pet.name}</span>
                        </div>
                        <div className='specs__cell'>
                          <span className='specs__label'>Birthday</span>
                          <span className='specs__value'>{toDisplayDate(pet.birthday)}</span>
                        </div>
                        <div className='specs__cell'>
                          <span className='specs__label'>Sex</span>
                          <span className='specs__value'>{pet.sex}</span>
                        </div>
                        <div className='specs__cell'>
                          <span className='specs__label'>Species</span>
                          <span className='specs__value'>{pet.species}</span>
                        </div>
                        <div className='specs__cell'>
                          <span className='specs__label'>Title</span>
                          <span className='specs__value'>{pet.title}</span>
                        </div>
                      </div>
                      <div className='card-foot'>
                        <span />
                        <button
                          type='button'
                          className='icon-button icon-button--bare'
                          disabled={pendingPet === pet._id}
                          onClick={() => deletePet(pet._id)}
                          aria-label={`Delete ${pet.name}`}
                        >
                          <BinIcon size={20} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className='profile__main'>
          <section className='panel'>
            <div className='tabs' role='tablist' aria-label='Notices'>
              <button
                type='button'
                role='tab'
                aria-selected={tab === "favorites"}
                className={`tab${tab === "favorites" ? " is-active" : ""}`}
                onClick={() => setTab("favorites")}
              >
                My favorite pets
              </button>
              <button
                type='button'
                role='tab'
                aria-selected={tab === "viewed"}
                className={`tab${tab === "viewed" ? " is-active" : ""}`}
                onClick={() => setTab("viewed")}
              >
                Viewed
              </button>
            </div>

            {tab === "favorites" ? (
              favorites.length === 0 ? (
                <div className='empty'>
                  <strong>Oops, looks like there aren&apos;t any furries on our adorable page yet.</strong>
                  Do not worry! View your pets on the{" "}
                  <Link to='/notices' style={{ textDecoration: "underline" }}>
                    “find your favorite pet”
                  </Link>{" "}
                  page and add them to your favorites.
                </div>
              ) : (
                <div className='grid-cards'>
                  {favorites.map((notice) => (
                    <NoticeCard
                      key={notice._id}
                      notice={notice}
                      onRemove={() => dispatch(addFavorite({ id: notice._id, active: true }))}
                    />
                  ))}
                </div>
              )
            ) : viewed.length === 0 ? (
              <div className='empty'>
                <strong>No viewed notices yet</strong>
                Open a notice with “Learn more” and it will appear here.
              </div>
            ) : (
              <div className='grid-cards'>
                {viewed.map((notice) => (
                  <NoticeCard key={notice._id} notice={notice} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {editing ? (
        <Modal title='Edit information' onClose={() => setEditing(false)}>
          <form className='auth__form' onSubmit={handleSubmit(saveProfile)} noValidate>
            <Field label='Name' error={errors.name?.message}>
              <input className='input' {...field("name")} />
            </Field>
            <Field label='Email' error={errors.email?.message}>
              <input className='input' type='email' {...field("email")} />
            </Field>
            <Field label='Phone' error={errors.phone?.message}>
              <input className='input' placeholder='+380000000000' {...field("phone")} />
            </Field>
            <Field label='Avatar URL' error={errors.avatar?.message}>
              <input className='input' placeholder='https://…' {...field("avatar")} />
            </Field>

            <div className='modal__actions modal__actions--row'>
              <button type='button' className='btn btn--ghost' onClick={() => setEditing(false)}>
                Back
              </button>
              <button type='submit' className='btn btn--solid' disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Submit"}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
