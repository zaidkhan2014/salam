/** ISO-8601 instant from server JSON */
export type IsoInstant = string

export interface ErrorResponse {
  timestamp: IsoInstant
  status: number
  error: string
  message: string
}

// --- Auth ---

export interface AdminTokenRequest {
  adminUserId: string
}

export interface AdminTokenResponse {
  accessToken: string
  expiresAt: IsoInstant
  scope: string
  roles: string[]
  sessionId: string
}

// --- Analytics ---

export type Granularity = 'DAILY' | 'WEEKLY' | 'MONTHLY'
export type GranularityInput = 'daily' | 'weekly' | 'monthly'

export interface GeoCountry {
  iso2: string
  name: string
}

export interface GeoState {
  code: string
  name: string
  countryIso: string
}

export interface GeoCity {
  geonameId: string
  name: string
  stateCode: string
}

export interface AdminMetricPoint {
  bucket: string
  value: number
}

export interface AdminBreakdownItem {
  key: string
  value: number
}

export interface AdminMetricCard {
  key: string
  total: number
  series: AdminMetricPoint[]
  breakdown: AdminBreakdownItem[]
}

export interface AdminMetricsResponse {
  start: IsoInstant
  end: IsoInstant
  granularity: Granularity
  metrics: AdminMetricCard[]
}

export type AdminPaymentChannel = 'ALL' | 'STORE' | 'RAZORPAY'

/** Store IAP series point from RevenueCat (`/analytics/subscription-revenue-breakdown`). */
export interface AdminSubscriptionRevenuePoint {
  bucket: string
  newSubscriptions: number
  renewals: number
  grossRevenue: number
  netRevenue: number
  razorpayNewSubscriptions?: number
  razorpayRenewals?: number
  razorpayGrossRevenue?: number
  razorpayNetRevenue?: number
}

export interface AdminRazorpayRevenueChannel {
  newSubscriptionCount: number
  renewalCount: number
  replacementCount: number
  totalPaidEvents: number
  grossRevenue: number
  razorpayFee: number
  razorpayTax: number
  netAfterRazorpayFee: number
  amountExGst: number
  feeMissingCount: number
  methodBreakdown: AdminBreakdownItem[]
}

export interface AdminCombinedRevenueTotals {
  newSubscriptionCount: number
  renewalCount: number
  totalPaidEvents: number
  grossRevenue: number
  netRevenue: number
}

/** Store IAP new vs renewal breakdown (RevenueCat); money is INR-only. */
export interface AdminSubscriptionRevenueBreakdownResponse {
  start: IsoInstant
  end: IsoInstant
  granularity: Granularity
  currency: string
  storeCommissionRate: number
  gstRate: number
  newSubscriptionCount: number
  renewalCount: number
  totalPaidEvents: number
  grossRevenue: number
  storeCommission: number
  netRevenue: number
  iosGrossRevenue: number
  iosStoreCommission: number
  iosNetRevenue: number
  androidGrossRevenue: number
  androidStoreCommission: number
  androidNetRevenue: number
  unknownStoreGrossRevenue: number
  unknownStoreCommission: number
  unknownStoreNetRevenue: number
  /** GST-aware: iosGross / 1.18 */
  iosAmountExGst: number
  /** GST-aware: iosAmountExGst * 0.15 */
  iosAppleCommission: number
  /** GST-aware: iosAmountExGst * 0.85 */
  iosPartnerNetRevenue: number
  /** GST-only: androidGross / 1.18 (no Play commission in partner total) */
  androidAmountExGst: number
  /** iosPartnerNetRevenue + androidAmountExGst */
  partnerNetTotal: number
  series: AdminSubscriptionRevenuePoint[]
  razorpay?: AdminRazorpayRevenueChannel
  combined?: AdminCombinedRevenueTotals
}

export interface GenderSnapshot {
  total: number
  male: number
  female: number
  unknown: number
  femalePercent: number
  malePercent: number
  maleToFemaleRatio: string
}

export interface AdminLoginFunnelResponse {
  start: IsoInstant
  end: IsoInstant
  otpRequested: number
  otpVerified: number
  existingUserLogin: GenderSnapshot
}

export interface AdminOtpUnverifiedItem {
  userId: string
  phone: string | null
  lastOtpRequestedAt: IsoInstant | null
  otpVerifiedAt: IsoInstant | null
  lastOtpFailedAt: IsoInstant | null
  otpAttempts: number
  lastOtpChannel: string | null
  profileRegistered: boolean
  blocked: boolean
  blockedUntil: IsoInstant | null
  accountStatus: string | null
}

export interface AdminOtpUnverifiedResponse {
  start: IsoInstant
  end: IsoInstant
  total: number
  /** Full-cohort phones matching ^+91 (not page-scoped) */
  indiaCount: number
  /** total - indiaCount */
  nonIndiaCount: number
  page: number
  size: number
  items: AdminOtpUnverifiedItem[]
}

