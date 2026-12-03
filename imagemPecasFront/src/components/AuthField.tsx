import { RenderIf } from "./Template";

interface AuthFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

// Campo de formulário: rótulo, input e mensagem de erro (ou dica, quando não há erro)
export const AuthField: React.FC<AuthFieldProps> = ({ id, label, hint, error, children }) => (
  <div>
    <label htmlFor={id} className="field-label">
      {label}
    </label>
    {children}
    <RenderIf condition={!!error}>
      <p className="field-error" role="alert">
        {error}
      </p>
    </RenderIf>
    <RenderIf condition={!error && !!hint}>
      <p className="mt-1.5 text-sm text-gauge">{hint}</p>
    </RenderIf>
  </div>
);
