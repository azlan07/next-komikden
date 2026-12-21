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

export const SOURCE_MANGA = `mutation SourceManga($source: LongString!, $type: FetchSourceMangaType!, $page: Int!, $query: String) {
  fetchSourceManga(input: {source: $source, type: $type, page: $page, query: $query}) {
    hasNextPage mangas { id title thumbnailUrl }
  }
}`;

export const MANGA = `query Manga($id: Int!) {
  manga(id: $id) { id title thumbnailUrl author artist description genre status initialized source { displayName } }
  chapters(condition: {mangaId: $id}, order: [{by: SOURCE_ORDER, byType: DESC}]) {
    nodes { id name chapterNumber scanlator uploadDate sourceOrder mangaId }
  }
}`;

export const FETCH_MANGA = `mutation FetchManga($id: Int!) {
  fetchMangaAndChapters(input: {id: $id, fetchManga: true, fetchChapters: true}) { manga { id } chapters { id } }
}`;

export const CHAPTER_PAGES = `mutation ChapterPages($id: Int!) {
  fetchChapterPages(input: {chapterId: $id}) { pages chapter { id name mangaId sourceOrder } }
}`;
