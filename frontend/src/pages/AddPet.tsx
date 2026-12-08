import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { addPet, fetchProfile, type AppDispatch, type RootState } from '../store';
import { api } from '../api';
import { Field, Modal } from '../ui';

const imageRule = yup.string().trim()
  .matches(/^https?:\/\/.+\.(png|jpe?g|gif|bmp|webp)(\?.*)?$/i, 'Use an http(s) image URL (png, jpg, gif, bmp, webp)')
  .required('Image is required');

const schema = yup.object({
  title: yup.string().trim().min(2, 'At least 2 characters').required('Title is required'),
  name: yup.string().trim().min(1, 'Name is required').required('Name is required'),
  imgURL: imageRule,
  birthday: yup.string().matches(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').required('Birthday is required'),
  species: yup.string().required('Species is required'),
  sex: yup.string().oneOf(['unknown', 'female', 'male', 'multiple']).required('Sex is required'),
});

type Values = yup.InferType<typeof schema>;

const speciesOptions = ['dog', 'cat', 'monkey', 'bird', 'snake', 'turtle', 'lizard', 'frog', 'fish', 'ants', 'bees', 'butterfly', 'spider', 'scorpion'];
const sexOptions = ['unknown', 'female', 'male', 'multiple'];

export function AddPet() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.user);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [serverError, setServerError] = useState('');
  const [confirmBack, setConfirmBack] = useState(false);

  const { register: field, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { sex: 'unknown', species: 'dog' },
  });

  const imgURL = watch('imgURL');

  const uploadFile = async (file: File) => {
    setUploadError('');
    setUploading(true);
    try {
      const body = new FormData();
      body.append('image', file);
      const { data } = await api.post<{ url: string }>('/uploads/image', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setValue('imgURL', data.url, { shouldValidate: true });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: Values) => {
    setServerError('');
    try {
      await dispatch(addPet(values)).unwrap();
      await dispatch(fetchProfile());
      navigate('/profile');
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save the pet.');
    }
  };

  return (
    <div className="page">
      <h1 className="page-title">Add my pet / Personal details</h1>

      {!token ? <p className="notice-box">You need to log in before adding a pet.</p> : null}

      <form className="panel" style={{ maxWidth: 760 }} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="field">
            <span className="field__label">Upload photo</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <label className="btn btn--cream" style={{ cursor: 'pointer' }}>
                {uploading ? 'Uploading…' : 'Choose file'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) uploadFile(file);
                  }}
                />
              </label>
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>or paste a link below</span>
            </div>
            {uploadError ? <span className="field-error" role="alert">{uploadError}</span> : null}
          </div>

          <Field label="Enter URL" error={errors.imgURL?.message}>
            <input className="input" placeholder="https://…/pet.webp" aria-invalid={Boolean(errors.imgURL)} {...field('imgURL')} />
          </Field>

          {imgURL ? (
            <img src={imgURL} alt="" style={{ width: 160, height: 120, objectFit: 'cover', borderRadius: 16 }} />
          ) : null}

          <Field label="Title" error={errors.title?.message}>
            <input className="input" aria-invalid={Boolean(errors.title)} {...field('title')} />
          </Field>

          <Field label="Pet's name" error={errors.name?.message}>
            <input className="input" aria-invalid={Boolean(errors.name)} {...field('name')} />
          </Field>

          <Field label="Birthday" error={errors.birthday?.message}>
            <input className="input" type="date" aria-invalid={Boolean(errors.birthday)} {...field('birthday')} />
          </Field>

          <div className="field">
            <label className="field__label" htmlFor="pet-species">Type of pet</label>
            <select id="pet-species" className="select" {...field('species')}>
              {speciesOptions.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>

          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field__label" style={{ marginBottom: 6 }}>Sex</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {sexOptions.map((value) => (
                <label className="sort" key={value}>
                  <input type="radio" value={value} {...field('sex')} />
                  {value}
                </label>
              ))}
            </div>
          </fieldset>

          {serverError ? <p className="alert" role="alert">{serverError}</p> : null}

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmBack(true)}>Back</button>
            <button type="submit" className="btn btn--solid" style={{ flex: 1 }} disabled={isSubmitting || uploading}>
              {isSubmitting ? 'Saving…' : 'Submit'}
            </button>
          </div>
        </div>
      </form>

      {confirmBack && (
        <Modal title="Leave this form?" onClose={() => setConfirmBack(false)}>
          <p>Your changes will not be saved.</p>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmBack(false)}>Stay</button>
            <button type="button" className="btn btn--solid" onClick={() => navigate('/profile')}>Leave</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
