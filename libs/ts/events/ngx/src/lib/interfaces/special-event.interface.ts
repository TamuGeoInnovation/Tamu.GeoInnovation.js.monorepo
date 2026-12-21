import { LayerSource } from '@tamu-gisc/common/types';
import { NotificationProperties } from '@tamu-gisc/common/ngx/ui/notification';
import { SearchSource } from '@tamu-gisc/ui-kits/ngx/search';
import type { SidebarTabId } from '@tamu-gisc/aggiemap/ngx/ui/desktop';

export interface EventConfiguration {
  /**
   * Unique identifier for the event. This is partially used to store the specific event settings in storage
   * and to identify the event in the application.
   */
  id: string;

  /**
   * The name of the event. This is used for display purposes. For example, in the event selection dropdown.
   */
  name: string;

  /**
   * The name of the application. This is used for display purposes. For example, as a title in the application.
   */
  applicationName: string;

  /**
   * The short name of the application. This is used for display purposes. Used in places where the long name would create
   * layout issues.
   */
  shortApplicationName: string;

  /**
   * Text to display to the user on the builder intro screen.
   *
   * This text gets merged with the event name with the template form:
   *
   * `${event.introductionText} ${event.name}`
   *
   * A default placeholder is thus provided if no introduction text is provided.
   */
  introductionText?: string;

  /**
   * The event dates. This is used to display the event dates to the user.
   *
   * This can be a string, date, or number
   *
   * - If a string is provided, it should be a valid date string that can be parsed by the
   * `Date` constructor.
   *
   * - If a number is provided, it should be a valid epoch timestamp.
   *
   * - If a date is provided, it should be a valid date object.
   */
  eventDates: Array<string | Date | number>;

  /**
   * Whether `eventDates` are separate occasions or one occasion across several days, which decides how the events
   * calendar feed (`/events.ics`) lists them (#4107).
   *
   * - `'separate-occasions'`, the default: one calendar entry per date. A season's home games are seven games, not one
   *   block from September to November.
   * - `'one-occasion'`: one entry from the first date to the last, as commencement over four days is one thing to
   *   attend. The dates must then be consecutive days; a gap fails the build, because a gap means separate occasions.
   *
   * Declared, never worked out from the dates: baseball's weekend series are consecutive days and still three games.
   */
  eventDatesAre?: 'separate-occasions' | 'one-occasion';

  /**
   * Optional external URL linking to the event's official schedule page.
   * When provided, the event date display in the builder is rendered as a clickable link.
   *
   * A list when the event's dates are published on more than one page, as tennis's are on the men's
   * and the women's schedules. `tools/event-dates` reads every page listed (#2050).
   */
  scheduleUrl?: string | string[];

  /**
   * Overrides the text of the notice shown once the latest `eventDates` entry has passed (#2068). Any
   * field left out keeps the default wording, and omitting this property keeps the default notice.
   * `message` and `followupMessage` are shown one after the other.
   *
   * Used by maps that stay useful after their dates, such as a seasonal map that remains published
   * year-round but should tell users the season is over.
   */
  eventPassedWarning?: {
    title?: string;
    message?: string;
    followupMessage?: string;
  };

  mapCenter?: [number, number];

  zoom?: number;

  /**
   * Enables rendering resolved selection notes in shared UI surfaces like the map sidebar.
   *
   * Defaults to `false` when omitted so existing events are unaffected.
   */
  enableResolvedSettingNotes?: boolean;

  /**
   * Allows legend entries to expose visibility toggles when supported by the consuming UI.
   *
   * Defaults to `false` when omitted.
   */
  legendAllowVisibilityToggle?: boolean;

  /**
   * Groups child legend items under their primary parent label when supported by the consuming UI.
   *
   * Defaults to `false` when omitted.
   */
  legendCombineChildrenUnderPrimary?: boolean;

  /**
   * Events can have exceptions for default map layers. This property allows for the ability to
   * define a set of default layer overrides that apply to a specific event.
   *
   * For example, a layer with id 'construction_zone-layer' can be set to not be visible by default:
   *
   * ```
   *  {
   *   "construction_zone-layer": {
   *     "listMode": 'hide',
   *     "native": {
   *       "visible": false
   *     }
   * }
   * ```
   */
  defaultLayerOverrides?: Record<string, Partial<LayerSource>>;

