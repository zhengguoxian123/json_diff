import styled from "styled-components";
import { DIFF_STATUS_META } from "./palette";
import type { DirectDiffStatus } from "./palette";

const getToneColor = (tone?: DirectDiffStatus): string =>
  tone ? DIFF_STATUS_META[tone].color : "#cbd5e1";

export const DiffMain = styled.main`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 32px;

  @media only screen and (max-width: 768px) {
    padding: 20px 16px 24px;
  }
`;

export const DiffHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
`;

export const DiffTitle = styled.h1`
  margin: 0;
  color: #111827;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;

  @media only screen and (max-width: 768px) {
    font-size: 26px;
  }
`;

export const DiffSubtitle = styled.p`
  max-width: 760px;
  margin: 0;
  color: #5b6573;
  font-size: 15px;
  line-height: 1.6;
`;

export const DiffForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const InputGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;

  @media only screen and (max-width: 820px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const InputPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 18px;
  border: 1px solid #e1e5ea;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
`;

export const PanelHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: baseline;
  justify-content: space-between;
`;

export const PanelTitle = styled.h2`
  margin: 0;
  color: #161b22;
  font-size: 17px;
  font-weight: 700;
`;

export const PanelHint = styled.span`
  color: #6b7280;
  font-size: 12px;
`;

export const FileRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  min-width: 0;
`;

export const FilePicker = styled.label<{ $disabled?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 7px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  color: #1f2937;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  opacity: ${({ $disabled }) => ($disabled ? 0.55 : 1)};
  transition:
    background 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    background: ${({ $disabled }) => ($disabled ? "#f8fafc" : "#eef2f7")};
    border-color: ${({ $disabled }) => ($disabled ? "#cbd5e1" : "#94a3b8")};
  }

  &:focus-within {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }
`;

export const FilePickerLabel = styled.span`
  display: inline-flex;
  gap: 6px;
  align-items: center;
`;

export const VisuallyHiddenFileInput = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

export const FileName = styled.span`
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  color: #4b5563;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const JsonTextarea = styled.textarea`
  width: 100%;
  height: 220px;
  min-height: 190px;
  padding: 12px;
  border: 1px solid #d0d7de;
  border-radius: 10px;
  outline: none;
  background: #fbfcfd;
  color: #111827;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New",
    monospace;
  font-size: 13px;
  line-height: 1.55;
  resize: vertical;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
  }

  &:disabled {
    background: #f3f4f6;
    color: #6b7280;
    cursor: not-allowed;
  }

  @media only screen and (max-width: 768px) {
    height: 180px;
    min-height: 160px;
  }
`;

export const FieldError = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #fecaca;
  border-radius: 9px;
  background: #fff5f5;
  color: #991b1b;
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  word-break: break-word;
`;

export const ErrorTitle = styled.strong`
  font-weight: 700;
`;

export const ActionsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
`;

export const StatusText = styled.p`
  min-width: 0;
  max-width: 100%;
  min-height: 20px;
  margin: 0;
  color: #4b5563;
  font-size: 13px;
  overflow-wrap: anywhere;
`;

export const ResultSection = styled.section`
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid #e1e5ea;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
`;

export const ResultHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  padding: 14px 18px;
  border-bottom: 1px solid #edf0f3;
  background: #fbfcfd;
`;

export const ResultTitle = styled.h2`
  min-width: 0;
  margin: 0;
  color: #161b22;
  font-size: 17px;
  font-weight: 700;
  overflow-wrap: anywhere;
`;

export const StatusBadge = styled.span`
  max-width: 100%;
  padding: 4px 10px;
  border-radius: 999px;
  background: #eef2f7;
  color: #374151;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;

  &[data-tone="running"] {
    background: #e0f2fe;
    color: #075985;
  }

  &[data-tone="success"] {
    background: #dcfce7;
    color: #166534;
  }

  &[data-tone="error"] {
    background: #fee2e2;
    color: #991b1b;
  }

  @media only screen and (max-width: 480px) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;

export const ResultBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 18px;
`;

export const ResultToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
`;

export const ViewSwitch = styled.div`
  display: inline-flex;
  max-width: 100%;
  padding: 3px;
  border: 1px solid #d0d7de;
  border-radius: 10px;
  background: #f3f4f6;
`;

export const ViewOption = styled.button<{ $active?: boolean }>`
  padding: 6px 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: ${({ $active }) => ($active ? "#ffffff" : "transparent")};
  color: ${({ $active }) => ($active ? "#111827" : "#4b5563")};
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: ${({ $active }) => ($active ? "0 1px 2px rgba(15, 23, 42, 0.12)" : "none")};

  &:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }
`;

export const OnlyChangesButton = styled.button`
  display: inline-flex;
  gap: 8px;
  align-items: center;
  min-height: 36px;
  padding: 6px 10px;
  border: 1px solid #d0d7de;
  border-radius: 9px;
  background: #ffffff;
  color: #374151;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }
`;

export const SwitchTrack = styled.span<{ $checked?: boolean }>`
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  width: 30px;
  height: 18px;
  border-radius: 999px;
  background: ${({ $checked }) => ($checked ? "#16a34a" : "#cbd5e1")};
  transition: background 0.15s ease;
`;

export const SwitchThumb = styled.span<{ $checked?: boolean }>`
  position: absolute;
  top: 2px;
  left: ${({ $checked }) => ($checked ? "14px" : "2px")};
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25);
  transition: left 0.15s ease;
`;

export const ToggleStateText = styled.span`
  color: #6b7280;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
