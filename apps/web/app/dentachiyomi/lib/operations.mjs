export const ABOUT = 'query About { aboutServer { name version } }';

export const SOURCES = 'query Sources { sources { nodes { id name displayName lang iconUrl supportsLatest } } }';

export const EXTENSIONS = `query Extensions { extensions { nodes {
  pkgName name lang versionName iconUrl isInstalled hasUpdate isObsolete contentWarning
} } }`;

export const FETCH_EXTENSIONS = 'mutation FetchExtensions { fetchExtensions(input: {}) { extensions { pkgName } } }';

export const UPDATE_EXTENSION = `mutation UpdateExtension($id: String!, $patch: UpdateExtensionPatchInput!) {
  updateExtension(input: {id: $id, patch: $patch}) { extension { pkgName isInstalled hasUpdate } }
}`;

export const STORES = 'query Stores { extensionStores { nodes { name indexUrl } } }';

export const ADD_STORE = `mutation AddStore($indexUrl: String!) {
  addExtensionStore(input: {indexUrl: $indexUrl}) { extensionStore { indexUrl } }
}`;

export const REMOVE_STORE = `mutation RemoveStore($indexUrl: String!) {
  removeExtensionStore(input: {indexUrl: $indexUrl}) { extensionStore { indexUrl } }
}`;

export const SOURCE_MANGA = `mutation SourceManga($source: LongString!, $type: FetchSourceMangaType!, $page: Int!, $query: String, $filters: [FilterChangeInput!]) {
  fetchSourceManga(input: {source: $source, type: $type, page: $page, query: $query, filters: $filters}) {
    hasNextPage mangas { id title thumbnailUrl }
  }
}`;

export const MANGA = `query Manga($id: Int!) {
  manga(id: $id) { id title thumbnailUrl author artist description genre status initialized inLibrary source { displayName } categories { nodes { id } } }
  categories { nodes { id name order } }
  chapters(condition: {mangaId: $id}, order: [{by: SOURCE_ORDER, byType: DESC}]) {
    nodes { id name chapterNumber scanlator uploadDate sourceOrder mangaId isRead isBookmarked isDownloaded lastPageRead }
  }
}`;

export const FETCH_MANGA = `mutation FetchManga($id: Int!) {
  fetchMangaAndChapters(input: {id: $id, fetchManga: true, fetchChapters: true}) { manga { id } chapters { id } }
}`;

export const CHAPTER_PAGES = `mutation ChapterPages($id: Int!) {
  fetchChapterPages(input: {chapterId: $id}) { pages chapter { id name mangaId sourceOrder isRead isBookmarked lastPageRead } }
}`;

// Library

export const LIBRARY = `query Library {
  mangas(condition: {inLibrary: true}) { nodes {
    id title thumbnailUrl status unreadCount downloadCount inLibraryAt
    latestUploadedChapter { uploadDate } categories { nodes { id } }
  } }
  categories { nodes { id name order default } }
}`;

export const SET_LIBRARY = `mutation SetLibrary($id: Int!, $inLibrary: Boolean!) {
  updateManga(input: {id: $id, patch: {inLibrary: $inLibrary}}) { manga { id inLibrary } }
}`;

export const SET_CATEGORIES = `mutation SetCategories($id: Int!, $categories: [Int!]!) {
  updateMangaCategories(input: {id: $id, patch: {clearCategories: true, addToCategories: $categories}}) { manga { id } }
}`;

export const CATEGORIES = 'query Categories { categories { nodes { id name order default } } }';

export const CREATE_CATEGORY = 'mutation CreateCategory($name: String!) { createCategory(input: {name: $name}) { category { id } } }';

export const EDIT_CATEGORY = `mutation EditCategory($id: Int!, $patch: UpdateCategoryPatchInput!) {
  updateCategory(input: {id: $id, patch: $patch}) { category { id } }
}`;

export const MOVE_CATEGORY = `mutation MoveCategory($id: Int!, $position: Int!) {
  updateCategoryOrder(input: {id: $id, position: $position}) { categories { id order } }
}`;

export const DELETE_CATEGORY = 'mutation DeleteCategory($id: Int!) { deleteCategory(input: {categoryId: $id}) { category { id } } }';

// History and updates

export const HISTORY = `query History {
  chapters(filter: {lastReadAt: {greaterThan: "0"}}, order: [{by: LAST_READ_AT, byType: DESC}], first: 200) {
    nodes { id name lastReadAt lastPageRead isRead manga { id title thumbnailUrl } }
  }
}`;

export const UPDATES = `query Updates($offset: Int!) {
  chapters(filter: {inLibrary: {equalTo: true}}, order: [{by: FETCHED_AT, byType: DESC}], first: 50, offset: $offset) {
    nodes { id name fetchedAt isRead isDownloaded manga { id title thumbnailUrl } }
    pageInfo { hasNextPage }
  }
}`;

