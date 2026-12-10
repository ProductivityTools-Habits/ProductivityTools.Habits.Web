import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { config } from './app/app.config.server';

// Angular 20.3+ passes a BootstrapContext as the 3rd argument and fails with NG0401 when it is
// dropped; Angular 20.0 (currently pinned in package-lock.json) accepts only two arguments.
// Forward whatever the runtime gives us so this works on both. Once the 20.3 upgrade is
// committed, simplify to: (context: BootstrapContext) => bootstrapApplication(App, config, context)
const bootstrap = (...args: unknown[]) =>
  (bootstrapApplication as (...a: unknown[]) => ReturnType<typeof bootstrapApplication>)(App, config, ...args);

export default bootstrap;
