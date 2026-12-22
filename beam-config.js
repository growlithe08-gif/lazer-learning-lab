/* Beam High 19: same-origin Netlify Function; no credentials in the browser.
   On static-only hosting or before server configuration, the independent local guide works.
   A deliberate window.LAB_ASSISTANT_CONFIG.endpoint override still takes precedence. */
(function () {
  'use strict';
  const hosted = /^https?:$/.test(location.protocol);
  /* T18: Beam answers from the Lab's own data first (beam-facts.js and the local guide), with no key and no server.
     When the beam-server worker (beam-server/README.md) has been deployed with its API key configured as a secret,
     put its public /ask URL below; questions the local engine cannot answer then go to that server.
     T26: open-ended conversational turns ("why…", "explain…", long questions) go to the server first, with the room and
     the subject of the conversation attached; its museum-safe rules live in beam-server/worker.js, not in this file.
     If the server is slow (9 s), refuses or is offline, Beam answers from the local engine at once.
     Left empty (as on Netlify Drop), Beam stays fully local. The key never appears in this file or the browser. */
  const BEAM_SERVER_URL = '';
  const automaticEndpoint = hosted && /^https:\/\//.test(BEAM_SERVER_URL) ? BEAM_SERVER_URL : '';
  window.LAB_ASSISTANT_CONFIG = Object.assign(
    {
      endpoint: automaticEndpoint,   /* optional: URL of your own LLM relay. Leave '' to run fully offline on Netlify Drop. */
      name: 'Beam',
      maxHistory: 8,                 /* how many earlier turns are sent to a connected model */
      systemPrompt: 'You are Beam, the curator of Lazer Learning Lab. Answer only from the facts supplied in memory and the Lab\u2019s own pages, link to the matching rooms, and say that the fact is not in the Lab when a fact is missing.'
    },
    window.LAB_ASSISTANT_CONFIG || {}
  );
})();
