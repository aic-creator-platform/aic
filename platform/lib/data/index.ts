/* AIC Creator Platform: the data layer. Pages and components get data only through these functions.
   Every one returns stand-in data today (stage 12); stage 13 replaces their bodies with database and Amazon Ads
   calls and keeps the signatures, so no page changes. */
export * from './public';
export * from './brand';
export * from './creator';
export * from './admin';
export * from './chrome';
export { IMAGES } from './source';
