// Main-thread driver for Whisper, which runs in localml's worker: spawns it, streams progress
// and resolves with word timestamps. Cancelling terminates the worker (transformers.js has no
// mid-inference abort), which is enough for our flow.
import { afterConsent, MODEL_HOSTS } from "localml/consent";
import { mlWorker } from "localml/ml-worker";
import { whisperModel, type WordTs, type TranscribeProgress, type DtypeSpec } from "./backend";

export interface WhisperResult {
  words: WordTs[];
  text: string;
  device: "webgpu" | "wasm";
}

export interface WhisperRun {
  cancel(): void;
  done: Promise<WhisperResult>;
}

export interface WhisperOptions {
  model: string;
  language?: string; // omit for auto-detect
  device?: "webgpu" | "wasm"; // omit to auto-pick (WebGPU if available)
  dtype?: { webgpu: DtypeSpec; wasm: DtypeSpec }; // omit to use the model's recommended quantization
  timestamps?: "word" | "sentence"; // omit to use the model's default
  task?: "transcribe" | "translate"; // "translate" outputs English regardless of source
}

// Kick off a transcription. `audio` must be 16 kHz mono PCM; it is transferred to the
// worker (do not reuse it afterwards).
export function runWhisper(audio: Float32Array, opts: WhisperOptions, onProgress?: (p: TranscribeProgress) => void): WhisperRun {
  const info = whisperModel(opts.model);
  const run = afterConsent<WhisperRun, WhisperResult>(
    { feature: "transcribe", hosts: MODEL_HOSTS, sizeMb: info?.sizeMb, label: info?.label ?? opts.model },
    () => Promise.reject(declinedError()),
    () => startWhisper(audio, opts, onProgress),
  );
  return { cancel: run.cancel, done: run.done };
}

/** The host said no to the model download: the dialog resets instead of reporting an error. */
export const DECLINED = "RemoteDeclined";
function declinedError(): Error {
  const e = new Error("model download not allowed");
  e.name = DECLINED;
  return e;
}

function startWhisper(audio: Float32Array, opts: WhisperOptions, onProgress?: (p: TranscribeProgress) => void): WhisperRun {
  const worker = mlWorker("transcribe");
  let device: "webgpu" | "wasm" = "wasm";

  const done = new Promise<WhisperResult>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent) => {
      const m = e.data;
      switch (m.type) {
        case "progress":
          onProgress?.({ stage: "download", ratio: m.ratio, file: m.file });
          break;
        case "device":
          device = m.device;
          onProgress?.({ stage: "transcribe", ratio: 0 });
          break;
        case "done":
          resolve({ words: m.words, text: m.text, device });
          worker.terminate();
          break;
        case "error":
          reject(new Error(m.message));
          worker.terminate();
          break;
      }
    };
    worker.onerror = (e) => {
      reject(new Error(e.message || "worker error"));
      worker.terminate();
    };
  });

  const info = whisperModel(opts.model);
  worker.postMessage(
    {
      type: "run",
      audio,
      model: opts.model,
      language: opts.language,
      device: opts.device,
      dtype: opts.dtype ?? info?.dtype,
      timestamps: opts.timestamps ?? info?.timestamps ?? "word",
      task: opts.task ?? "transcribe",
    },
    [audio.buffer],
  );

  return {
    cancel: () => worker.terminate(),
    done,
  };
}
