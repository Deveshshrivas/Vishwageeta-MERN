import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/auth.slice";
import homeReducer from "../features/home/home.slice";
import booksReducer from "../features/books/books.slice";
import usersReducer from "../features/users/users.slice";
import donationsReducer from "../features/donations/donations.slice";
import akshayNidhiReducer from "../features/akshayNidhi/akshayNidhi.slice";
import eventsReducer from "../features/events/events.slice";
import galleryReducer from "../features/gallery/gallery.slice";
import videosReducer from "../features/videos/video.slice";
import newsReducer from "../features/news/news.slice";
import teamReducer from "../features/team/team.slice";
import executiveReducer from "../features/executive/executive.slice";
import workPlansReducer from "../features/workPlans/workPlans.slice";
import siteSettingsReducer from "../features/siteSettings/siteSettings.slice";
import gitaClassesReducer from "../features/gitaClasses/gitaClasses.slice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    home: homeReducer,
    books: booksReducer,
    users: usersReducer,
    donations: donationsReducer,
    akshayNidhi: akshayNidhiReducer,
    events: eventsReducer,
    gallery: galleryReducer,
    videos: videosReducer,
    news: newsReducer,
    team: teamReducer,
    executive: executiveReducer,
    workPlans: workPlansReducer,
    siteSettings: siteSettingsReducer,
    gitaClasses: gitaClassesReducer,
  },
});

export default store;