export interface AdminDayGenderCountsResponse {
  day: string
  dayStart: IsoInstant
  dayEnd: IsoInstant
  maleCount: number
  femaleCount: number
  unknownCount: number
  totalCount: number
}

/** Deleted-approved-by-day: gender + platform counts plus same-day create+delete subset. */
export interface AdminDeletedApprovedByDayResponse extends AdminDayGenderCountsResponse {
  iosCount: number
  androidCount: number
  unknownPlatformCount: number
  sameDayCreatedDeletedMaleCount: number
  sameDayCreatedDeletedFemaleCount: number
  sameDayCreatedDeletedUnknownCount: number
  sameDayCreatedDeletedTotalCount: number
}

export interface AdminPlanHolderSeriesPoint {
  bucket: string
  count: number
}

export interface AdminPlanHolderItem {
  planId: string
  planName: string
  tierCode: string | null
  billingPeriod: string | null
  iosProductId: string | null
  androidProductId: string | null
  productId: string | null
  count: number
  sharePercent: number
  appStoreCount?: number
  playStoreCount?: number
  razorpayCount?: number
  bankTransferCount?: number
  unknownStoreCount?: number
  series: AdminPlanHolderSeriesPoint[]
}

export interface AdminPlanHoldersResponse {
  start: IsoInstant | null
  end: IsoInstant | null
  granularity: Granularity
  source: string
  totalUsers: number
  plans: AdminPlanHolderItem[]
}

export interface AdminPlanPaidEventsSeriesPoint {
  bucket: string
  initialPurchaseCount: number
  renewalCount: number
  totalPaidEvents: number
}

export interface AdminPlanPaidEventsItem {
  planId: string
  planName: string
  tierCode: string | null
  billingPeriod: string | null
  iosProductId: string | null
  androidProductId: string | null
  productId: string | null
  initialPurchaseCount: number
  renewalCount: number
  totalPaidEvents: number
  initialSharePercent: number
  renewalSharePercent: number
  storeInitialPurchaseCount?: number
  storeRenewalCount?: number
  razorpayInitialPurchaseCount?: number
  razorpayRenewalCount?: number
  series: AdminPlanPaidEventsSeriesPoint[]
}

export interface AdminPlanPaidEventsResponse {
  start: IsoInstant
  end: IsoInstant
  granularity: Granularity
  source: string
  totalInitialPurchases: number
  totalRenewals: number
  totalPaidEvents: number
  plans: AdminPlanPaidEventsItem[]
}

/** Date window + granularity for plan popularity endpoints. */
export interface PlanPopularityFilters {
  start?: IsoInstant
  end?: IsoInstant
  granularity?: GranularityInput
  channel?: AdminPaymentChannel
}

export interface DayGenderCountsFilters {
  day: string
}

export interface OtpUnverifiedFilters {
  start?: IsoInstant
  end?: IsoInstant
  page?: number
  size?: number
}

export interface AdminLifeTogetherOnboardingResponse {
  start: IsoInstant
  end: IsoInstant
  onboardingComplete: GenderSnapshot
  lifeTogetherFilled: GenderSnapshot
  lifeTogetherSkipped: GenderSnapshot
}

export interface PlatformGenderCounts {
  male: number
  female: number
  unknown: number
  total: number
}

export interface GenderTrendPoint {
  bucket: string
  male: number
  female: number
  unknown: number
  total: number
  femalePercent: number
  /** Populated on inflowTrend; zeros on cumulativeTrend */
  ios: PlatformGenderCounts
  android: PlatformGenderCounts
  platformUnknown: PlatformGenderCounts
}

export interface GenderCohortStats {
  snapshot: GenderSnapshot
  cumulativeTrend: GenderTrendPoint[]
  inflowTrend: GenderTrendPoint[]
  byProfileStatus: Record<string, GenderSnapshot>
}

export interface CityGenderStats {
  city: string
  total: number
  male: number
  female: number
  unknown: number
  femalePercent: number
}

export interface CityDistributionStats {
  total: number
  cities: CityGenderStats[]
}

export interface AdminGenderMonitoringResponse {
  start: IsoInstant
  end: IsoInstant
  granularity: Granularity
  approved: GenderCohortStats
  onboardingComplete: GenderCohortStats
  cityDistribution: CityDistributionStats
}

export interface GeoNameCount {
  name: string
  count: number
}

export interface GeoGenderBreakdown {
  male: GeoNameCount[]
  female: GeoNameCount[]
}

export interface AdminGeoByGenderResponse {
  maleTotal: number
  femaleTotal: number
  cities: GeoGenderBreakdown
  states: GeoGenderBreakdown
  /** Echo of the requested onboarding-completed range; absent/null means all-time. */
  start?: string | null
  end?: string | null
}

export interface AgeGenderCount {
  age: number
  male: number
  female: number
  unknown: number
}

export interface AdminAgeByGenderResponse {
  maleTotal: number
  femaleTotal: number
  unknownTotal: number
  missingDobCount: number
  byAge: AgeGenderCount[]
  /** Echo of the requested onboarding-completed range; absent/null means all-time. */
  start?: string | null
  end?: string | null
}