  /**
   * Layers that poll their service every minute, so a visitor with the map open sees a game-day edit - a lot
   * closed, a closure drawn - without a reload (#2581). ArcGIS refetches only when the service's `lastEditDate`
   * moves, so the poll costs almost nothing while nobody is editing.
   *
   * Declared here, in the event's own definition, so that whether a map refreshes is read where everything
   * else about it is. `layers` names each layer that refreshes, because a map's layers differ: football polls
   * only its lots. `enabled: false` keeps the list for when the map's owner wants it on. The settings service
   * applies it (`EventSettingsService.eventLayerSources`); no layer definition sets `refreshInterval` itself.
   */
  gameDayRefresh?: { enabled: boolean; layers: string[] };

  /**
   * Toast notification configuration for the event. If provided, a toast notification will be
   * displayed when the event is active. This uses the same properties as NotificationProperties
   * from the notification service.
   */
  toast?: NotificationProperties;

  /**
   * The series this event belongs to, such as the 150th anniversary events.
   *
   * Supplies a shared notification icon, so a definition says what the event *is* rather than which
   * file to draw. See `EVENT_SERIES_ICONS`.
   */
  series?: string;

  /**
   * A notice shown once per session when this map opens, in a modal like the event-passed warning.
   *
   * For something a visitor must see before using the map and that the map itself cannot show - a
   * venue change, a closure, a date move. The toast above is the short version on the main map; this
   * is the full version on the map itself.
   *
   * Dismissal lasts for the browser session rather than forever: these notices are usually about an
   * event days away, and someone who dismissed it on Wednesday still needs it on Friday.
   */
  notice?: MapNotice;

  /**
   * Determines which builder step should open after intro.
   *
   * - `accommodations`: standard flow
   * - `review`: skip intermediate accommodations pages and go directly to review
   */
  builderStartStep?: 'accommodations' | 'review';

  /**
   * Text to display on the review step.
   */
  reviewText?: string;

  /**
   * Optional layer id whose features are briefly flashed (highlighted) once the event map finishes
   * loading and framing. Use it to draw the user's eye to a focal feature tied to a builder
   * selection - for example, the residence hall the user chose.
   *
   * Generic and opt-in: omit to disable. The layer's active definition expression is honored, so
   * only the currently-shown features flash.
   */
  flashLayerId?: string;

  /**
   * Optional informational panel rendered in the right-hand sidebar above the layer list and legend.
   *
   * Used to surface reference content that lives outside of the map data - for example, the
   * Break / Summer Parking dates that Transportation Services enforcement relies on.
   */
  sidebarInfo?: SidebarInfoPanel;

  /**
   * Layer ids that behave as a mutually-exclusive set: turning one on automatically turns the
   * others in the set off (radio-button behavior). Honored by the EventService once the layers
   * load and applies to visibility toggles from both the Layers (TOC) list and the legend.
   *
   * Defaults to no exclusivity when omitted, so existing events are unaffected.
   */
  exclusiveLayerIds?: string[];

  /**
   * `campus` opens the map on the campus basemap every time - the vector tiles, as `aggiemapBasemap()`
   * gives them (#2515) - rather than on the basemap the
   * visitor last chose on any map. An explicit `?basemap=` in the link still wins.
   *
   * For a map that is read against campus itself, such as tailgating's tents and zones. Defaults to the
   * visitor's saved basemap, or Topographic, when omitted.
   *
   * `campus-raster` does the same with the raster campus basemap, Aggieland raster, October 2026, in
   * every environment.
   *
   * `campus-light` does the same with the light campus basemap, `Hosted/VTLight` on production and
   * `Hosted/BaseMap_Light_20261217a` on development (`campusLightBasemapUrl`). It is what the parking and event maps
   * open on (#4214), and each of them declares it in its own definition, since a field a map does not write down is
   * one the map builder cannot offer.
   */
  basemap?: 'campus' | 'campus-raster' | 'campus-light';

  /**
   * Layer ids that should always appear in the legend, even when they start hidden by default.
   * The legend normally only lists layers that have been visible at least once; use this to keep
   * an off-by-default layer listed (for example, the "off" half of a mutually-exclusive group).
   *
   * Defaults to none when omitted, preserving existing legend behavior for other events.
   */
  legendForceShowLayerIds?: string[];

  /**
   * When `true`, the map never loads the desktop/mobile sidebar (search, trip planner, settings,
   * legend, layers, basemap, etc.) or its associated overlay buttons. Used for "kiosk" style maps
   * that are meant to be embedded elsewhere (for example, in a mobile app webview) with a preset
   * set of visible layers and no user-facing controls.
   *
   * Defaults to `false` when omitted so existing events are unaffected.
   */
  hideSidebar?: boolean;

