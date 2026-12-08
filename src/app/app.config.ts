import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection, inject } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { ApolloLink, InMemoryCache, Observable as ApolloObservable } from '@apollo/client/core';
import { setContext } from '@apollo/client/link/context';
import { AuthService } from './auth/auth.service';
import { getCurrentApiEnvironment, graphqlUriOf } from './config/api-environments';
import { ApiStatusService } from './session-bar/api-status.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes), provideClientHydration(withEventReplay()), provideHttpClient(), provideApollo(() => {
      const httpLink = inject(HttpLink);
      const authService = inject(AuthService);
      const apiStatus = inject(ApiStatusService);

      // Report every GraphQL operation to the session bar (like Journal's statusService)
      const statusLink = new ApolloLink((operation, forward) => {
        const kind = operation.query.definitions.some(
          d => d.kind === 'OperationDefinition' && d.operation === 'mutation') ? 'Mutation' : 'Query';
        const finish = apiStatus.start(`${kind} ${operation.operationName || '(anonymous)'}`);
        return new ApolloObservable(observer => {
          const sub = forward(operation).subscribe({
            next: result => {
              if (result.errors?.length) {
                finish(new Error(result.errors[0].message));
              } else {
                finish();
              }
              observer.next(result);
            },
            error: err => { finish(err); observer.error(err); },
            complete: () => observer.complete(),
          });
          return () => sub.unsubscribe();
        });
      });

      // Create auth link to add Bearer token to headers
      const authLink = setContext(async (_, { headers }) => {
        // Get the authentication token from Firebase
        const token = await authService.getIdToken();

        // Return the headers with authorization token
        if (token) {
          return {
            headers: {
              ...headers,
              Authorization: `Bearer ${token}`,
            }
          };
        }

        // Return headers without token if user not authenticated
        return { headers };
      });

      // Backend address: environment picked in the top bar (stored in localStorage),
      // defaulting to src/environments/* (switched via angular.json fileReplacements).
      const http = httpLink.create({
        uri: graphqlUriOf(getCurrentApiEnvironment())
      });

      return {
        link: ApolloLink.from([statusLink, authLink, http]),
        cache: new InMemoryCache(),
      };
    })
  ]
};