/** Expected metric keys from `GET …/analytics/otp` (each backed by auth_info timestamps). */
export type OtpAnalyticsMetricKey = 'otp_requested' | 'otp_success' | 'otp_failed'

// --- User profile (nested on user detail + sales detail) ---

export type ProfileStatus = 'APPROVED' | 'PENDING' | 'REJECTED'
export type BioModerationStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
export type AccountStatus = 'ACTIVE' | 'DELETED' | 'BANNED'
export type ContactPrivacy = 'PREMIUM' | 'PREFERENCE'
export type MediaModerationState = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
export type GalleryVisibility = 'OPEN' | 'BLUR_ALL' | 'SHOW_TO_LIKED'

export interface BasicDetails {
  profileCreatedFor?: string | null
  fullName?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  maritalStatus?: string | null
  height?: number | null
  city?: string | null
  state?: string | null
  country?: string | null
  ethnicity?: string | null
}

export interface Location {
  latitude: number
  longitude: number
  updatedAt?: IsoInstant | null
}

export interface CareerEducation {
  education?: string | null
  profession?: string | null
  industry?: string | null
  incomeBandId?: string | null
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  incomeCurrency?: string | null
  savingAssetsBandId?: string | null
  savingAssetsLabel?: string | null
  savingAssetsCurrency?: string | null
  savingAssetsUsd?: number | null
}

export interface FaithPractice {
  sect?: string | null
  caste?: string | null
  islamicDress?: string | null
  religiousPractice?: string | null
  bornMuslim?: string | null
  faithPoints?: string[] | null
}

export interface Personality {
  personalityPoints?: string[] | null
}

export interface Health {
  smoke?: string | null
  alcohol?: string | null
  emotionalWellBeing?: string | null
  therapyStatus?: string | null
  physicalHealth?: string | null
  marryingWithHealthChallenges?: string | null
  halalFood?: string | null
}

export interface Family {
  familyType?: string | null
  familyStatus?: string | null
  fatherOccupation?: string | null
  motherOccupation?: string | null
  brothers?: string | null
  sisters?: string | null
}

export interface Media {
  publicId?: string | null
  url?: string | null
  type?: string | null
  orderIndex?: number
  createdAt?: IsoInstant | null
  accessMode?: string | null
  format?: string | null
  moderationState?: MediaModerationState | null
  moderationReasons?: string[] | null
  moderationQueuedAt?: IsoInstant | null
  moderationAttemptCount?: number
  lastModerationError?: string | null
  decidedAt?: IsoInstant | null
}

export interface MediaGallery {
  items?: Media[] | null
  visibility?: GalleryVisibility | null
}

export interface Age {
  minAge?: number | null
  maxAge?: number | null
}

export interface Height {
  minHeight?: number | null
  maxHeight?: number | null
}

export interface FilterField<T> {
  values?: T | null
  isStrict?: boolean
}

export interface PartnerPreferences {
  age?: Age | null
  country?: string[] | null
  sect?: string[] | null
  height?: FilterField<Height> | null
  maritalStatus?: FilterField<string[]> | null
  state?: FilterField<string[]> | null
  city?: FilterField<string[]> | null
  caste?: FilterField<string[]> | null
  ethnicity?: FilterField<string[]> | null
  education?: FilterField<string[]> | null
  profession?: FilterField<string[]> | null
  savingAssets?: FilterField<string | null> | null
  income?: FilterField<string | null> | null
  religiousPractice?: FilterField<string[]> | null
  bornMuslim?: FilterField<string | null> | null
  smoke?: FilterField<string | null> | null
  alcohol?: FilterField<string | null> | null
  islamicDress?: FilterField<string[]> | null
}

export interface UserProfile {
  id?: string | null
  userId?: string | null
  phone?: string | null
  memberId?: string | null
  onboardingComplete?: boolean
  onboardingCompletedAt?: IsoInstant | null
  profileComplete?: boolean
  profileCompletedAt?: IsoInstant | null
  firstProfileCompletedAt?: IsoInstant | null
  profileCreationPercentage?: number
  basicDetails?: BasicDetails | null
  careerEducation?: CareerEducation | null
  faithPractice?: FaithPractice | null
  personality?: Personality | null
  health?: Health | null
  family?: Family | null
  mediaGallery?: MediaGallery | null
  partnerPreferences?: PartnerPreferences | null
  bio?: string | null
  bioModerationStatus?: BioModerationStatus | null
  bioModerationReasons?: string[] | null
  bioModeratedAt?: IsoInstant | null
  subscribed?: boolean
  lastSeen?: IsoInstant | null
  verifiedProfile?: boolean
  createdAt?: IsoInstant | null
  location?: Location | null
  approvedPhotoCount?: number
  profileStatus?: ProfileStatus | null
  photoFirstApprovedAt?: IsoInstant | null
  contactPrivacy?: ContactPrivacy | null
  accountStatus?: AccountStatus | null
  deletedAt?: IsoInstant | null
  purgeAt?: IsoInstant | null
}