  /**
   * When `true`, hides the toggleable data-layer controls (`tamu-gisc-layer-list` and
   * `tamu-gisc-legend`) from the "Features" sidebar tab while keeping search, directions, and
   * settings available. Used for satellite-campus maps, which only ever show a single basemap and
   * therefore have nothing for the user to toggle.
   *
   * Defaults to `false` when omitted so existing events are unaffected.
   */
  hideLayerToggle?: boolean;

  /**
   * Overrides the default TAMU branding block shown at the top of the sidebar with a single image
   * (for example, a campus-specific icon/logo) at this URL. When omitted, the default TAMU block is
   * shown as usual.
   */
  brandingIconUrl?: string;

  /**
   * Restricts which side panel tabs (`SIDEBAR_TABS`) are shown, in addition to
   * `hideSidebar`/`hideLayerToggle`. Used for satellite-campus maps, which have no TAMU routing
   * network data for that campus, so "Directions" would otherwise silently attempt (and fail) to
   * route against the main College Station network.
   *
   * When omitted, all tabs are shown as usual.
   */
  sidebarTabs?: SidebarTabId[];

  /**
   * Search sources scoped specifically to this map, used instead of the application-wide search
   * sources. Used for satellite-campus maps, where search should only ever query that campus's own
   * basemap data, never the main College Station search sources.
   *
   * When omitted, the sidebar search falls back to the application-wide search sources as usual.
   */
  searchSources?: SearchSource[];

  /**
   * When `true`, this map's searchable sources are searched alongside the application-wide ones
   * (buildings, parking), listed first, rather than replacing them: the sidebar searches
   * `EventSettingsService.configuredSearchSources()`. For a campus map whose own features - tailgating's
   * tents and named areas - should be found alongside the buildings around them.
   *
   * Defaults to `false`, which keeps a satellite campus's search to its own data.
   */
  searchSourcesWithCampus?: boolean;

  /**
   * Which of this map's building attributes the shared building popup (`CampusBuildingPopupComponent`)
   * shows. Each satellite campus publishes its buildings with different fields, so each campus declares
   * its own (#1463).
   */
  buildingPopup?: BuildingPopupFields;
}

/**
 * A map's building fields, as the shared building popup reads them. Every entry names an attribute
 * field on the map's buildings layer, except `address.state`, which is the value itself: no campus
 * layer carries a state field.
 */
export interface BuildingPopupFields {
  /**
   * The buildings layer's id. A building chosen from search carries no layer, so its copy link names
   * this one, and opens the building exactly as a link copied from a clicked building does.
   */
  layerId: string;

  /**
   * Fields tried in order for the popup's title; the first with a value wins. List the best name first
   * and the abbreviation last.
   */
  title: string[];

  /**
   * Field holding the building number, shown as "Building <number>" as on the main map.
   */
  number?: string;

  /**
   * Address fields, where the layer has them.
   */
  address?: {
    street: string;
    city: string;
    zip: string;
    state: string;
  };

  /**
   * Field holding the building's abbreviation, used for the copy link when the building has no
   * number (#1481). Named explicitly rather than taken as the last of `title`, so a campus that
   * reorders its title fields does not quietly change what its shared links say.
   */
  abbreviation?: string;
}

/**
 * Static informational content rendered in the right-hand sidebar above Layers and Legend.
 */
export interface SidebarInfoPanel {
  sections: Array<SidebarInfoSection>;
}

export interface SidebarInfoSection {
  heading: string;
  subheading?: string;
  items?: Array<string>;

  /**
   * Optional per-section style overrides. When omitted, the section inherits the same look
   * as the Layers and Legend panels (heading from `.sidebar-component-name`, content from
   * `.sidebar-component-content-container`). Use this to opt-in to event-specific accent
   * colors or typography from the definition file.
   */
  styleOverrides?: SidebarInfoSectionStyleOverrides;
}

export interface SidebarInfoSectionStyleOverrides {
  heading?: Record<string, string>;
  subheading?: Record<string, string>;
  items?: Record<string, string>;
  item?: Record<string, string>;
}

/**
 * Representation of key-value pairs that define how the event map should be configured.
 */
export interface EventSettings extends Record<string, string | boolean | number | null | undefined> {
  /**
   * Whether or not the user requires accessible accommodations
   */
  accessible?: boolean;
}

