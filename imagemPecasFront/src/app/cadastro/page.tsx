"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { AuthField, AuthLayout, useNotification } from "@/components";
import { useAuth } from "@/resources/user/authentication.service";

interface CadastroForm {
  email: string;
  name: string;
  password: string;
  passwordMatch: string;
}

// CSU01 - E1: e-mail mal formatado, senha com menos de 8 caracteres (RN02) ou senhas diferentes
const validationScheme = Yup.object().shape({
  email: Yup.string().trim().required("Informe o e-mail.").email("E-mail inválido."),
  name: Yup.string().trim().required("Informe o nome.").max(150, "Nome muito longo."),
  password: Yup.string().required("Informe a senha.").min(8, "A senha deve ter no mínimo 8 caracteres."),
  passwordMatch: Yup.string()
    .required("Confirme a senha.")
    .oneOf([Yup.ref("password")], "As senhas não coincidem."),
});

// CSU01 - Cadastrar-se
export default function CadastroPage() {
  const [loading, setLoading] = useState<boolean>(false);
  const auth = useAuth();
  const notification = useNotification();
  const router = useRouter();

  const formik = useFormik<CadastroForm>({
    initialValues: { email: "", name: "", password: "", passwordMatch: "" },
    validationSchema: validationScheme,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        await auth.save({ name: values.name.trim(), email: values.email.trim(), password: values.password });
        notification.notify("Conta criada. Agora é só entrar.", "success");
        router.push("/login");
      } catch (error) {
        notification.notify((error as Error).message, "error");
      } finally {
        setLoading(false);
      }
    },
  });

  const fieldError = (field: keyof CadastroForm) => (formik.touched[field] && formik.errors[field]) || undefined;

  const input = (field: keyof CadastroForm, type: string, placeholder: string, autoComplete: string) => (
    <input
      id={field}
      name={field}
      type={type}
      placeholder={placeholder}
      autoComplete={autoComplete}
      value={formik.values[field]}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      className="field"
    />
  );

  return (
    <AuthLayout
      title="Criar conta"
      subtitle="Leva menos de um minuto. Depois é só entrar e começar a registrar."
      footer={
        // A1: cancelar volta ao login sem gravar
        <>
          Já tem conta?{" "}
          <Link href="/login" className="font-semibold text-ink underline decoration-bin decoration-[3px] underline-offset-4 hover:decoration-ink">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthField id="name" label="Nome" error={fieldError("name")}>
          {input("name", "text", "Como você quer ser chamado", "name")}
        </AuthField>
        <AuthField id="email" label="E-mail" error={fieldError("email")}>
          {input("email", "email", "voce@exemplo.com", "email")}
        </AuthField>
        <AuthField id="password" label="Senha" hint="Use no mínimo 8 caracteres." error={fieldError("password")}>
          {input("password", "password", "Crie uma senha", "new-password")}
        </AuthField>
        <AuthField id="passwordMatch" label="Confirme a senha" error={fieldError("passwordMatch")}>
          {input("passwordMatch", "password", "Repita a senha", "new-password")}
        </AuthField>

        <button type="submit" className="btn-primary mt-3 w-full py-3.5 text-xl" disabled={loading}>
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
      </form>
    </AuthLayout>
  );
}
