/* Scripts in db/ (run with tsx and db/tsconfig.scripts.json) import server code directly. In the app, Next resolves
   'server-only' and refuses any of that code in a browser bundle; a script is never a browser bundle, so here the
   import resolves to this empty module. Never import this file from app code. */
export {};