export const UPDATE_STATUS = 'query UpdateStatus { libraryUpdateStatus { jobsInfo { isRunning finishedJobs totalJobs } } }';

export const UPDATE_LIBRARY = 'mutation UpdateLibrary { updateLibrary(input: {}) { updateStatus { jobsInfo { isRunning } } } }';

export const STOP_UPDATE = 'mutation StopUpdate { updateStop(input: {}) { clientMutationId } }';

// Chapters and downloads

export const UPDATE_CHAPTERS = `mutation UpdateChapters($ids: [Int!]!, $patch: UpdateChapterPatchInput!) {
  updateChapters(input: {ids: $ids, patch: $patch}) { chapters { id } }
}`;

export const DOWNLOADS = `query Downloads { downloadStatus {
  state queue { progress state tries chapter { id name } manga { id title } }
} }`;

export const ENQUEUE = 'mutation Enqueue($ids: [Int!]!) { enqueueChapterDownloads(input: {ids: $ids}) { downloadStatus { state } } }';
export const DEQUEUE = 'mutation Dequeue($ids: [Int!]!) { dequeueChapterDownloads(input: {ids: $ids}) { downloadStatus { state } } }';
export const REORDER = 'mutation Reorder($id: Int!, $to: Int!) { reorderChapterDownload(input: {chapterId: $id, to: $to}) { downloadStatus { state } } }';
export const DELETE_DOWNLOADS = 'mutation DeleteDownloads($ids: [Int!]!) { deleteDownloadedChapters(input: {ids: $ids}) { chapters { id } } }';
export const START_DOWNLOADER = 'mutation StartDownloader { startDownloader(input: {}) { downloadStatus { state } } }';
export const STOP_DOWNLOADER = 'mutation StopDownloader { stopDownloader(input: {}) { downloadStatus { state } } }';
export const CLEAR_DOWNLOADER = 'mutation ClearDownloader { clearDownloader(input: {}) { downloadStatus { state } } }';

// Source preferences and filters

const FILTER = `__typename
  ... on HeaderFilter { name }
  ... on SelectFilter { name values selectDefault: default }
  ... on TextFilter { name textDefault: default }
  ... on CheckBoxFilter { name checkDefault: default }
  ... on TriStateFilter { name triDefault: default }
  ... on SortFilter { name values sortDefault: default { index ascending } }`;

export const SOURCE_DETAIL = `query SourceDetail($id: LongString!) { source(id: $id) {
  id displayName isConfigurable
  filters { ${FILTER} ... on GroupFilter { name filters { ${FILTER} } } }
  preferences {
    __typename
    ... on SwitchPreference { title summary visible enabled switchValue: currentValue switchDefault: default }
    ... on CheckBoxPreference { title summary visible enabled checkValue: currentValue checkDefault: default }
    ... on ListPreference { title summary visible enabled entries entryValues listValue: currentValue listDefault: default }
    ... on EditTextPreference { title summary visible enabled textValue: currentValue textDefault: default }
    ... on MultiSelectListPreference { title summary visible enabled entries entryValues multiValue: currentValue multiDefault: default }
  }
} }`;

export const UPDATE_PREFERENCE = `mutation UpdatePreference($source: LongString!, $change: SourcePreferenceChangeInput!) {
  updateSourcePreference(input: {source: $source, change: $change}) { source { id } }
}`;

// Backup, settings, about

export const CREATE_BACKUP = 'mutation CreateBackup { createBackup { url } }';

export const VALIDATE_BACKUP = `query ValidateBackup($backup: Upload!) {
  validateBackup(input: {backup: $backup}) { missingSources { id name } missingTrackers { name } }
}`;

export const RESTORE_BACKUP = `mutation RestoreBackup($backup: Upload!) {
  restoreBackup(input: {backup: $backup}) { id status { state mangaProgress totalManga } }
}`;

export const RESTORE_STATUS = 'query RestoreStatus($id: String!) { restoreStatus(id: $id) { state mangaProgress totalManga } }';

const SETTINGS_FIELDS = `downloadAsCbz downloadsPath autoDownloadNewChapters autoDownloadNewChaptersLimit autoDownloadIgnoreReUploads
  excludeUnreadChapters excludeNotStarted excludeCompleted updateMangas globalUpdateInterval
  maxSourcesInParallel localSourcePath backupPath backupTime backupInterval backupTTL
  flareSolverrEnabled flareSolverrUrl flareSolverrTimeout flareSolverrSessionName flareSolverrSessionTtl flareSolverrAsResponseFallback
  socksProxyEnabled socksProxyVersion socksProxyHost socksProxyPort socksProxyUsername socksProxyPassword`;

export const SETTINGS = `query Settings { settings { ${SETTINGS_FIELDS} } }`;

export const SET_SETTINGS = `mutation SetSettings($settings: PartialSettingsTypeInput!) {
  setSettings(input: {settings: $settings}) { settings { downloadAsCbz } }
}`;