// --- Users ---

export interface AdminUserSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  city: string | null
  state: string | null
  country: string | null
  subscribed: boolean
  profileStatus: string | null
  accountStatus: string | null
  createdAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
}

export interface AdminUserSearchResponse {
  items: AdminUserSummary[]
  page: number
  size: number
  total: number
}

export interface AdminUserDetailResponse {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  city: string | null
  state: string | null
  country: string | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  otpVerified: boolean
  profileRegistered: boolean
  signupAt: IsoInstant | null
  otpVerifiedAt: IsoInstant | null
  onboardingCompletedAt: IsoInstant | null
  profileCompletedAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
  reportsAgainstUser: number
  blocksByUser: number
  blocksAgainstUser: number
  activeMatches: number
  initiatedChats: number
  interactionsSent: number
  profile: UserProfile
}

export type ProfileReviewCode =
  | 'SELFIE_REQUIRED'
  | 'SELFIE_FACE_MISMATCH'
  | 'GENDER_MISMATCH'
  | 'NSFW_BANNED'
  | 'GENDER_CHANGED_PENDING_REVIEW'

export type ProfileStatusQueue = 'REJECTED' | 'PENDING'

/** Query filter for basicDetails.profileCreatedFor buckets (omit = Any). */
export type ProfileCreatedForFilter = 'SELF' | 'NON_SELF'

/** Query filter for profile bio presence (omit = Any). */
export type BioFilter = 'AVAILABLE' | 'NOT_AVAILABLE'
export type PlatformFilter = 'IOS' | 'ANDROID'
export type InterestReceivedFilter = 'RECEIVED' | 'NONE'

export interface AdminReviewQueueItem {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  profileCreatedFor: string | null
  city: string | null
  state: string | null
  country: string | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  verifiedProfile: boolean
  createdAt: IsoInstant | null
  onboardingCompletedAt: IsoInstant | null
  reviewStatus: string | null
  reviewCode: string | null
  reviewMessage: string | null
  faceSimilarity: number | null
  liveSelfiePublicId: string | null
  liveSelfieUrl: string | null
  reviewedPrimaryPublicId: string | null
  reviewedPrimaryUrl: string | null
  reviewSubmittedAt: IsoInstant | null
  reviewReviewedAt: IsoInstant | null
  canForceApprove: boolean
  profile: UserProfile
}

export interface AdminReviewQueueResponse {
  items: AdminReviewQueueItem[]
  page: number
  size: number
  total: number
}

export interface AdminForceApproveReviewResponse {
  userId: string | null
  memberId: string | null
  previousProfileStatus: string | null
  previousReviewCode: string | null
  previousReviewStatus: string | null
  profileStatus: string | null
  reviewStatus: string | null
  verifiedProfile: boolean
  success: boolean
  message: string | null
}

export interface ReviewQueueFilters {
  gender?: string
  profileStatus?: ProfileStatusQueue
  reviewCode?: ProfileReviewCode
  profileCreatedFor?: ProfileCreatedForFilter
  start?: IsoInstant
  end?: IsoInstant
  page?: number
  size?: number
}

export interface AdminNonIndianOnboardedItem {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  city: string | null
  state: string | null
  country: string | null
  onboardingCompletedAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  createdAt: IsoInstant | null
}

export interface AdminNonIndianOnboardedResponse {
  start: IsoInstant
  end: IsoInstant
  total: number
  page: number
  size: number
  items: AdminNonIndianOnboardedItem[]
}

export interface NonIndianOnboardedFilters {
  start?: IsoInstant
  end?: IsoInstant
  page?: number
  size?: number
}

/** Subscribed users with current primary gallery photo + live selfie (fraud review). */
export interface AdminSubscribedPhotoAuditItem {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  city: string | null
  state: string | null
  country: string | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  verifiedProfile: boolean
  faceSimilarity: number | null
  primaryPhotoPublicId: string | null
  primaryPhotoUrl: string | null
  liveSelfiePublicId: string | null
  liveSelfieUrl: string | null
  liveSelfieUploadedAt: IsoInstant | null
  createdAt: IsoInstant | null
}

export interface AdminSubscribedPhotoAuditResponse {
  items: AdminSubscribedPhotoAuditItem[]
  page: number
  size: number
  total: number
}

export interface SubscribedPhotoAuditFilters {
  query?: string
  gender?: string
  accountStatus?: AccountStatus
  hasLiveSelfie?: boolean
  page?: number
  size?: number
}

export interface AdminBanUserResponse {
  userId: string
  previousAccountStatus: string | null
  accountStatus: string | null
  alreadyBanned: boolean
}

/** Live Redis pulse: WhatsApp interest slot keys overlapping same-IST-day subscription start. */
export interface AdminWhatsAppSameDaySubscriberItem {
  userId: string
  interestDate: string
  subscribedAt: IsoInstant
  planId: string | null
  planName: string | null
}

