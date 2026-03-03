import { defineConfig } from 'orval';

export default defineConfig({
  plankaClient: {
    input: {
      target: './planka-swagger.json',
    },
    output: {
      mode: 'tags-split',
      client: 'axios',
      target: 'src/api/endpoints',
      schemas: 'src/api/models',
      override: {
        mutator: {
          path: './src/api/client.ts',
          name: 'apiClient',
        },
      },
    },
  },
});