/**
 * Object representing an event accommodation/options that can be selected by the user to customize the event map.
 */
export interface SpecialEventOption {
  /**
   * The value of the option. This is used to store the option in local store.
   */
  value: string;

  /**
   * Title of the option. This is used to display the option to the user.
   */
  label: string;

  /**
   * Description of the option. This is used to provide more information to the user.
   */
  description: string;

  /**
   * Short description of the option. This is used to provide a brief description to the user in summary views.
   */
  shortDescription: string;

  /**
   * Optional display layout used by the builder accommodations step.
   */
  uiType?: 'default' | 'date-card-grid' | 'grouped-card-grid' | 'binary';

  /**
   * Optional visibility condition. When present, this option is only shown as a builder step (and only
   * treated as required) when another option's saved value is one of `equalsAnyOf`.
   *
   * This enables conditional/branching builder flows without affecting events that omit it. For example,
   * an Entry/Exit `direction` step can be shown only for the transportation modes that have both directions:
   *
   * ```
   * visibleWhen: { setting: 'transport-type', equalsAnyOf: ['12th-man', 'parkmobile', 'micromobility'] }
   * ```
   *
   * An array of conditions is satisfied when *any* of them match, which allows a step shared by two
   * branches of the flow to be gated on either branch:
   *
   * ```
   * visibleWhen: [
   *   { setting: 'transport-type', equalsAnyOf: ['micromobility'] },
   *   { setting: 'vehicle-type', equalsAnyOf: ['parkmobile', 'presale'] }
   * ]
   * ```
   *
   * A condition whose gating option is itself hidden never matches, so a stale saved value for a step
   * that no longer applies cannot keep a dependent step visible.
   *
   * The referenced `setting` should generally appear earlier in the options array so its value is already
   * chosen by the time this option would be shown.
   */
  visibleWhen?: SpecialEventOptionVisibilityCondition | Array<SpecialEventOptionVisibilityCondition>;

  choices: Array<EventAccommodationOption>;

  effects: {
    layers?: Array<{
      /**
       * Layer ID of the layer that will be affected by the option.
       */
      layerId: string;

      /**
       * The published layer field id. Only used when simple input/output conversions are needed.
       *
       * Is not used when an expression is provided.
       */
      field?: string;

      /**
       * Since the effecting fields are not always the same across affecting layers, this property is used to
       * define the conversion between the input value and the output value.
       *
       * Consider the the tables A and B with their respective fields X and Y
       *
       * Table A
       * --------
       * Field X: Possible values are '1', '2', '3'
       *
       * Table B
       * --------
       * Field Y: Possible values are 'A', 'B', 'C'
       *
       * Where the `field` and `options` values are a perfect 1:1 match there is no need to define a conversion.
       *
       * However, in the case of Table B, the values are not the same. In this case, a conversion would be defined as:
       *
       * ```
       * conversions: [
       * { input: 'A', output: '1' },
       * { input: 'B', output: '2' },
       * { input: 'C', output: '3' }
       * ]
       * ```
       *
       */
      conversions?: Array<ISpecialEventOptionEffectsConversion>;
    }>;
  };
}

/**
 * A single gating condition used by {@link SpecialEventOption.visibleWhen}.
 */
export interface SpecialEventOptionVisibilityCondition {
  /**
   * The `value` (key) of another {@link SpecialEventOption} whose saved selection gates this option.
   */
  setting: string;

  /**
   * This option is only visible/required when the gating setting's saved value is one of these.
   */
  equalsAnyOf: Array<string | number | boolean>;
}

export enum ConversionDeconflictingStrategy {
  REPLACE = 'replace',
  IGNORE = 'ignore',
  APPEND_AND = 'append-and',
  APPEND_OR = 'append-or'
}

interface ISpecialEventOptionEffectsConversion {
  /**
   * The input value of the conversion. This is the value that will be used to determine the output value. Typically an event accommodation choice
   */
  input: string;

  /**
   * Given an input value, this is the output value that will be used to set the definition expression on the layer. Useful for simple input/output conversions.
   *
   * This is not used when an expression is provided.
   */
  output?: string | number | boolean;

  /**
   * Given an input value, this is used to set a raw definition expression on the source layers, which is useful for more complex expressions.
   */
  expression?: string;

  /**
   * Object of layer properties that will be merged and overwritten in the source layer source.
   *
   * This enables the ability to, for example, show/hide layers based on accommodation selections.
   */
  propOverrides?: Partial<Omit<LayerSource, 'type' | 'id' | 'title' | 'url'>>;