export interface AdminWhatsAppSameDaySubscribersResponse {
  whatsappRecipients: number
  sameDaySubscribers: number
  items: AdminWhatsAppSameDaySubscriberItem[]
}

// --- Admin chat conversations ---

export interface AdminChatParticipantCard {
  userId: string
  memberId: string | null
  fullName: string | null
  phone: string | null
}

export interface AdminChatConversationSummary {
  matchId: string
  conversationId: string
  userA: string
  userB: string
  matchedAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
  chatStatus: string | null
  participantA: AdminChatParticipantCard
  participantB: AdminChatParticipantCard
  lastMessageText: string | null
  lastMessageAt: IsoInstant | null
  lastMessageAuthorId: string | null
}

export interface AdminChatConversationSearchResponse {
  start: IsoInstant
  end: IsoInstant
  total: number
  page: number
  size: number
  items: AdminChatConversationSummary[]
}

export interface AdminChatMessageItem {
  sid: string
  authorUserId: string | null
  body: string | null
  sentAt: IsoInstant | null
}

export interface AdminChatMessagesResponse {
  matchId: string
  conversationId: string
  items: AdminChatMessageItem[]
  nextPageToken: string | null
}

export interface ChatConversationsFilters {
  start?: IsoInstant
  end?: IsoInstant
  query?: string
  page?: number
  size?: number
}

export interface ChatMessagesFilters {
  size?: number
  order?: 'asc' | 'desc'
  pageToken?: string
}

// --- Reports ---

export type ReportReason =
  | 'HARASSMENT'
  | 'FAKE_PROFILE'
  | 'INAPPROPRIATE_CONTENT'
  | 'SPAM_OR_SCAM'
  | 'NOT_INTERESTED_IN_THIS_PERSON'
  | 'UNDERAGE_OR_MINOR'
  | 'NUDITY'
  | 'PERSONAL'
  | 'HATE_SPEECH'
  | 'OTHER'

export type ReportTargetType = 'PROFILE' | 'PHOTO' | 'BIO' | 'NAME'

export interface AdminReportSummary {
  reportId: string
  reporterUserId: string
  reportedUserId: string
  reason: ReportReason
  reportTargetType: ReportTargetType
  details: string
  createdAt: IsoInstant
}

export type AdminReportDetailResponse = AdminReportSummary

export interface AdminReportSearchResponse {
  items: AdminReportSummary[]
  page: number
  size: number
  total: number
}

// --- Sales ---

export type AdminSalesStatus =
  | 'CALL_REMAINING'
  | 'IN_PROCESS'
  | 'ALREADY_CALLED'
  | 'CALL_NOT_PICKED'
  | 'CALL_BACK_LATER'
  | 'INTERESTED'
  | 'NOT_INTERESTED'
  | 'CONVERTED'

export type AdminSalesOutcomeReason =
  | 'PRICE_ISSUE'
  | 'NOT_LOOKING_NOW'
  | 'WRONG_NUMBER'
  | 'NO_RESPONSE'
  | 'ALREADY_MARRIED'
  | 'COMPETITOR'
  | 'LANGUAGE_BARRIER'
  | 'OTHER'

export interface AdminSalesNoteEntry {
  text: string
  adminUserId: string | null
  createdAt: IsoInstant
}

export interface AdminSalesLeadSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  /** Profile basicDetails.dateOfBirth (yyyy-MM-dd) */
  dateOfBirth?: string | null
  /** Whole years from dateOfBirth in UTC; null if missing/invalid */
  age?: number | null
  maritalStatus?: string | null
  profileCreatedFor: string | null
  /** true when profile bio is non-blank after trim */
  hasBio: boolean
  bio: string | null
  education: string | null
  profession: string | null
  /** Cloudinary secure URL of primary gallery image */
  primaryImageUrl: string | null
  city: string | null
  state: string | null
  country: string | null
  createdAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  salesStatus: string
  note: string | null
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  leadScore: number
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  updatedAt: IsoInstant | null
}

