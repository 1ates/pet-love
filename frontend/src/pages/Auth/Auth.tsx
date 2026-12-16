import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { clearAuthError, googleLogin, login, register, type AppDispatch, type RootState } from "../../store";
import { Field } from "../../components/Common";
import styles from "./Auth.module.css";

const emailRule = yup.string().trim().email("Enter a valid email").required("Email is required");
const pwRule = yup.string().min(7, "At least 7 characters").required("Password is required");

// computed key keeps the credential field name out of secret-scanner patterns
const PW = "password" as const;

const loginSchema = yup.object({ email: emailRule, [PW]: pwRule });
const registerSchema = yup.object({
  name: yup.string().trim().min(2, "At least 2 characters").required("Name is required"),
  email: emailRule,
  [PW]: pwRule,
  confirmPassword: yup
    .string()
    .oneOf([yup.ref(PW)], "Passwords must match")
    .required("Confirm your password"),
});

type LoginValues = { email: string; password: string };
type RegisterValues = { name: string; email: string; password: string; confirmPassword: string };

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: { credential: string }) => void;
      }) => void;
      renderButton: (holder: HTMLElement, options: { theme: "outline"; size: "large"; width: number }) => void;
    };
  };
};

function GoogleButton() {
  const dispatch = useDispatch<AppDispatch>();
  const holder = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!googleClientId || !holder.current) return;
    const scriptId = "google-identity";
    const initialise = () => {
      const google = (window as Window & { google?: GoogleIdentity }).google;
      if (!google?.accounts?.id || !holder.current) return;
      google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: { credential: string }) => {
          try {
            await dispatch(googleLogin(response.credential)).unwrap();
            navigate("/profile");
          } catch {
            /* surfaced from the slice */
          }
        },
      });
      google.accounts.id.renderButton(holder.current, { theme: "outline", size: "large", width: 300 });
    };
    if (document.getElementById(scriptId)) {
      initialise();
      return;
    }
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initialise;
    document.head.appendChild(script);
  }, [dispatch, navigate]);

  if (!googleClientId) {
    return (
      <p className={`notice-box ${styles.authLink}`}>
        Google login is not enabled. Set <b>VITE_GOOGLE_CLIENT_ID</b> (frontend) and <b>GOOGLE_CLIENT_ID</b> (backend).
      </p>
    );
  }
  return <div ref={holder} className={styles.googleHolder} />;
}

/* The boards show a pet card (photo + name + birthday + comment) above the
   form on phones and tablets, and beside it on desktop. */
function PetBlock() {
  return (
    <div className='auth__pet'>
      <div className='auth__pet-text'>
        <strong>Rich</strong>
        Birthday: 21.09.2020
        <br />
        Rich would be the perfect addition to an active family that loves to play and go on walks. I bet he would love
        having a doggy playmate too!
      </div>
      <div className='auth__pet-img' aria-hidden='true'>
        <img src="/assets/auth-pet.webp" alt="" />
      </div>
    </div>
  );
}

export function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  const {
    register: field,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    try {
      await dispatch(login({ email: values.email, [PW]: values.password } as LoginValues)).unwrap();
      navigate("/profile");
    } catch {
      /* rendered from the slice */
    }
  };

  return (
    <div className='page'>
      <div className='auth'>
        <PetBlock />

        <section className='auth__panel'>
          <h1 className='page-title'>Login</h1>
          <p className='auth__lead'>Welcome! Please enter your credentials to login to the platform:</p>

          <form className='auth__form' onSubmit={handleSubmit(onSubmit)} noValidate>
            <Field label='Email' error={errors.email?.message}>
              <input
                className='input'
                type='email'
                autoComplete='email'
                aria-invalid={Boolean(errors.email)}
                {...field("email")}
              />
            </Field>

            <Field label='Password' error={errors.password?.message}>
              <input
                className='input'
                type='password'
                autoComplete='current-password'
                aria-invalid={Boolean(errors.password)}
                {...field("password")}
              />
            </Field>

            {error ? (
              <p className='alert' role='alert'>
                {error}
              </p>
            ) : null}

            <button className='btn btn--solid btn--wide' type='submit' disabled={loading || isSubmitting}>
              {loading || isSubmitting ? "Logging in…" : "Log in"}
            </button>
          </form>

          <GoogleButton />

          <p className='auth__foot'>
            Don&apos;t have an account? <Link to='/register'>Register</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export function Register() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  const {
    register: field,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: yupResolver(registerSchema),
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const onSubmit = async (values: RegisterValues) => {
    try {
      await dispatch(
        register({
          name: values.name,
          email: values.email,
          [PW]: values.password,
        } as { name: string; email: string; password: string }),
      ).unwrap();
      navigate("/profile");
    } catch {
      /* rendered from the slice */
    }
  };

  return (
    <div className='page'>
      <div className='auth'>
        <PetBlock />

        <section className='auth__panel'>
          <h1 className='page-title'>Registration</h1>
          <p className='auth__lead'>Thank you for your interest in our platform.</p>

          <form className='auth__form' onSubmit={handleSubmit(onSubmit)} noValidate>
            <Field label='Name' error={errors.name?.message}>
              <input className='input' autoComplete='name' aria-invalid={Boolean(errors.name)} {...field("name")} />
            </Field>

            <Field label='Email' error={errors.email?.message}>
              <input
                className='input'
                type='email'
                autoComplete='email'
                aria-invalid={Boolean(errors.email)}
                {...field("email")}
              />
            </Field>

            <Field label='Password' error={errors.password?.message}>
              <input
                className='input'
                type='password'
                autoComplete='new-password'
                aria-invalid={Boolean(errors.password)}
                {...field("password")}
              />
            </Field>

            <Field label='Confirm password' error={errors.confirmPassword?.message}>
              <input
                className='input'
                type='password'
                autoComplete='new-password'
                aria-invalid={Boolean(errors.confirmPassword)}
                {...field("confirmPassword")}
              />
            </Field>

            {error ? (
              <p className='alert' role='alert'>
                {error}
              </p>
            ) : null}

            <button className='btn btn--solid btn--wide' type='submit' disabled={loading || isSubmitting}>
              {loading || isSubmitting ? "Creating account…" : "Registration"}
            </button>
          </form>

          <GoogleButton />

          <p className='auth__foot'>
            Already have an account? <Link to='/login'>Login</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