  /**
   * If a layer is affected by multiple effects, this property determines how the effects are applied.
   *
   * - `replace` will replace the current definition expression with the new one.
   * - `ignore` will ignore the new definition expression.
   * - `append-and` will append the new definition expression with an `AND` operator.
   * - `append-or` will append the new definition expression with an `OR` operator.
   */
  deconflictingStrategy?: ConversionDeconflictingStrategy;
}

/**
 * A collection of special event options that can be selected by the user to customize the event map.
 */
export type SpecialEventOptions = Array<SpecialEventOption>;

export interface EventAccommodationOption {
  /**
   * The value of the option. This is the result of a user selection for a given accommodation.
   */
  value: string | boolean | number;

  /**
   * The label of the option. This is used to display the option to the user.
   */
  label: string;

  /**
   * Optional secondary label for specialized UI layouts.
   */
  secondaryLabel?: string;

  /**
   * Optional group name for grouped card layouts.
   */
  group?: string;

  /**
   * Optional note that can be surfaced by events that opt into resolved setting notes.
   */
  note?: string;

  /**
   * Optional map view applied once the event layers load when this choice is the active selection.
   *
   * Use this to recenter the map on a fixed location tied to a builder choice (for example, a session
   * whose drop-off location differs from other sessions). When provided, it takes precedence over the
   * configuration-level `mapCenter`/`zoom` and avoids any feature-extent computation, giving precise,
   * hand-tunable control over the framing.
   */
  mapView?: {
    /**
     * Map center as `[longitude, latitude]`.
     */
    center: [number, number];

    /**
     * Optional zoom level. When omitted, the current view zoom is preserved.
     */
    zoom?: number;
  };
}

export interface ResolvedEventSetting {
  key: string;
  shortDescription: string;
  option: {
    value: string | boolean | number | null;
    label: string;
    note?: string;
  } | null;
}

export type ResolvedEventSettings = Array<ResolvedEventSetting>;

export interface IMapConfigurationBase {
  configuration: EventConfiguration | null;
  options: SpecialEventOptions | null;
  references: Record<string, string> | null;
  sources: Array<LayerSource> | null;

  /**
   * A new version of the map that its owner has so far published only on the development GIS server,
   * drawn in place of `sources` wherever that server is read (`readsDevelopmentGisServer()`: a dev host,
   * not localhost) (#2001).
   *
   * Nothing without a production service is visible on production, so production keeps drawing
   * `sources` until the owner publishes the new version there. Then these become `sources` and this is
   * removed. Their services are listed in `DEVELOPMENT_ONLY_SERVICES` (test/smoke/aggiemap), so the
   * smoke suite fails if production ever requests one.
   */
  developmentSources?: Array<LayerSource>;

  /**
   * The issue keeping this whole map off production, when it is not ready for the public (#2712).
   *
   * Where development-only features are off (`TestingService.isTesting`), the map is not listed anywhere
   * and its links go to the main map, so production never requests its services. Those services are
   * listed in `DEVELOPMENT_ONLY_SERVICES` (test/smoke/aggiemap), so the smoke suite fails if production
   * ever requests one. The maintainer decides when a map moves to production; then this is removed and the
   * services come out of that list together (#1229).
   *
   * Unlike `discover.visible: false`, which keeps a map out of the listings on every environment and leaves its
   * link working, this keeps the map itself off production, and lists it on development (#1704).
   */
  developmentOnly?: string;

  /**
   * If the map should be discoverable in the Discover application, this property should be set to an object that conforms to the DiscoverMetadata interface.
   */
  discover?: DiscoverMetadata | null;
}

interface ISpecialEventRoot extends IMapConfigurationBase {
  type: 'special-event';
}

interface IGeneralMapRoot extends IMapConfigurationBase {
  type: 'general-map';
}

export type AggiemapCustomMapConfiguration = ISpecialEventRoot | IGeneralMapRoot;

/**
 * High-level discover grouping used by the tabbed Discover page UI.
 *
 * `kiosk` maps are intentionally excluded from every generic discover grouping (search, "All
 * Events", parking columns, quick links) - they are only ever surfaced in the dedicated,
 * development-only "Kiosk Maps" section. See `DiscoveryService.getKioskDiscoverApplications`.
 */