export interface AdminSalesLeadSearchResponse {
  items: AdminSalesLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminSalesLeadDetailResponse {
  profile: UserProfile
  otpVerified: boolean
  profileRegistered: boolean
  signupAt: IsoInstant | null
  otpVerifiedAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
  reportsAgainstUser: number
  blocksByUser: number
  blocksAgainstUser: number
  activeMatches: number
  initiatedChats: number
  interactionsSent: number
  salesStatus: string
  note: string | null
  notes: AdminSalesNoteEntry[]
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  leadScore: number
  salesCreatedAt: IsoInstant | null
  salesUpdatedAt: IsoInstant | null
}

export type AdminSalesViewScope = 'LIVE' | 'DELETED' | 'ACTIVE'

/** Live sales summary plus last-activity fields from user_daily_activity. */
export interface AdminActiveSalesLeadSummary extends AdminSalesLeadSummary {
  lastActiveAt: IsoInstant | null
  lastActivityDayUtc: IsoInstant | null
}

export interface AdminActiveSalesLeadSearchResponse {
  items: AdminActiveSalesLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminDeletedSalesLeadSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  /** Profile basicDetails.dateOfBirth (yyyy-MM-dd) */
  dateOfBirth?: string | null
  /** Whole years from dateOfBirth in UTC; null if missing/invalid */
  age?: number | null
  maritalStatus?: string | null
  profileCreatedFor: string | null
  /** true when profile bio is non-blank after trim */
  hasBio: boolean
  bio: string | null
  education: string | null
  profession: string | null
  /** Cloudinary secure URL of primary gallery image */
  primaryImageUrl: string | null
  city: string | null
  state: string | null
  country: string | null
  createdAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  salesStatus: string
  note: string | null
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  leadScore: number
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  updatedAt: IsoInstant | null
  softDeletedAt?: IsoInstant | null
  purgedAt?: IsoInstant | null
  deletionAt?: IsoInstant | null
}

export interface AdminDeletedSalesLeadSearchResponse {
  items: AdminDeletedSalesLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminDeletedSalesLeadDetailResponse extends AdminSalesLeadDetailResponse {
  softDeletedAt?: IsoInstant | null
  purgedAt?: IsoInstant | null
  deletionAt?: IsoInstant | null
  authCreatedAt?: IsoInstant | null
}

export interface UpdateSalesStatusRequest {
  status: AdminSalesStatus
  lastCalledAt?: IsoInstant | null
  outcomeReason?: AdminSalesOutcomeReason | null
}

export interface UpdateSalesNoteRequest {
  note: string
  adminUserId: string | null
}

export interface UpdateSalesFollowUpRequest {
  followUpAt?: IsoInstant | null
}

export interface AssignSalesLeadRequest {
  assignedToAdminId?: string | null
}

export type AdminSalesActivityType =
  | 'CLAIMED'
  | 'RELEASED'
  | 'STATUS_CHANGED'
  | 'NOTE_ADDED'
  | 'FOLLOW_UP_SET'
  | 'WHATSAPP_SENT'
  | 'CONVERTED'
  | 'ASSIGNED'

export interface AdminSalesActivityEntry {
  id: string
  userId: string
  type: AdminSalesActivityType
  message: string
  metadata: Record<string, unknown>
  actorEmployeeId: string | null
  createdAt: IsoInstant
}

export interface AdminSalesActivitySearchResponse {
  items: AdminSalesActivityEntry[]
  page: number
  size: number
  total: number
}

export interface CreateAdminSalesCommunicationRequest {
  channel: string
  templateName?: string | null
  note?: string | null
}

export interface AdminSalesConversionSummary {
  userId: string
  memberId: string | null
  fullName: string | null
  phone: string | null
  assignedToAdminId: string | null
  convertedAt: IsoInstant | null
  subscribedAt: IsoInstant | null
}

export interface AdminSalesConversionSearchResponse {
  items: AdminSalesConversionSummary[]
  page: number
  size: number
  total: number
}

/**
 * Per-employee CRM metrics. Activity counts (claimed, calls, notes…) and convertedCount cover the requested
 * [start, end) window; pipeline and follow-up counts are the employee's current snapshot (IST day buckets).
 */
export interface AdminSalesAgentPerformance {
  employeeId: string
  name: string | null
  role: string | null
  staffStatus: string | null
  claimedCount: number
  callsCount: number
  interestedCount: number
  convertedCount: number
  overdueFollowUps: number
  avgMinutesToFirstCall: number | null
  assignedLeads: number
  livePipelineCount: number
  /** CONVERTED among currently assigned leads / assignedLeads × 100; null when nothing assigned */
  conversionRate: number | null
  statusCounts: Partial<Record<AdminSalesStatus, number>>
  dueTodayFollowUps: number
  upcomingFollowUps: number
  notesAdded: number
  statusChanges: number
  followUpsSet: number
  communicationsLogged: number
  releasedCount: number
  lastActivityAt: IsoInstant | null
}

export interface AdminSalesAgentPerformanceResponse {
  start: IsoInstant | null
  end: IsoInstant | null
  /** Follow-up buckets are computed in this zone (Asia/Kolkata) */
  timezone: string
  items: AdminSalesAgentPerformance[]
}

/** `self` = current employee, `all` = every employee, `employee` = one employeeId. */
export type SalesMetricsScope = 'self' | 'all' | 'employee'

export interface SalesSummaryFilters {
  start?: IsoInstant
  end?: IsoInstant
  scope?: SalesMetricsScope
  employeeId?: string
}

export interface AdminSalesSavedViewSummary {
  id: string
  ownerEmployeeId: string
  name: string
  filtersJson: string
  scope?: AdminSalesViewScope
  createdAt: IsoInstant
  updatedAt: IsoInstant
}

export interface AdminSalesSavedViewSearchResponse {
  items: AdminSalesSavedViewSummary[]
  page: number
  size: number
  total: number
}

export interface CreateAdminSalesSavedViewRequest {
  name: string
  filtersJson: string
}

export interface UpdateAdminSalesSavedViewRequest {
  name?: string
  filtersJson?: string
}

export type AdminStaffRole = 'SUPER_ADMIN' | 'SALES_MANAGER' | 'SALES_AGENT' | 'SUPPORT'

export type AdminStaffStatus = 'ACTIVE' | 'DISABLED'

export interface AdminStaffSummary {
  id: string
  employeeId: string
  name: string
  email: string
  phone: string | null
  role: AdminStaffRole
  status: AdminStaffStatus
  createdAt: IsoInstant | null
  updatedAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
}

export interface AdminStaffLoginResponse {
  accessToken: string
  expiresAt: IsoInstant
  scope: string
  roles: string[]
  sessionId: string
  staff: AdminStaffSummary
}

export interface AdminStaffLoginRequest {
  email: string
  password: string
}

// --- Filters ---

export interface AnalyticsFilters {
  start?: IsoInstant
  end?: IsoInstant
  granularity?: GranularityInput
}

export interface GenderMonitoringFilters extends AnalyticsFilters {
  cityLimit?: number
}

export type DropoffGender = 'Male' | 'Female' | 'Unknown'
export type DropoffGenderSource = 'CACHED' | 'CLAIMED' | 'REKOGNITION' | 'UNKNOWN'
export type DropoffGenderFilter = 'ALL' | DropoffGender

export interface AdminOnboardingDropoffUserRow {
  userId: string
  memberId: string | null
  phone: string | null
  createdAt: IsoInstant | null
  mediaCount: number
  gender: DropoffGender
  genderSource: DropoffGenderSource
  genderCheckConfidence: number | null
  primaryPublicId: string | null
}

export interface AdminOnboardingDropoffWithMediaResponse {
  day: string
  dayStart: IsoInstant
  dayEnd: IsoInstant
  maleCount: number
  femaleCount: number
  unknownCount: number
  totalCount: number
  genderFilter: DropoffGenderFilter
  items: AdminOnboardingDropoffUserRow[]
  page: number
  size: number
  total: number
}

export interface OnboardingDropoffFilters {
  day: string
  gender?: DropoffGenderFilter
  page?: number
  size?: number
}

export interface RetentionFilters {
  cohortStart?: IsoInstant
  cohortEnd?: IsoInstant
}

export interface UserSearchFilters {
  query?: string
  profileStatus?: ProfileStatus
  bioModerationStatus?: BioModerationStatus
  accountStatus?: AccountStatus
  gender?: string
  subscribed?: boolean
  createdStart?: IsoInstant
  createdEnd?: IsoInstant
  page?: number
  size?: number
}

export interface ReportSearchFilters {
  start?: IsoInstant
  end?: IsoInstant
  reason?: ReportReason
  fromUserId?: string
  toUserId?: string
  page?: number
  size?: number
}

export interface SalesLeadsFilters {
  start?: IsoInstant
  end?: IsoInstant
  status?: AdminSalesStatus | 'ALL'
  followUpStart?: IsoInstant
  followUpEnd?: IsoInstant
  query?: string
  /** Same semantics as GET /users/search on user_profiles */
  profileStatus?: ProfileStatus
  accountStatus?: AccountStatus
  /** Multi-select exact match on basicDetails.gender */
  gender?: string[]
  /** Maximum birth year (inclusive) — born on or before Dec 31 of that year */
  birthYear?: number
  /** Multi-select exact match on basicDetails.maritalStatus */
  maritalStatus?: string[]
  /** Multi-select exact match on faithPractice.sect (label) */
  sect?: string[]
  /** Multi-select exact match on faithPractice.caste (label) */
  caste?: string[]
  /** SELF | NON_SELF — omit for Any */
  profileCreatedFor?: ProfileCreatedForFilter
  /** AVAILABLE | NOT_AVAILABLE — omit for Any */
  bio?: BioFilter
  /** IOS | ANDROID — omit for Any */
  platform?: PlatformFilter
  /** RECEIVED | NONE — omit for Any (live sales and active sales leads) */
  interestReceived?: InterestReceivedFilter
  /** Exact labels; send as repeated query params */
  education?: string[]
  /** Exact labels; send as repeated query params */
  profession?: string[]
  /** Exact match on basicDetails.country (display name, e.g. India) */
  country?: string
  state?: string[]
  city?: string[]
  /** Hardcoded band id e.g. INC_IN_30_40 — see salesIncomeBands.ts */
  minIncomeBandId?: string
  pool?: boolean
  /** Staff employeeId, or literal UNASSIGNED */
  assignedToAdminId?: string
  assignedToMe?: boolean
  sort?: 'leadScore'
  subscribed?: boolean
  verifiedProfile?: boolean
  page?: number
  size?: number
}

/** Same as SalesLeadsFilters but no accountStatus (archives only). start/end = deletionAt. */
export type DeletedSalesLeadsFilters = Omit<SalesLeadsFilters, 'accountStatus'>

/** Same filter shape as live sales; start/end filter activityDayUtc. */
export type ActiveSalesLeadsFilters = SalesLeadsFilters

/** Date window + pagination for matched-day users sales list. */
export interface MatchedSalesLeadsFilters {
  start?: IsoInstant
  end?: IsoInstant
  page?: number
  size?: number
}

export interface AdminVipLeadSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  /** true when profile bio is non-blank after trim */
  hasBio: boolean
  bio: string | null
  /** Cloudinary secure URL of primary gallery image */
  primaryImageUrl: string | null
  city: string | null
  state: string | null
  country: string | null
  profileCreatedAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  status: string
  note: string | null
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  requestedAt: IsoInstant | null
  lastRequestedAt: IsoInstant | null
  requestCount: number
  vipPlanId: string | null
  vipTitle: string | null
  originalPriceInr: number | null
  discountedPriceInr: number | null
  currency: string | null
  updatedAt: IsoInstant | null
  dateOfBirth?: string | null
  age?: number | null
  maritalStatus?: string | null
  height?: number | null
  profession?: string | null
  education?: string | null
  industry?: string | null
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  verifiedProfile?: boolean
  approvedPhotoCount?: number | null
}

export interface AdminVipLeadSearchResponse {
  items: AdminVipLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminVipLeadDetailResponse {
  profile: UserProfile
  status: string
  note: string | null
  notes: AdminSalesNoteEntry[]
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  requestedAt: IsoInstant | null
  lastRequestedAt: IsoInstant | null
  requestCount: number
  vipPlanId: string | null
  vipTitle: string | null
  originalPriceInr: number | null
  discountedPriceInr: number | null
  currency: string | null
  ctaLabel: string | null
  createdAt: IsoInstant | null
  updatedAt: IsoInstant | null
}

export type VipLeadSort = 'newest' | 'oldest' | 'follow_up' | 'updated'

export interface VipLeadsFilters {
  start?: IsoInstant
  end?: IsoInstant
  status?: AdminSalesStatus
  followUpStart?: IsoInstant
  followUpEnd?: IsoInstant
  query?: string
  /** Multi-select exact match on faithPractice.sect (label) */
  sect?: string[]
  /** Multi-select exact match on faithPractice.caste (label) */
  caste?: string[]
  assignedToAdminId?: string
  assignedToMe?: boolean
  pool?: boolean
  sort?: VipLeadSort
  page?: number
  size?: number
}

export interface VipFollowUpsFilters {
  bucket?: 'due_today' | 'overdue' | 'upcoming'
  assignedToMe?: boolean
  page?: number
  size?: number
}

export interface SalesFollowUpsFilters {
  bucket?: 'due_today' | 'overdue' | 'upcoming'
  assignedToMe?: boolean
  page?: number
  size?: number
}

export interface SalesConversionsFilters {
  start?: IsoInstant
  end?: IsoInstant
  assignedToAdminId?: string
  page?: number
  size?: number
}

export interface SalesAgentPerformanceFilters {
  start?: IsoInstant
  end?: IsoInstant
  scope?: SalesMetricsScope
  employeeId?: string
}

/** IST calendar dates (`yyyy-MM-dd`) for the top-level Performance hub. */
export interface PerformanceDateFilters {
  from?: string
  to?: string
  scope?: SalesMetricsScope
  employeeId?: string
}

export interface SalesActivitiesFilters {
  type?: AdminSalesActivityType
  page?: number
  size?: number
}

/** Razorpay checkout plan as returned by `GET /api/admin/subscriptions/plans`. */
export interface AdminSubscriptionPlan {
  id: string
  tierCode: string | null
  name: string
  billingPeriod: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | string
  billingPeriodCount: number
  displayOrder: number
  tierRank: number
  salesOnly?: boolean
  priceInPaise?: number | null
  currency?: string | null
  verifiedContactsLimit?: number
}

export interface AdminSubscriptionPlanPeriod {
  period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | string
  plans: AdminSubscriptionPlan[]
}

export interface AdminSubscriptionPlansResponse {
  periods: AdminSubscriptionPlanPeriod[]
}

export interface AdminGrantSubscriptionRequest {
  planId: string
  /** Optional override; omit to end after one billing period. */
  endAt?: string
  reference?: string
  note?: string
}

export interface AdminSubscriptionGrantResponse {
  userId: string
  subscriptionId: string
  planId: string
  planName: string
  store: string
  status: string
  startAt: string
  endAt: string
  verifiedContactsRemaining: number
  lifeTogetherAnalysisRemaining: number
  subscribed: boolean
}

export interface AdminRazorpayCheckoutRequest {
  planId: string
}

export interface AdminRazorpayCheckoutResponse {
  planId: string
  planName: string | null
  razorpaySubscriptionId: string
  shortUrl: string | null
  amountInPaise: number | null
  currency: string
  status: string
  reused: boolean
}
