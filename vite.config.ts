import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Builds the game into one HTML file (`dist/index.html`), which the MCP server serves as the UI resource. */
export default defineConfig({
  plugins: [react(), viteSingleFile()],
});
