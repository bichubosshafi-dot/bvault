// Static asset server for the BVAULT export. No server code runs here:
// the app uses localStorage and Supabase from the browser.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
