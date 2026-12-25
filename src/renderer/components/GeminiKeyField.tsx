import { useEffect, useRef, useState } from "react";
import type { SaveGeminiKeyResult } from "../../shared/ipc-contract";
import { CheckIcon, RetryIcon } from "./Icons";

// Matches Gemini key field in DESIGN.md. One pill for every state, so nothing
// around it moves. The styles are in index.css.

interface Props {
  saved: boolean | null; // null until the main process answers
  onSavedChange: (saved: boolean) => void;
}

type SaveError = Exclude<SaveGeminiKeyResult, "saved">;
type Status = "idle" | "checking" | "just-saved" | "removed" | SaveError;

const JUST_SAVED_MS = 1000;

const ERRORS: Record<SaveError, string> = {
  invalid: "Gemini didn't accept that key",
  unreachable: "couldn't check it with Gemini",
  unavailable:
    window.electronAPI?.platform === "darwin"
      ? "FocusGhost can't use the keychain"
      : "Windows couldn't encrypt the key",
};

const isError = (status: Status): status is SaveError => status in ERRORS;

export default function GeminiKeyField({ saved, onSavedChange }: Props) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (status !== "just-saved") return;
    const timer = setTimeout(() => setStatus("idle"), JUST_SAVED_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const error = isError(status) ? ERRORS[status] : null;
  const canRemove = saved === true && status !== "just-saved";
  const canRetry = status === "unreachable" || status === "unavailable";
  const canSave =
    !saved && value.trim() !== "" && status !== "checking" && status !== "invalid";

  const save = async () => {
    if (!canSave) return;
    setStatus("checking");
    const result = await window.electronAPI
      .saveGeminiKey(value)
      .catch((): SaveGeminiKeyResult => "unreachable");
    if (result === "saved") {
      // The field is about to be disabled, which would drop keyboard focus
      if (document.activeElement === inputRef.current)
        buttonRef.current?.focus();
      setValue("");
      setStatus("just-saved");
      onSavedChange(true);
      return;
    }
    setStatus(result);
    // Selected, so typing or pasting replaces the wrong key
    if (result === "invalid") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  const remove = async () => {
    await window.electronAPI.removeGeminiKey();
    setStatus("removed");
    onSavedChange(false);
  };

  let button: "check" | "checking" | "retry" | "remove" = "check";
  if (canRemove) button = "remove";
  else if (status === "checking") button = "checking";
  else if (canRetry) button = "retry";

  const label = {
    check: saved ? "key saved" : "save key",
    checking: "checking key",
    retry: "try again",
    remove: "remove key",
  }[button];

  let announcement = error ?? "";
  if (status === "checking") announcement = "checking the key";
  else if (status === "just-saved") announcement = "key saved";
  else if (status === "removed") announcement = "key removed";

  const message = saved ? "key saved" : error;

  return (
    <div
      className="fg-chat-composer fg-focus-group fg-key-field"
      data-invalid={status === "invalid"}
      style={{ visibility: saved === null ? "hidden" : undefined }}
    >
      <input
        ref={inputRef}
        type="password"
        aria-label="Gemini key"
        aria-invalid={status === "invalid"}
        aria-describedby="gemini-key-status"
        autoComplete="off"
        placeholder="paste your key"
        value={value}
        disabled={saved === true}
        readOnly={status === "checking"}
        data-covered={message !== null}
        onChange={(e) => setValue(e.target.value)}
        // Not in onChange, which doesn't run when the same key is pasted again
        onInput={() => setStatus("idle")}
        onClick={(e) => {
          // Shows the key again, so the cursor isn't hidden under the message
          if (!error) return;
          setStatus("idle");
          e.currentTarget.select();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
        }}
      />
      {/* All of them are always here, so one can fade into another. Screen
          readers get the status below instead. */}
      {["key saved", ...Object.values(ERRORS)].map((text) => (
        <span
          key={text}
          className="fg-key-message"
          data-shown={text === message}
          aria-hidden="true"
        >
          {text}
        </span>
      ))}
      {/* Not disabled, so it keeps keyboard focus in every state */}
      <button
        ref={buttonRef}
        className="fg-chat-send fg-key-button"
        data-shows={button}
        data-quiet={canRemove || !(canSave || saved || status === "checking")}
        aria-label={label}
        aria-disabled={!canRemove && !canSave}
        title={label}
        onClick={canRemove ? remove : save}
      >
        <span data-for="check">
          <CheckIcon />
        </span>
        <span data-for="checking">
          <span className="fg-key-spinner" />
        </span>
        <span data-for="retry">
          <RetryIcon />
        </span>
        <span data-for="remove">remove</span>
      </button>
      <span id="gemini-key-status" role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