export type DiscoverMapType =
  | 'parking'
  | 'campus'
  | 'athletics'
  | 'operations'
  | 'satellite-campus'
  | 'kiosk'
  | '150'
  // Getting around campus rather than leaving a car somewhere: micromobility, buses and sustainable
  // transportation (#2737).
  | 'transportation';

/**
 * Metadata used to represent a map in the Discover application.
 */
export interface DiscoverMetadata {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  keywords?: string[];
  /**
   * Whether the map is in the listings and search. Defaults to `true` when omitted.
   *
   * `false` means "not in the listings or search" on **every** environment, development included, dev's All Events
   * list too; the map's link still works (#1704). It is for a map kept only so old links resolve, such as the undated
   * Move Out. It once meant "not in production's listings", so development listed
   * what production did not. A map that should be listed on development only is `developmentOnly` instead.
   */
  visible?: boolean;
  /**
   * Where the map is in its life. Omitted means current.
   *
   * `retired` is for an event that is over. The definition stays, so a link already shared still
   * resolves, but search and the listing pages leave the map out on every environment, and the smoke
   * suite and the GIS services check skip it. Only dev's All Events list, which keeps every event,
   * still shows it. That is the difference from `visible: false`, which is for a map that is not over
   * but is reached by link only (#1098, #1704).
   *
   * Other stages, such as `upcoming` or `seasonal`, can be added when something needs to act on them.
   */
  status?: 'retired';
  /**
   * Optional labels to display on the application card (e.g., "New", "Beta", etc.)
   *
   * These will generally be used as chips or badges and are intended to be used to supplement the `type` field.
   */
  labels?: string[];
  source: 'internal';
  /**
  /**
   * `satellite-campus` identifies a single-basemap map for a TAMU campus other than College Station
   * (Galveston, McAllen, DC, etc.). It resolves to the `/campus/:id` route, is excluded from the
   * general "Search Maps" list, and is instead surfaced only via the dedicated Campus Maps listing
   * page.
   *
   * `kiosk` identifies a sidebar-free, preset-layer map meant to be embedded elsewhere (for example,
   * in a mobile app webview). It resolves to the `/kiosk/:id` route and is never listed in the
   * normal discover search, "All Events", or column groupings.
   */
  type: 'event' | 'parking' | 'operations' | 'satellite-campus' | 'kiosk';
  /**
   * Optional tab grouping override for the Discover page.
   *
   * When omitted, consuming UIs can derive a sensible default from `type`.
   */
  mapType?: DiscoverMapType;

  /**
   * The detail pages this map is listed on, when it belongs on more than one.
   *
   * A single home is the common case, so `mapType` stays. Some maps belong in two places at
   * once: the 150th anniversary maps are campus events and also members of the anniversary
   * set, and should appear under both without either listing losing them.
   *
   * When set, this replaces `mapType` rather than adding to it, so a map keeping its existing
   * home must name that here as well.
   */
  mapTypes?: DiscoverMapType[];

  /**
   * Optional sub-category used to group parking maps into named columns (General / Business / Permit)
   * on the Parking Maps page. Only relevant when `mapType` resolves to `parking`. When omitted, a
   * parking map falls back to the `general` column.
   */
  parkingCategory?: ParkingCategory;

  /**
   * Optional column key used by map pages that render named columns.
   * When omitted, the page should fall back to a safe default layout.
   */
  columnKey?: string;

  /**
   * Marks a discoverable map as eligible for the Quick Links section on the All Maps pages.
   * Defaults to `false` when omitted.
   */
  showInQuickLinks?: boolean;

  /**
   * Controls the order of the map within the Quick Links section when `showInQuickLinks` is true.
   * Lower values appear first. Invalid or duplicate values fall back to a safe default order.
   */
  quickLinkOrder?: number;
}

/**
 * Sub-grouping for parking maps on the Parking Maps page.
 */
export type ParkingCategory = 'general' | 'business' | 'permit';

/**
 * A one-off notice for a map, shown once per browser session.
 */
export interface MapNotice {
  /** Heading. Short - it renders large and centred. */
  title: string;

  /** The lead sentence: what changed. */
  message: string;

  /** Supporting lines, one paragraph each. Times, addresses, parking, anything unchanged. */
  details?: string[];

  /** Dismiss button text. Defaults to `OK`. */
  acknowledgeText?: string;

  /**
   * Identifies the notice for session dismissal. Change it and everyone sees the notice again, which
   * is what you want when the content changes rather than being withdrawn.
   */
  sessionKey: string;
}
