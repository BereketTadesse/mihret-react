/* Must match the pickers in the frontend's src/admin/components/choices.ts.
   When you add a colour or icon there, add it here too. */

export const ACCENTS = [
  'from-amber-600 to-orange-700',
  'from-rose-600 to-red-700',
  'from-violet-600 to-purple-700',
  'from-teal-600 to-emerald-700',
  'from-lime-600 to-green-700',
  'from-sky-600 to-blue-700',
  'from-indigo-600 to-blue-800',
  'from-pink-600 to-fuchsia-700',
  'from-cyan-600 to-teal-700',
  'from-stone-600 to-stone-800',
  'from-yellow-500 to-amber-700',
  'from-primary to-primary-container',
] as const;

export const ICON_CHOICES = [
  'movie', 'videocam', 'live_tv', 'theaters', 'camera_roll', 'photo_camera', 'camera', 'movie_filter',
  'event', 'celebration', 'mic', 'music_note', 'campaign', 'ads_click', 'trending_up', 'language',
  'auto_awesome', 'palette', 'brush', 'design_services', 'edit', 'draw', 'groups', 'person',
  'star', 'favorite', 'lightbulb', 'rocket_launch', 'public', 'smart_display', 'podcasts', 'web',
] as const;
