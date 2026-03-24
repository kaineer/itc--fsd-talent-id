import classes from "./LoginPage.module.css";
import { useAuthentication } from "@/shared/hooks/use-authentication";
import { useRef, type SubmitEvent } from "react";

export const LoginPage = () => {
  const nameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const { login } = useAuthentication();

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const username = nameRef.current?.value || "";
    const password = passwordRef.current?.value || "";

    await login(username, password);
  };

  // NOTE: так быть, понятное дело, не должно
  return (
    <div className={classes.container}>
      <form className={classes.form} onSubmit={handleSubmit}>
        <h1 className={classes.header}>Авторизация</h1>
        <input className={classes.input} ref={nameRef} />
        <input className={classes.input} ref={passwordRef} type="password" />
        <button className={classes.button} type="submit">
          Войти
        </button>
      </form>
    </div>
  );
};
