"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { AuthField, AuthLayout, EyeIcon, EyeOffIcon, useNotification } from "@/components";
import { notifyAuthChange, useUserSession } from "@/hooks/useUserSession";
import { useAuth } from "@/resources/user/authentication.service";

interface LoginForm {
  email: string;
  password: string;
}

const validationScheme = Yup.object().shape({
  email: Yup.string().trim().required("Informe o e-mail.").email("E-mail inválido."),
  password: Yup.string().required("Informe a senha."),
});

// CSU02 - Autenticar-se
export default function LoginPage() {
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const auth = useAuth();
  const notification = useNotification();
  const router = useRouter();
  const { ready, valid } = useUserSession();

  useEffect(() => {
    if (ready && valid) {
      router.replace("/galeria");
    }
  }, [ready, valid, router]);

  const formik = useFormik<LoginForm>({
    initialValues: { email: "", password: "" },
    validationSchema: validationScheme,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const accessToken = await auth.authenticate({ email: values.email.trim(), password: values.password });
        auth.initSession(accessToken);
        notifyAuthChange();
        router.push("/galeria");
      } catch (error) {
        notification.notify((error as Error).message, "error");
      } finally {
        setLoading(false);
      }
    },
  });

  const fieldError = (field: keyof LoginForm) => (formik.touched[field] && formik.errors[field]) || undefined;

  return (
    <AuthLayout
      title="Entrar"
      subtitle="Acesse sua conta para ver e registrar suas peças."
      footer={
        <>
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-semibold text-ink underline decoration-bin decoration-[3px] underline-offset-4 hover:decoration-ink">
            Criar conta
          </Link>
        </>
      }
    >
      <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthField id="email" label="E-mail" error={fieldError("email")}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="field"
          />
        </AuthField>

        <AuthField id="password" label="Senha" error={fieldError("password")}>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Sua senha"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="field pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-2 text-gauge transition hover:text-ink"
            >
              {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
        </AuthField>

        <button type="submit" className="btn-primary mt-3 w-full py-3.5 text-xl" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </AuthLayout>
  );
}
