import React from "react";
import { LuFileJson } from "react-icons/lu";
import {
  ErrorTitle,
  FieldError,
  FileName,
  FilePicker,
  FilePickerLabel,
  FileRow,
  InputPanel,
  JsonTextarea,
  PanelHeader,
  PanelHint,
  PanelTitle,
  VisuallyHiddenFileInput,
} from "./styles";
import type { DiffSide, DiffSideError } from "./types";

interface DiffInputPanelProps {
  side: DiffSide;
  label: string;
  hint: string;
  value: string;
  fileName: string | null;
  error: DiffSideError | null;
  disabled: boolean;
  onChange: (value: string) => void;
  onSelectFile: (file: File) => void;
}

export const DiffInputPanel = ({
  side,
  label,
  hint,
  value,
  fileName,
  error,
  disabled,
  onChange,
  onSelectFile,
}: DiffInputPanelProps) => {
  const errorId = `${side}-error`;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <InputPanel data-testid={`${side}-panel`}>
      <PanelHeader>
        <PanelTitle>{label}</PanelTitle>
        <PanelHint>{hint}</PanelHint>
      </PanelHeader>

      <FileRow>
        <FilePicker $disabled={disabled}>
          <VisuallyHiddenFileInput
            type="file"
            accept=".json,application/json"
            aria-label={`Choose ${label} JSON file`}
            data-testid={`${side}-file-input`}
            disabled={disabled}
            onChange={handleFileChange}
          />
          <FilePickerLabel>
            <LuFileJson size={16} />
            Choose JSON file
          </FilePickerLabel>
        </FilePicker>
        {fileName ? <FileName title={fileName}>{fileName}</FileName> : null}
      </FileRow>

      <JsonTextarea
        id={`${side}-json`}
        aria-label={`${label} JSON input`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        data-testid={`${side}-input`}
        value={value}
        placeholder={`Paste ${label} JSON here...`}
        spellCheck={false}
        disabled={disabled}
        onChange={event => onChange(event.currentTarget.value)}
      />

      {error ? (
        <FieldError id={errorId} role="alert" data-testid={`${side}-error`}>
          <ErrorTitle>{label} input error</ErrorTitle>
          <span>{error.message}</span>
          {error.kind === "parse" ? <span>Fix this input and select Compare again.</span> : null}
        </FieldError>
      ) : null}
    </InputPanel>
  );
};
