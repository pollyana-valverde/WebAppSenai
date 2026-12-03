"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { notifyAuthChange } from "@/hooks/useUserSession";
import { SessionExpiredError } from "@/resources/api";
import { useImageService } from "@/resources/image/image.service";
import { useAuth } from "@/resources/user/authentication.service";
import { AuthField } from "./AuthField";
import { CloseIcon, UploadIcon } from "./icons";
import { useNotification } from "./notification";
import { RenderIf } from "./Template";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // RN03
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/gif"]; // RN04

interface FormProps {
  name: string;
  tags: string;
  file: File | null;
}

const formScheme: FormProps = { name: "", tags: "", file: null };

// RF07 / RN03 / RN04 / RN05: validação antes do envio
const formValidationScheme = Yup.object().shape({
  name: Yup.string().trim().required("Dê um nome à peça.").max(50, "O nome deve ter no máximo 50 caracteres."),
  tags: Yup.string().trim().required("Informe ao menos uma tag.").max(50, "As tags devem ter no máximo 50 caracteres."),
  file: Yup.mixed<File>()
    .required("Escolha uma imagem da peça.")
    .test("type", "Use uma imagem PNG, JPEG ou GIF.", (file) => !!file && ACCEPTED_TYPES.includes(file.type))
    .test("size", "A imagem deve ter no máximo 4 MB.", (file) => !!file && file.size <= MAX_FILE_SIZE),
});

interface NovaImagemModalProps {
  onClose: () => void;
  onSaved: () => void;
}

// CSU04 - Publicar Imagem (painel lateral sobre a galeria)
export const NovaImagemModal: React.FC<NovaImagemModalProps> = ({ onClose, onSaved }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string>();
  const [dragging, setDragging] = useState<boolean>(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const service = useImageService();
  const auth = useAuth();
  const notification = useNotification();
  const router = useRouter();

  const formik = useFormik<FormProps>({
    initialValues: formScheme,
    validationSchema: formValidationScheme,
    onSubmit: handleSubmit,
  });

  // fecha com ESC, trava a rolagem da página e leva o foco para o painel
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstFieldRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  async function handleSubmit(dados: FormProps) {
    setLoading(true);

    const formData = new FormData();
    formData.append("file", dados.file as File);
    formData.append("name", dados.name.trim());
    formData.append("tags", dados.tags.trim());

    try {
      await service.salvar(formData);
      notification.notify("Peça publicada na galeria.", "success");
      formik.resetForm();
      changePreview(undefined);
      onSaved();
    } catch (error) {
      if (error instanceof SessionExpiredError) {
        auth.invalidateSession();
        notifyAuthChange();
        notification.notify(error.message, "warning");
        router.push("/login");
        return;
      }
      notification.notify((error as Error).message || "Erro ao publicar a imagem.", "error");
    } finally {
      setLoading(false);
    }
  }

  function changePreview(url: string | undefined) {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(url);
  }

  function selectFile(file: File | undefined) {
    if (!file) return;
    formik.setFieldValue("file", file);
    formik.setFieldTouched("file", true, false);
    changePreview(ACCEPTED_TYPES.includes(file.type) ? URL.createObjectURL(file) : undefined);
  }

  const fieldError = (field: keyof FormProps) =>
    formik.touched[field] && formik.errors[field] ? (formik.errors[field] as string) : undefined;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/45" onClick={onClose}>
      <form
        onSubmit={formik.handleSubmit}
        noValidate
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="nova-peca-titulo"
        className="flex h-full w-full max-w-md animate-drawer-in flex-col border-l-[3px] border-ink bg-chapa"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 id="nova-peca-titulo" className="font-display text-3xl font-extrabold leading-none">
            Nova peça
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-md p-2 text-gauge transition hover:bg-ink/5 hover:text-ink">
            <CloseIcon />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-6">
          {/* área da imagem: clique ou arraste */}
          <div>
            <span className="field-label">Foto</span>
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                selectFile(event.dataTransfer.files?.[0]);
              }}
              className={`group relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-[2.5px] border-dashed text-center transition focus-within:ring-4 focus-within:ring-bin/40 ${
                dragging ? "border-ink bg-bin/25" : "border-gauge/50 bg-white hover:border-ink"
              }`}
            >
              <RenderIf condition={!!imagePreview}>
                <img src={imagePreview} alt="Pré-visualização da peça" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute bottom-3 rounded-md bg-ink px-3 py-1.5 text-sm font-semibold text-chapa">Trocar foto</span>
              </RenderIf>
              <RenderIf condition={!imagePreview}>
                <UploadIcon className="h-9 w-9 text-gauge transition group-hover:text-ink" />
                <span className="mt-3 font-semibold">Arraste a foto aqui ou clique para escolher</span>
                <span className="mt-1 text-sm text-gauge">PNG, JPEG ou GIF, até 4 MB</span>
              </RenderIf>
              <input
                type="file"
                accept="image/png,image/jpeg,image/gif"
                aria-label="Escolher foto da peça"
                className="sr-only"
                onChange={(event) => {
                  selectFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            <RenderIf condition={!!fieldError("file")}>
              <p className="field-error" role="alert">
                {fieldError("file")}
              </p>
            </RenderIf>
          </div>

          <AuthField id="name" label="Nome da peça" error={fieldError("name")}>
            <input
              ref={firstFieldRef}
              id="name"
              name="name"
              type="text"
              maxLength={50}
              placeholder="Ex.: Rolamento 6204"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="field"
            />
          </AuthField>

          <AuthField id="tags" label="Tags" hint="Separe as tags por vírgula." error={fieldError("tags")}>
            <input
              id="tags"
              name="tags"
              type="text"
              maxLength={50}
              placeholder="Ex.: rolamento, aço, motor"
              value={formik.values.tags}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="field"
            />
          </AuthField>
        </div>

        <div className="flex gap-3 border-t border-line px-6 py-5">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex-[2] py-3.5">
            {loading ? "Publicando..." : "Publicar peça"}
          </button>
        </div>
      </form>
    </div>
  );
};
