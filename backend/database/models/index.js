const sequelize = require('../../config/database');

// ─── Import all models ────────────────────────────────────────────────────────
const User = require('./User');
const UserProfile = require('./UserProfile');
const UserAddress = require('./UserAddress');
const MembershipPlan = require('./MembershipPlan');
const UserMembership = require('./UserMembership');
const Event = require('./Event');
const Gallery = require('./Gallery');
const Donation = require('./Donation');
const HomeContent = require('./HomeContent');
const TeamMember = require('./TeamMember');
const Video = require('./Video');
const GitaClass = require('./GitaClass');
const Book = require('./Book');
const ExecutiveMember = require('./ExecutiveMember');
const SiteSettings = require('./SiteSettings');
const News = require('./News');
const WorkPlan = require('./WorkPlan');
const AkshayNidhiPayment = require('./AkshayNidhiPayment');
const GeoRegion = require('./GeoRegion');
const GeoState = require('./GeoState');
const GoogleFormExam = require('./GoogleFormExam');

// ─── Associations ─────────────────────────────────────────────────────────────

// UserProfile (1:1)
User.hasOne(UserProfile, { foreignKey: 'userId', as: 'userProfile' });
UserProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });
UserProfile.hasMany(UserMembership, { foreignKey: 'userId', sourceKey: 'userId', as: 'subscriptions' });

// UserAddress (1:many)
User.hasMany(UserAddress, { foreignKey: 'userId', as: 'addresses' });
UserAddress.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// MembershipPlan <-> UserMembership
UserMembership.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(UserMembership, { foreignKey: 'userId', as: 'memberships' });

UserMembership.belongsTo(MembershipPlan, { foreignKey: 'planId', as: 'plan' });
MembershipPlan.hasMany(UserMembership, {
  foreignKey: 'planId',
  as: 'subscriptions',
});

// GeoRegion <-> GeoState
GeoRegion.hasMany(GeoState, { foreignKey: 'region_id', as: 'states' });
GeoState.belongsTo(GeoRegion, { foreignKey: 'region_id', as: 'region' });

// Event <-> GeoState
Event.belongsTo(GeoState, { foreignKey: 'state_id', as: 'geoState' });
GeoState.hasMany(Event, { foreignKey: 'state_id', as: 'events' });

// TeamMember <-> GeoState
TeamMember.belongsTo(GeoState, { foreignKey: 'state_id', as: 'geoState' });
GeoState.hasMany(TeamMember, { foreignKey: 'state_id', as: 'teamMembers' });

// ─── Export ───────────────────────────────────────────────────────────────────
module.exports = {
  sequelize,
  User,
  UserProfile,
  UserAddress,
  MembershipPlan,
  UserMembership,
  Event,
  Gallery,
  Donation,
  HomeContent,
  TeamMember,
  Video,
  GitaClass,
  Book,
  ExecutiveMember,
  SiteSettings,
  News,
  WorkPlan,
  AkshayNidhiPayment,
  GeoRegion,
  GeoState,
  GoogleFormExam,
};
