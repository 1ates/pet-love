import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { addPet, fetchProfile, type AppDispatch, type RootState } from "../store";
import { api } from "../api";
import { Dropdown, Field, Modal } from "../../components/Common";
import styles from "./AddPet.module.css";

const imageRule = yup
  .string()
  .trim()
  .matches(/^https?:\/\/.+\.(png|jpe?g|gif|bmp|webp)(\?.*)?$/i, "Use an http(s) image URL (png, jpg, gif, bmp, webp)")
  .required("Image is required");

const schema = yup.object({
  title: yup.string().trim().min(2, "At least 2 characters").required("Title is required"),
  name: yup.string().trim().min(1, "Name is required").required("Name is required"),
  imgURL: imageRule,
  birthday: yup
    .string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date")
    .required("Birthday is required"),
  species: yup.string().required("Species is required"),
  sex: yup.string().oneOf(["unknown", "female", "male", "multiple"]).required("Sex is required"),
});

type Values = yup.InferType<typeof schema>;

const speciesOptions = [
  "dog",
  "cat",
  "monkey",
  "bird",
  "snake",
  "turtle",
  "lizard",
  "frog",
  "fish",
  "ants",
  "bees",
  "butterfly",
  "spider",
  "scorpion",
];
const sexOptions = ["unknown", "female", "male", "multiple"];

export function AddPet() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [serverError, setServerError] = useState("");
  const [confirmBack, setConfirmBack] = useState(false);

  const {
    register: field,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { sex: "unknown", species: "dog" },
  });

  const imgURL = watch("imgURL");
  const species = watch("species");

  const uploadFile = async (file: File) => {
    setUploadError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const { data } = await api.post<{ url: string }>("/uploads/image", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setValue("imgURL", data.url, { shouldValidate: true });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: Values) => {
    setServerError("");
    try {
      await dispatch(addPet(values)).unwrap();
      await dispatch(fetchProfile());
      navigate("/profile");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Could not save the pet.");
    }
  };

  return (
    <div className='page'>
      {!user ? (
        <p className='notice-box' className={styles.noticeBox}>
          You need to log in before adding a pet.
        </p>
      ) : null}

      <div className='pet-layout'>
        <div className='pet-photo' aria-hidden='true'>
          {imgURL ? <img src={imgURL} alt='' /> : <span>🐾</span>}
        </div>

        <form className='panel' onSubmit={handleSubmit(onSubmit)} noValidate>
          <h1 className='page-title'>Add my pet / Personal details</h1>
          <div className='pet-form'>
            <div>
              <span className='field__label'>Photo</span>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}>
                <input
                  className='input'
                  placeholder='https://…/pet.webp'
                  aria-invalid={Boolean(errors.imgURL)}
                  {...field("imgURL")}
                />
                <label className='btn btn--cream btn--sm' style={{ cursor: "pointer", whiteSpace: "nowrap" }}>
                  {uploading ? "…" : "Upload photo"}
                  <input
                    type='file'
                    accept='image/png,image/jpeg,image/webp,image/gif,image/bmp'
                    hidden
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) uploadFile(file);
                    }}
                  />
                </label>
              </div>
              {errors.imgURL ? (
                <span className='field-error' role='alert'>
                  {errors.imgURL.message}
                </span>
              ) : null}
              {uploadError ? (
                <span className='field-error' role='alert'>
                  {uploadError}
                </span>
              ) : null}
            </div>

            <Field label='Title' error={errors.title?.message}>
              <input className='input' aria-invalid={Boolean(errors.title)} {...field("title")} />
            </Field>

            <Field label="Pet's Name" error={errors.name?.message}>
              <input className='input' aria-invalid={Boolean(errors.name)} {...field("name")} />
            </Field>

            <div className='pet-form__pair'>
              <Field label='Birthday' error={errors.birthday?.message}>
                <input className='input' type='date' aria-invalid={Boolean(errors.birthday)} {...field("birthday")} />
              </Field>

              <Dropdown
                id='pet-species'
                label='Type of pet'
                value={species}
                options={speciesOptions.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))}
                onChange={(value) => setValue("species", value, { shouldValidate: true })}
              />
            </div>

            <fieldset className={styles.formSet}>
              <legend className='field__label' className={styles.petFormLabel}>
                Sex
              </legend>
              <div className='radios'>
                {sexOptions.map((value) => (
                  <label className='sort' key={value}>
                    <input type='radio' value={value} {...field("sex")} />
                    {value}
                  </label>
                ))}
              </div>
            </fieldset>

            {serverError ? (
              <p className='alert' role='alert'>
                {serverError}
              </p>
            ) : null}

            <div className='modal__actions modal__actions--row' className={styles.modalActions}>
              <button type='button' className='btn btn--ghost' onClick={() => setConfirmBack(true)}>
                Back
              </button>
              <button type='submit' className='btn btn--solid' disabled={isSubmitting || uploading}>
                {isSubmitting ? "Saving…" : "Submit"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {confirmBack ? (
        <Modal title='Leave this form?' onClose={() => setConfirmBack(false)}>
          <p className='modal__text'>Your changes will not be saved.</p>
          <div className='modal__actions modal__actions--row'>
            <button type='button' className='btn btn--ghost' onClick={() => setConfirmBack(false)}>
              Stay
            </button>
            <button type='button' className='btn btn--solid' onClick={() => navigate("/profile")}>
              Leave
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