`;

export const SummarySection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

export const SummaryHeading = styled.h3`
  margin: 0;
  color: #374151;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

export const SummaryGrid = styled.dl`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  margin: 0;

  @media only screen and (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const SummaryItem = styled.div<{ $tone?: DirectDiffStatus }>`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid #e5e7eb;
  border-left: 4px solid ${({ $tone }) => getToneColor($tone)};
  border-radius: 9px;
  background: #fafafa;
`;

export const SummaryLabel = styled.dt`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  margin: 0;
  color: #4b5563;
  font-size: 12px;
  font-weight: 600;
`;

export const SummarySymbol = styled.span<{ $tone?: DirectDiffStatus }>`
  color: ${({ $tone }) => getToneColor($tone)};
  font-weight: 800;
`;

export const SummaryValue = styled.dd`
  margin: 0;
  color: #111827;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
`;

export const LegendSection = styled.section`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fafafa;
`;

export const LegendHeading = styled.span`
  color: #374151;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

export const LegendItem = styled.span`
  display: inline-flex;
  gap: 6px;
  align-items: center;
  color: #374151;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
`;

export const LegendSwatch = styled.span<{
  $color: string;
  $background: string;
  $dashed?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 2px ${({ $dashed }) => ($dashed ? "dashed" : "solid")} ${({ $color }) => $color};
  border-radius: 5px;
  background: ${({ $background }) => $background};
  color: #111827;
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
`;

export const TreeFrame = styled.div`
  width: 100%;
  min-width: 0;
  max-height: clamp(420px, 62vh, 720px);
  min-height: 240px;
  padding: 12px;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fbfcfd;

  @media only screen and (max-width: 768px) {
    max-height: 440px;
    padding: 10px;
  }
`;

export const TreeRootList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const TreeChildren = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  margin: 4px 0 0;
  padding: 0 0 0 18px;
  list-style: none;

  @media only screen and (max-width: 480px) {
    padding-left: 12px;
  }
`;

export const TreeItem = styled.li`
  min-width: 0;
`;

export const TreeRow = styled.div<{
  $tone?: DirectDiffStatus;
  $derived?: boolean;
}>`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  align-items: center;
  min-width: 0;
  padding: 6px 8px;
  border-left: 3px ${({ $tone }) => ($tone && DIFF_STATUS_META[$tone].dashed ? "dashed" : "solid")}
    ${({ $tone }) => ($tone ? DIFF_STATUS_META[$tone].color : "transparent")};
  border-radius: 6px;
  background: ${({ $tone, $derived }) =>
    $tone ? DIFF_STATUS_META[$tone].background : $derived ? "#f3f4f6" : "transparent"};
  color: #1f2937;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New",
    monospace;
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  user-select: none;
  cursor: default;
`;

export const TreeSymbol = styled.span<{ $tone?: DirectDiffStatus }>`
  flex-shrink: 0;
  min-width: 10px;
  color: ${({ $tone }) => getToneColor($tone)};
  font-weight: 800;
  text-align: center;
`;

export const TreeKey = styled.span`
  min-width: 0;
  color: #374151;
  font-weight: 700;
  overflow-wrap: anywhere;
`;

export const TreeSeparator = styled.span`
  color: #9ca3af;
`;

export const TreeValue = styled.span`
  min-width: 0;
  max-width: 100%;
  color: #111827;
  overflow-wrap: anywhere;
  word-break: break-word;
`;

export const TreeStatusText = styled.span<{ $tone?: DirectDiffStatus }>`
  display: inline-block;
  padding: 1px 6px;
  border: 1px solid ${({ $tone }) => ($tone ? DIFF_STATUS_META[$tone].color : "#d1d5db")};
  border-radius: 999px;
  background: ${({ $tone }) => ($tone ? "#ffffff" : "#f9fafb")};
  color: ${({ $tone }) => ($tone ? "#1f2937" : "#6b7280")};
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
`;

export const CanvasFrame = styled.div`
  width: 100%;
  height: clamp(420px, 62vh, 720px);
  min-height: 420px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f7f7f7;

  @media only screen and (max-width: 768px) {
    height: 440px;
    min-height: 440px;
  }
`;

export const CanvasPlaceholder = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #6b7280;
  font-size: 13px;
`;

export const StaleNotice = styled.div`
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #fde68a;
  border-radius: 9px;
  background: #fffbeb;
  color: #92400e;
  font-size: 13px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  word-break: break-word;
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-height: 230px;
  padding: 28px 18px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  background: #f9fafb;
  text-align: center;
`;

export const EmptyTitle = styled.h3`
  margin: 0;
  color: #1f2937;
  font-size: 18px;
  font-weight: 700;
`;

export const EmptyText = styled.p`
  max-width: 620px;
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
`;

export const LoadingRow = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  min-height: 230px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  background: #f9fafb;
  color: #4b5563;
  font-size: 14px;
`;

export const LimitBox = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px;
  border: 1px solid #fecaca;
  border-radius: 12px;
  background: #fff5f5;
  color: #7f1d1d;
  font-size: 14px;
  line-height: 1.5;
`;

export const LimitIcon = styled.span`
  flex-shrink: 0;
  margin-top: 2px;
  color: #dc2626;
`;

export const LimitContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

export const LimitTitle = styled.h3`
  margin: 0;
  color: #7f1d1d;
  font-size: 16px;
  font-weight: 700;
`;

export const LimitText = styled.p`
  margin: 0;
  color: #991b1b;
`;
