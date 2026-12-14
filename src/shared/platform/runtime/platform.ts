import { createStore } from "zustand/vanilla";

import { type PlatformLaunch } from "../launch/launch";
import {
  type LaunchCredentials,
  type PlatformAdapter,
  type PlatformAdapters,
  type PlatformCapabilities,
  type PlatformConnection,
  type PlatformFailure,
  type PlatformSnapshot,
  type PlatformStore,
} from "./platform-contract";

const START_TIMEOUT_MS = 5_000;
const PENDING_SNAPSHOT: PlatformSnapshot = Object.freeze({ kind: "pending" });

interface StartAttempt {
  controller: AbortController;
  promise: Promise<LaunchCredentials | undefined>;
}

class PlatformError extends Error {
  readonly reason: PlatformFailure;

  constructor(reason: PlatformFailure) {
    super(reason);
    this.reason = reason;
  }
}

export class Platform implements PlatformAdapter {
  readonly #store = createStore<PlatformSnapshot>(() => PENDING_SNAPSHOT);
  #connection: PlatformConnection | undefined;
  #attempt: StartAttempt | undefined;
  #adapter: PlatformAdapter | undefined;

  readonly store: PlatformStore = this.#store;
  readonly haptics: PlatformAdapter["haptics"] = {
    impact: async (style) => this.#adapter?.haptics.impact(style) ?? false,
  };

  connect(
    launch: PlatformLaunch,
    adapters: PlatformAdapters,
    timeoutMs = START_TIMEOUT_MS,
  ): PlatformConnection {
    if (this.#connection) {
      throw new Error("Platform is already active");
    }

    const connection: PlatformConnection = {
      getSnapshot: () =>
        this.#connection === connection ? this.#store.getState() : PENDING_SNAPSHOT,
      start: () => {
        if (this.#connection !== connection) {
          return Promise.reject(new PlatformError("unavailable"));
        }

        return this.#start(launch, adapters, timeoutMs);
      },
      dispose: () => {
        if (this.#connection !== connection) {
          return;
        }

        this.#connection = undefined;
        this.#resetAttempt();
        this.#store.setState(PENDING_SNAPSHOT, true);
      },
    };

    this.#connection = connection;

    return connection;
  }

  #start(
    launch: PlatformLaunch,
    adapters: PlatformAdapters,
    timeoutMs: number,
  ): Promise<LaunchCredentials | undefined> {
    if (this.#attempt) {
      return this.#attempt.promise;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(
      () => controller.abort(new PlatformError("timeout")),
      timeoutMs,
    );

    const aborted = new Promise<never>((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(new PlatformError("unavailable")), {
        once: true,
      });
    });

    const startup = Promise.resolve().then(() =>
      this.#initialize(launch, adapters, signal),
    );
    const promise = Promise.race([startup, aborted])
      .catch((error: unknown) => {
        const reason = signal.reason instanceof PlatformError ? signal.reason : error;
        const failure =
          reason instanceof PlatformError ? reason : new PlatformError("unavailable");

        if (this.#attempt?.controller === controller) {
          this.#resetAttempt();
          this.#store.setState({ kind: "error", reason: failure.reason }, true);
        }

        throw failure;
      })
      .finally(() => clearTimeout(timer));

    this.#attempt = { controller, promise };
    this.#store.setState(PENDING_SNAPSHOT, true);

    return promise;
  }

  async #initialize(
    launch: PlatformLaunch,
    adapters: PlatformAdapters,
    signal: AbortSignal,
  ): Promise<LaunchCredentials | undefined> {
    signal.throwIfAborted();

    if (launch.kind === "error") {
      throw new PlatformError(launch.reason);
    }

    const locale = "locale" in launch ? launch.locale : undefined;
    let capabilities: PlatformCapabilities = locale ? { locale } : {};
    let isReady = false;

    const publishSnapshot = (): void =>
      this.#store.setState({ kind: launch.kind, capabilities }, true);

    const update = (patch: PlatformCapabilities): void => {
      if (signal.aborted) {
        return;
      }

      capabilities = { ...capabilities, ...patch };

      if (isReady) {
        publishSnapshot();
      }
    };

    let adapter = adapters.web;
    let credentials: LaunchCredentials | undefined;

    if (launch.kind === "telegram") {
      if (launch.initData) {
        credentials = { provider: "telegram", initData: launch.initData };
      }

      adapter = await adapters.telegram({ version: launch.version, signal, update });
    } else if (launch.kind === "vk") {
      credentials = { provider: "vk", launchParams: launch.launchParams };

      adapter = await adapters.vk({ signal, update });
    }

    signal.throwIfAborted();

    this.#adapter = adapter;
    isReady = true;
    publishSnapshot();

    signal.throwIfAborted();

    return credentials;
  }

  #resetAttempt(): void {
    const attempt = this.#attempt;

    this.#attempt = undefined;
    this.#adapter = undefined;

    attempt?.controller.abort();
  }
}

export const platformRuntime = new Platform();
